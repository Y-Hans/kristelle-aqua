import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Form, Input, Select } from "@/components/forms";
import { Pay, Send, Badge } from "@/components/admin";
import { iso, today, display } from "@/lib/dates";
import { rupees, label, free } from "@/lib/common";
import { notFound } from "next/navigation";
export default async function Customer({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await guard();
  const c = await db.customer.findUnique({
    where: { id: (await params).id },
    include: {
      machines: {
        include: {
          contracts: {
            include: { plan: true, visits: true },
            orderBy: { end: "desc" },
          },
        },
      },
      bookings: { include: { visit: true }, orderBy: { date: "desc" } },
    },
  });
  if (!c) notFound();
  const plans = await db.plan.findMany({ where: { price: { not: null } } });
  return (
    <div className="stack wide">
      <h1>{c.name}</h1>
      <p>
        {c.phone} · {c.address}
      </p>
      <Send id={c.id} kind="history" title="history link" />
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
          {m.contracts.map((p) => (
            <div className="note stack" key={p.id}>
              <strong>
                {p.plan.name} · {rupees(p.price ?? p.plan.price)}
              </strong>
              {p.end && p.end < today() ? (
                <strong className="error">Expired</strong>
              ) : (
                <Badge status={p.status} />
              )}
              {p.start && p.end && (
                <p>
                  {display(p.start)} – {display(p.end)} · {p.visits.length} of{" "}
                  {p.free + p.outer + p.inner} visits used{" "}
                  {p.gap > 0 && " · Gap of " + p.gap + " days"} {p.warranty}
                </p>
              )}
            </div>
          ))}
          {(!m.contracts.length ||
            m.contracts.every((p) => p.planId === free)) && (
            <details>
              <summary>Start contract</summary>
              <Form action="contract" id={m.id}>
                <Select
                  name="planId"
                  title="Plan"
                  options={plans
                    .filter((p) => !m.contracts.length || p.id !== free)
                    .map((p) => [p.id, p.name + " · " + rupees(p.price)])}
                />
                <Input
                  title="Start date"
                  type="date"
                  name="date"
                  max={iso(today())}
                  defaultValue={iso(today())}
                />
                <Pay />
              </Form>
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
              {display(b.visit.date)} · {b.model} {b.serial} · {label(b.type)} ·{" "}
              {b.visit.parts} · {rupees(b.visit.amount)} ·{" "}
              {label(b.visit.payment)}
            </div>
          ),
      )}
    </div>
  );
}
