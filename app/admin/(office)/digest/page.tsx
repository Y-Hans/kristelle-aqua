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
      <h1>Morning digest</h1>
      <div className="card stack">
        <h2>09:00 IST</h2>
        <p>
          {last
            ? last.sentAt
              ? "Sent " + time(last.sentAt)
              : last.error || "In progress"
            : "No digest recorded."}
        </p>
        <Form action="retry" label="Retry today’s digest" />
      </div>
      <h2>Recent email failures</h2>
      {!errors.length && <p>No failures.</p>}
      {errors.map((e) => (
        <p key={e.id}>
          {time(e.createdAt)} · {e.target} · {e.error}
        </p>
      ))}
      <h2>Active history links</h2>
      {!links.length && <p>No active links.</p>}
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
