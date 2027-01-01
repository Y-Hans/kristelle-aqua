import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Form } from "@/components/forms";
const time = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST";
export default async function Digest() {
  await guard(true);
  const last = await db.reminderLog.findFirst({
    where: { id: { startsWith: "digest-" } },
    orderBy: { createdAt: "desc" },
  });
  const links = await db.serviceLink.findMany({
    where: { expires: { gt: new Date() }, revokedAt: null },
    include: { customer: true },
  });
  const errors = await db.reminderLog.findMany({
    where: { error: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Daily email report</h1>
          <p className="page-sub">9:00 AM summary, errors &amp; customer links</p>
        </div>
      </div>
      <div className="card stack">
        <h2>Today&apos;s email (9:00 AM IST)</h2>
        <p>
          {last
            ? last.sentAt
              ? "Sent " + time(last.sentAt)
              : last.error || "In progress"
            : "No email sent yet."}
        </p>
        <Form action="retry" label="Send again now" />
      </div>
      <h2>Email errors</h2>
      {!errors.length && <p className="page-sub">No failures.</p>}
      {errors.map((e) => (
        <p key={e.id}>
          {time(e.createdAt)} · {e.target} · {e.error}
        </p>
      ))}
      <h2>Active customer history links</h2>
      {!links.length && <p className="page-sub">No active links.</p>}
      {links.map((l) => (
        <div className="card between" key={l.id}>
          {l.customer.name} · {l.customer.phone} · Expires {time(l.expires)}
          <Form
            action="revoke"
            id={l.id}
            label="Revoke"
            danger
            confirmText="Revoke this private link?"
          />
        </div>
      ))}
    </div>
  );
}
