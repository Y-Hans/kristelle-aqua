import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { free, phone } from "@/lib/common";
import { iso, today } from "@/lib/dates";
import { CustomerForm } from "@/components/customer-form";
import Link from "next/link";
export default async function Customers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await guard();
  const q = (await searchParams).q?.trim() || "";
  const digits = phone(q);
  const now = today();
  const customers = await db.customer.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            ...(digits.length >= 5 ? [{ phone: { contains: digits } }] : []),
            { machines: { some: { serial: { contains: q.toUpperCase() } } } },
          ],
        }
      : undefined,
    include: {
      machines: {
        include: {
          contracts: {
            where: { start: { lte: now }, end: { gte: now } },
            take: 1,
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack wide">
      <h1>Customers</h1>
      <details className="card">
        <summary>Add customer</summary>
        <CustomerForm defaultDate={iso(now)} />
      </details>
      <form className="toolbar" action="/admin/customers">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name or phone…"
          aria-label="Search customers"
        />
        <button className="btn primary small">Search</button>
        {q && (
          <Link href="/admin/customers" className="clear-link">
            Clear
          </Link>
        )}
      </form>
      {!customers.length && <p>No matching customers.</p>}
      {customers.map((c) => {
        const activePlan = c.machines.flatMap((m) => m.contracts)[0];
        return (
          <Link
            key={c.id}
            href={"/admin/customers/" + c.id}
            className="card between"
          >
            <span>
              <strong>{c.name}</strong> · {c.phone}
            </span>
            <span className="row">
              {activePlan && (
                <span className="pill green">
                  {activePlan.planId === free ? "Free 1-Year" : "Active AMC"}
                </span>
              )}
              →
            </span>
          </Link>
        );
      })}
    </div>
  );
}
