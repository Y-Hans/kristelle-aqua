import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Form, Input } from "@/components/forms";
import { Badge, NotifyPill, PostponeForm, Send } from "@/components/admin";
import { StartContractForm } from "@/components/contract-form";
import { getSchedule } from "@/lib/contracts";
import { queues } from "@/lib/reminders";
import { iso, today, display, days } from "@/lib/dates";
import { rupees, label, free, Quota, cleanWarranty } from "@/lib/common";
import { notFound } from "next/navigation";
export default async function Customer({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await guard();
  const now = today();
  const [c, qState] = await Promise.all([
    db.customer.findUnique({
      where: { id: (await params).id },
      include: {
        user: { select: { email: true, provider: true, phone: true } },
        machines: {
          include: {
            contracts: {
              include: {
                plan: true,
                visits: { orderBy: { date: "asc" } },
              },
              orderBy: { end: "desc" },
            },
          },
        },
        bookings: { include: { visit: true }, orderBy: { date: "desc" } },
      },
    }),
    queues(),
  ]);
  if (!c) notFound();
  const plans = await db.plan.findMany({ where: { price: { not: null } } });
  return (
    <div className="stack wide">
      <h1>{c.name}</h1>
      <p>
        {c.phone} · {c.address}
        {c.user && (
          <>
            {" "}
            ·{" "}
            <span className="pill green">
              Login linked: {c.user.email} ({c.user.provider})
            </span>
          </>
        )}
      </p>
      <div className="row">
        <a href={"tel:+91" + c.phone} className="btn outline-btn small">
          Call customer
        </a>
        <Send id={c.id} kind="history" title="history link" />
      </div>
      <details className="card">
        <summary>Add machine</summary>
        <Form action="machine" id={c.id}>
          <Input name="model" title="Machine model" />
          <Input name="serial" title="Serial number" />
        </Form>
      </details>
      {!c.machines.length && <p>No machines yet.</p>}
      {c.machines.map((m) => (
        <article className="card stack" key={m.id}>
          <h2>
            {m.model} · {m.serial}
          </h2>
          {m.contracts.map((p) => {
            const quarterlyVisits = p.visits.filter(
              (v) => v.quota !== Quota.INNER,
            );
            const schedule = getSchedule(p);
            const nextIdx = quarterlyVisits.length;
            const warrantyText = cleanWarranty(p.warranty);
            return (
              <div className="note stack" key={p.id}>
                <div className="between">
                  <strong>
                    {p.planId === free
                      ? "Free 1-Year Service"
                      : p.plan.name}{" "}
                    · {rupees(p.price ?? p.plan.price)}
                  </strong>
                  {p.end && p.end < now ? (
                    <span className="pill red">Expired</span>
                  ) : (
                    <Badge status={p.status} />
                  )}
                </div>
                {p.start && p.end && (
                  <p>
                    {display(p.start)} – {display(p.end)} ·{" "}
                    {p.visits.length} of {p.free + p.outer + p.inner} visits
                    used
                    {p.gap > 0 && " · Gap of " + p.gap + " days"}
                    {warrantyText && " · " + warrantyText}
                  </p>
                )}
                {schedule.length > 0 && (
                  <div className="stack">
                    {schedule.map((slot, idx) => {
                      const doneVisit = quarterlyVisits[idx];
                      const diff = days(slot.date, now);
                      const isNext = idx === nextIdx && p.end! >= now;
                      const target =
                        p.id + ":v" + slot.visit + ":" + iso(slot.date);
                      const notify = qState.notifyFor(target);
                      const badge = doneVisit ? (
                        <span className="pill green">
                          Done · {display(doneVisit.date)}
                        </span>
                      ) : diff < 0 ? (
                        <span className="pill red">
                          Overdue ({Math.abs(diff)}d ago)
                        </span>
                      ) : diff === 0 ? (
                        <span className="pill amber">Service TODAY</span>
                      ) : diff <= 7 ? (
                        <span className="pill amber">
                          Due in {diff} {diff === 1 ? "day" : "days"}
                        </span>
                      ) : (
                        <span className="pill gray">Upcoming</span>
                      );
                      return (
                        <div className="stack border-b pb-3" key={idx}>
                          <div className="between">
                            <div>
                              <strong>
                                Visit {slot.visit} of {schedule.length}
                              </strong>{" "}
                              · {display(slot.date)}
                              {slot.postponed && (
                                <p className="postpone-note">
                                  Postponed from {display(slot.originalDate)}
                                  {slot.reason ? " (" + slot.reason + ")" : ""}
                                </p>
                              )}
                            </div>
                            <div className="row">
                              {badge}
                              {!doneVisit && (slot.postponed || diff <= 7) && (
                                <NotifyPill status={notify} />
                              )}
                            </div>
                          </div>
                          {!doneVisit && p.end! >= now && (
                            <div className="stack">
                              <div className="row">
                                {(isNext || slot.postponed) && (
                                  <Send
                                    id={p.id}
                                    kind={slot.postponed ? "postponed" : "service"}
                                    title={slot.postponed ? "new date" : "reminder"}
                                  />
                                )}
                                {isNext && notify.state === "not_sent" && (
                                  <Form action="markNotified" label="Mark called">
                                    <input
                                      type="hidden"
                                      name="target"
                                      value={target}
                                    />
                                    <input
                                      type="hidden"
                                      name="kind"
                                      value="service"
                                    />
                                  </Form>
                                )}
                              </div>
                              <PostponeForm
                                contractId={p.id}
                                visitNo={slot.visit}
                                currentDate={slot.date}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {(!m.contracts.length ||
            m.contracts.every((p) => p.planId === free)) && (
            <details>
              <summary>Start contract</summary>
              <StartContractForm
                machineId={m.id}
                defaultDate={iso(now)}
                plans={plans.filter((p) => !m.contracts.length || p.id !== free)}
              />
            </details>
          )}
        </article>
      ))}
      <h2>Visit log</h2>
      {!c.bookings.some((b) => b.visit) && <p>No completed visits.</p>}
      {c.bookings.map(
        (b) =>
          b.visit && (
            <div className="card" key={b.id}>
              {display(b.visit.date)} · {b.model} · {label(b.type)}
              {b.visit.quota ? " · " + label(b.visit.quota) : ""} ·{" "}
              {b.visit.parts || "Routine service"} · {rupees(b.visit.amount)} ·{" "}
              {label(b.visit.payment)}
            </div>
          ),
      )}
    </div>
  );
}
