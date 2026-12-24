import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { B, label, slots, Quota, rupees, Type } from "@/lib/common";
import { today, display, iso } from "@/lib/dates";
import { Form, Input, Select } from "@/components/forms";
import { Badge, Pay, Send, options } from "@/components/admin";
import { Book } from "@/components/book";
import Link from "next/link";
export default async function Bookings({
  searchParams,
}: {
  searchParams: Promise<{ status?: B }>;
}) {
  await guard();
  const s = (await searchParams).status;
  const status = s && Object.values(B).includes(s) ? s : B.PENDING;
  const list = await db.booking.findMany({
    where: { status },
    include: { visit: true },
    orderBy: { createdAt: "desc" },
  });
  const settings = await db.settings.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <div className="stack wide">
      <h1>Bookings</h1>
      <details className="card">
        <summary>New booking for a caller</summary>
        <Book admin settings={settings} />
      </details>
      <div className="row">
        {Object.values(B).map((b) => (
          <Link
            key={b}
            href={"?status=" + b}
            className={status === b ? "pill" : ""}
          >
            {label(b)}
          </Link>
        ))}
      </div>
      {!list.length && <p>No {label(status).toLowerCase()} bookings.</p>}
      {list.map((b) => {
        const timing = (
          <>
            <Input
              title="Date"
              name="date"
              type="date"
              min={iso(today())}
              defaultValue={iso(b.date)}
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
              <Badge status={b.status} />
            </div>
            <p>
              {label(b.type)} · {display(b.date)} · {b.slot}{" "}
              {b.fee !== null && rupees(b.fee)}
            </p>
            <p>
              {b.address} · {b.model} {b.serial}{" "}
              {b.product && " · " + b.product}
            </p>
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
                    title="Verified serial"
                    defaultValue={b.serial}
                    required={b.type === Type.PLAN_SERVICE}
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
                    max={iso(today())}
                    defaultValue={iso(today())}
                  />
                  <Pay />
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
                {b.visit.parts}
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
