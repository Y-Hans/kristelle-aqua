import { redirect } from "next/navigation";
import Link from "next/link";
import { CalendarDays, Scale, RefreshCw, ShieldCheck } from "lucide-react";
import { guardCustomer } from "@/lib/access";
import { logout } from "@/lib/actions";
import { db } from "@/lib/db";
import { free, label, Quota, rupees } from "@/lib/common";
import { getSchedule } from "@/lib/contracts";
import { days, display, today } from "@/lib/dates";
import { Badge } from "@/components/admin";
import { WhatsApp } from "@/components/contact";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function MyAccount() {
  const u = await guardCustomer();
  if (!u.phone || !u.customerId) redirect("/complete-profile");
  const now = today();
  const [customer, quotes] = await Promise.all([
    db.customer.findUnique({
      where: { id: u.customerId },
      include: {
        machines: {
          include: {
            contracts: {
              where: { start: { not: null } },
              include: {
                plan: true,
                visits: { orderBy: { date: "asc" } },
              },
              orderBy: { end: "desc" },
            },
          },
        },
        bookings: {
          include: { visit: true },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),
    db.quote.findMany({
      where: { phone: u.phone, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  if (!customer) redirect("/complete-profile");

  return (
    <div className="wrap section stack wide">
      <div className="between">
        <div>
          <h1>My account</h1>
          <p>
            {u.name} · +91 {u.phone} · {u.email}
          </p>
        </div>
        <form action={logout}>
          <Button variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>

      <div className="row">
        <Button asChild>
          <Link href="/book">
            <CalendarDays size={18} />
            Book service
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/compare">
            <Scale size={18} />
            Compare products
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/renew">
            <RefreshCw size={18} />
            Renew plan
          </Link>
        </Button>
        <WhatsApp
          text={`Hello Kristelle Aqua, I'm ${u.name} (${u.phone}) and I have a question about my purifier.`}
        />
      </div>

      <section className="stack">
        <h2>My purifiers & plans</h2>
        {!customer.machines.length && (
          <div className="note stack">
            <strong>No purifier or plan linked yet.</strong>
            <p>
              Once you purchase a purifier or AMC plan from Kristelle Aqua, your
              quarterly service schedule will appear here automatically.
            </p>
            <Button asChild className="w-fit">
              <Link href="/products">Browse purifiers</Link>
            </Button>
          </div>
        )}
        {customer.machines.map((m) => {
          const activeContract = m.contracts.find(
            (c) => c.start && c.end && c.start <= now && c.end >= now,
          );
          const scheduledContract = m.contracts.find(
            (c) => c.start && c.end && c.start > now,
          );
          const expiredContract = m.contracts.find((c) => c.end && c.end < now);
          const shownContract =
            activeContract ?? scheduledContract ?? expiredContract;
          const statusLabel = !shownContract
            ? null
            : activeContract
              ? shownContract.planId === free
                ? "Free 1-Year Active"
                : shownContract.plan.name + " Active"
              : scheduledContract
                ? "Scheduled · Starts " + display(shownContract.start!)
                : "Expired";
          const statusTone = activeContract
            ? "pill green"
            : scheduledContract
              ? "pill amber"
              : "pill red";
          const schedule = shownContract ? getSchedule(shownContract) : [];
          const doneVisits =
            shownContract?.visits.filter((v) => v.quota !== Quota.INNER) ?? [];
          return (
            <article className="card stack" key={m.id}>
              <div className="between">
                <h2>{m.model}</h2>
                {shownContract && (
                  <span className={statusTone}>
                    {activeContract && (
                      <ShieldCheck
                        size={14}
                        style={{ display: "inline", marginRight: 4 }}
                      />
                    )}
                    {statusLabel}
                  </span>
                )}
              </div>
              {activeContract && scheduledContract && (
                <p className="pill amber" style={{ width: "fit-content" }}>
                  Next plan scheduled: {scheduledContract.plan.name} (
                  {display(scheduledContract.start!)} –{" "}
                  {display(scheduledContract.end!)})
                </p>
              )}
              {shownContract ? (
                <>
                  <p>
                    {display(shownContract.start!)} –{" "}
                    {display(shownContract.end!)} ·{" "}
                    {shownContract.visits.length} of{" "}
                    {shownContract.free +
                      shownContract.outer +
                      shownContract.inner}{" "}
                    visits used
                  </p>
                  {schedule.length > 0 && (
                    <div className="stack">
                      {schedule.map((slot, idx) => {
                        const done = doneVisits[idx];
                        const diff = days(slot.date, now);
                        const pill = done ? (
                          <span className="pill green">
                            Done · {display(done.date)}
                          </span>
                        ) : diff < 0 ? (
                          <span className="pill red">Overdue</span>
                        ) : diff === 0 ? (
                          <span className="pill amber">Service TODAY</span>
                        ) : diff <= 7 ? (
                          <span className="pill amber">In {diff}d</span>
                        ) : (
                          <span className="pill gray">Upcoming</span>
                        );
                        return (
                          <div className="between border-b pb-2" key={slot.visit}>
                            <span>
                              <strong>Visit {slot.visit} of {schedule.length}</strong>{" "}
                              · {display(slot.date)}
                              {slot.postponed && " (rescheduled)"}
                            </span>
                            {pill}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <p>No active plan yet.</p>
              )}
            </article>
          );
        })}
      </section>

      <section className="stack">
        <h2>My bookings ({customer.bookings.length})</h2>
        {!customer.bookings.length && <p>No bookings yet.</p>}
        {customer.bookings.map((b) => (
          <div className="card between" key={b.id}>
            <div>
              <strong>
                {label(b.type)} · {display(b.date)}
              </strong>
              <p>
                {b.slot} IST · {b.fee != null ? rupees(b.fee) : "Fee to be confirmed"}
              </p>
            </div>
            <Badge status={b.status} />
          </div>
        ))}
      </section>

      <section className="stack">
        <h2>My quote requests ({quotes.length})</h2>
        {!quotes.length && <p>No quote requests yet.</p>}
        {quotes.map((q) => (
          <div className="card between" key={q.id}>
            <div>
              <strong>{q.productName}</strong>
              <p>{q.requirements}</p>
            </div>
            <Badge status={q.status} />
          </div>
        ))}
      </section>
    </div>
  );
}
