import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { B, label, slots, Quota, Payment, rupees, Type, waHref, phone, free } from "@/lib/common";
import { today, display, iso } from "@/lib/dates";
import { Form, Input, Select } from "@/components/forms";
import { Badge, Pay, Send, options } from "@/components/admin";
import { Book } from "@/components/book";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
export default async function Bookings({
  searchParams,
}: {
  searchParams: Promise<{ status?: B; q?: string; add?: string }>;
}) {
  await guard();
  const sp = await searchParams;
  const s = sp.status;
  const addOpen = sp.add === "1";
  const q = sp.q?.trim() || "";
  const digits = phone(q);
  const status = s && Object.values(B).includes(s) ? s : B.PENDING;
  const list = await db.booking.findMany({
    where: {
      status,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
              ...(digits.length >= 5 ? [{ phone: { contains: digits } }] : []),
              { serial: { contains: q.toUpperCase() } },
              { model: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { visit: true },
    orderBy: { createdAt: "desc" },
  });
  const now = today();
  const phones = [...new Set(list.map((b) => b.phone))];
  const matchedCustomers = phones.length
    ? await db.customer.findMany({
        where: { phone: { in: phones } },
        include: {
          machines: {
            include: {
              contracts: {
                where: { start: { lte: now }, end: { gte: now } },
                include: { plan: true },
                take: 1,
              },
            },
          },
        },
      })
    : [];
  const custByPhone = new Map(matchedCustomers.map((c) => [c.phone, c]));
  const settings = await db.settings.findUniqueOrThrow({ where: { id: 1 } });
  const todayIso = iso(now);
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Bookings</h1>
          <p className="page-sub">Confirm, reschedule &amp; complete visits</p>
        </div>
      </div>
      <details className="add-panel" open={addOpen}>
        <summary>
          <CalendarPlus size={16} />
          New booking
        </summary>
        <Book admin settings={settings} />
      </details>
      <form className="toolbar" action="/admin/bookings">
        <input type="hidden" name="status" value={status} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, phone, model…"
          aria-label="Search bookings"
        />
        <button className="btn primary small">Search</button>
        {q && (
          <Link href={"?status=" + status} className="clear-link">
            Clear
          </Link>
        )}
      </form>
      <div className="row">
        {Object.values(B).map((b) => (
          <Link
            key={b}
            href={"?status=" + b + (q ? "&q=" + encodeURIComponent(q) : "")}
            className={status === b ? "pill" : ""}
          >
            {label(b)}
          </Link>
        ))}
      </div>
      {!list.length && <p>No {label(status).toLowerCase()} bookings.</p>}
      {list.map((b) => {
        const cust = custByPhone.get(b.phone);
        const matchedMachine =
          cust?.machines.find(
            (m) =>
              (b.machineId && m.id === b.machineId) ||
              (b.serial && m.serial === b.serial),
          ) ?? null;
        const activeContracts = matchedMachine
          ? matchedMachine.contracts
          : (cust?.machines.flatMap((m) => m.contracts) ?? []);
        const activePlan =
          activeContracts.length === 1 ? activeContracts[0] : null;
        const safeDate = iso(b.date) >= todayIso ? iso(b.date) : todayIso;
        const timing = (
          <>
            <Input
              title="Date"
              name="date"
              type="date"
              min={todayIso}
              defaultValue={safeDate}
            />
            <Select
              title="Slot (IST)"
              name="slot"
              value={b.slot}
              options={slots.map((v) => [v, v])}
            />
            {b.proposal && (
              <Input title="Customer reply by phone" name="reply" />
            )}
          </>
        );
        return (
          <article className="card stack" key={b.id} id={b.id}>
            <div className="between">
              <h2>
                {b.name} · {b.phone}
              </h2>
              <div className="row">
                {activePlan ? (
                  <span className="pill green">
                    {activePlan.planId === free
                      ? "Free 1-Year"
                      : activePlan.plan.name}
                  </span>
                ) : activeContracts.length > 1 ? (
                  <span className="pill amber">
                    {activeContracts.length} active plans
                  </span>
                ) : null}
                <Badge status={b.status} />
              </div>
            </div>
            <p>
              {label(b.type)} · {display(b.date)} · {b.slot}{" "}
              {b.fee !== null && rupees(b.fee)}
            </p>
            <p>
              {b.address} · {b.model} {b.serial}{" "}
              {b.product && " · " + b.product}
            </p>
            <div className="row">
              <a href={"tel:+91" + b.phone} className="btn outline-btn small">
                Call
              </a>
              <a
                href={waHref(
                  b.phone,
                  `Hello ${b.name}, regarding your Kristelle Aqua booking (${b.model}, ${display(b.date)}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn outline-btn small wa-btn"
              >
                WhatsApp
              </a>
              {(b.customerId || cust?.id) && (
                <Link
                  href={"/admin/customers/" + (b.customerId || cust!.id)}
                  className="btn ghost small"
                >
                  View customer →
                </Link>
              )}
            </div>
            {[
              b.notes,
              b.reason,
              b.reply,
              b.proposal ? "Awaiting customer agreement" : "",
            ]
              .filter(Boolean)
              .map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            {status === B.PENDING && (
              <details>
                <summary>Confirm slot and fee</summary>
                <Form action="confirm" id={b.id} label="Confirm booking">
                  {timing}
                  <Input
                    name="serial"
                    title="Serial number (optional — auto-matched by phone)"
                    defaultValue={b.serial}
                    placeholder="Auto-matched if blank"
                    required={false}
                  />
                  <Input
                    title="Confirmed fee (₹)"
                    name="fee"
                    type="number"
                    min={0}
                    defaultValue={
                      b.type === Type.PAID_VISIT
                        ? settings.visitFee
                        : b.type === Type.SINGLE_REPAIR
                          ? undefined
                          : 0
                    }
                  />
                </Form>
              </details>
            )}
            {status === B.CONFIRMED && (
              <details>
                <summary>Mark complete</summary>
                <Form action="complete" label="Record completion" id={b.id}>
                  <Input
                    title="Visit date"
                    type="date"
                    name="date"
                    max={todayIso}
                    defaultValue={todayIso}
                  />
                  <Pay value={b.fee === 0 ? Payment.COVERED : Payment.CASH} />
                  {b.type === Type.PLAN_SERVICE && (
                    <Select
                      title="Deduct visit"
                      name="quota"
                      options={options(Quota)}
                    />
                  )}
                  <Input
                    name="parts"
                    title="Parts replaced"
                    placeholder="None"
                    required={false}
                  />
                </Form>
              </details>
            )}
            {(status === B.CONFIRMED || status === B.PENDING) && (
              <>
                <details>
                  <summary>Reschedule</summary>
                  <Form action="reschedule" label="Propose new slot" id={b.id}>
                    {timing}
                  </Form>
                </details>
                <details>
                  <summary>Decline</summary>
                  <Form
                    id={b.id}
                    action="decline"
                    label="Decline booking"
                    danger
                    confirmText="Decline this booking?"
                  >
                    <Input name="reason" title="Reason" />
                  </Form>
                </details>
              </>
            )}
            {b.visit && (
              <p>
                {display(b.visit.date)} · {label(b.visit.payment)} ·{" "}
                {b.visit.parts || "No parts replaced"}
              </p>
            )}
            {(status === B.CONFIRMED || b.visit) && (
              <Send
                id={b.id}
                kind="booking"
                title={b.visit ? "receipt" : "confirmation"}
              />
            )}
          </article>
        );
      })}
    </div>
  );
}
