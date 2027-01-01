import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { free, phone } from "@/lib/common";
import { iso, today } from "@/lib/dates";
import { CustomerForm } from "@/components/customer-form";
import { UserPlus } from "lucide-react";
import Link from "next/link";
export default async function Customers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; add?: string }>;
}) {
  await guard();
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const addOpen = sp.add === "1";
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
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="page-sub">Accounts, machines &amp; AMC plans</p>
        </div>
      </div>
      <details className="add-panel" open={addOpen}>
        <summary>
          <UserPlus size={16} />
          Add customer
        </summary>
        <CustomerForm defaultDate={iso(now)} />
      </details>
      <form className="toolbar" action="/admin/customers">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, phone or serial…"
          aria-label="Search customers"
        />
        <button className="btn primary small">Search</button>
        {q && (
          <Link href="/admin/customers" className="clear-link">
            Clear
          </Link>
        )}
      </form>
      <p className="muted-count">
        {customers.length} {customers.length === 1 ? "customer" : "customers"}
      </p>
      {!customers.length && <p className="page-sub">No matching customers.</p>}
      {customers.map((c) => {
        const activePlan = c.machines.flatMap((m) => m.contracts)[0];
        return (
          <Link
            key={c.id}
            href={"/admin/customers/" + c.id}
            className="card between"
          >
            <div>
              <strong>{c.name}</strong>
              <p className="page-sub">
                {c.phone} · {c.machines.length}{" "}
                {c.machines.length === 1 ? "machine" : "machines"}
              </p>
            </div>
            <span className="row">
              {activePlan && (
                <span className="pill green">
                  {activePlan.planId === free ? "Free 1-Year" : "Active AMC"}
                </span>
              )}
              <span className="edit-chip">Open →</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
