import { db } from "@/lib/db";
import { serviceCustomer } from "@/lib/links";
import { today, display } from "@/lib/dates";
import { nextVisit } from "@/lib/contracts";
import { Call, Contact } from "@/components/contact";
import { cleanWarranty, rupees } from "@/lib/common";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Service({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ machine?: string }>;
}) {
  const { token } = await params;
  const customerId = await serviceCustomer(token);
  if (!customerId)
    return (
      <div className="wrap section narrow stack">
        <h2>
          This link is no longer active. Call us or message us on WhatsApp for a
          new link.
        </h2>
        <Contact />
      </div>
    );
  const machines = await db.machine.findMany({
    where: { customerId },
    include: {
      contracts: {
        where: { start: { not: null } },
        include: { visits: true, plan: true },
        orderBy: { start: "desc" },
      },
      bookings: {
        where: { visit: { isNot: null } },
        include: { visit: true },
        orderBy: { visit: { date: "desc" } },
      },
    },
  });
  const id = (await searchParams).machine,
    m = machines.find((m) => m.id === id) || machines[0];
  const current = m?.contracts.find(
      (c) => c.start! <= today() && c.end! >= today(),
    ),
    next = current && nextVisit(current);
  return (
    <div className="wrap section stack wide">
      <h1>My service</h1>
      <div className="grid3">
        {machines.map((a) => (
          <Link
            prefetch={false}
            className={"card " + (a === m ? "popular" : "")}
            key={a.id}
            href={"?machine=" + a.id}
          >
            <strong>{a.model}</strong>
            <p>{a.serial}</p>
          </Link>
        ))}
      </div>
      {m ? (
        <>
          <h2>{m.model}</h2>
          <div className="note">
            Next visit · {next ? display(next) : "Call us to arrange service"}
          </div>
          <h2>Visit timeline</h2>
          {!m.bookings.length && <p>No completed visits.</p>}
          {m.bookings.map((b) => (
            <p key={b.id}>
              {display(b.visit!.date)} · {b.visit!.parts || "Service"} ·{" "}
              {rupees(b.visit!.amount)}
            </p>
          ))}
          <h2>Plan history</h2>
          {!m.contracts.length && <p>No contracts yet.</p>}
          {m.contracts.map((c) => {
            const w = cleanWarranty(c.warranty);
            return (
              <p key={c.id}>
                {c.plan.name} · {display(c.start!)} – {display(c.end!)} ·{" "}
                {rupees(c.price)}{" "}
                {c.gap > 0 && " · " + c.gap + " days without coverage"}{" "}
                {w}
              </p>
            );
          })}
        </>
      ) : (
        <p>No machines on file.</p>
      )}
      <div className="sticky bottom-0 bg-white py-3">
        <Call />
      </div>
    </div>
  );
}
