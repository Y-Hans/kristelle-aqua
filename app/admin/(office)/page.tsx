import { guard } from "@/lib/access";
import { queues } from "@/lib/reminders";
import { Alerts } from "@/components/admin";
import { display } from "@/lib/dates";
import Link from "next/link";
export default async function Dashboard() {
  await guard();
  const { pending, due, expiring, overdue, alerts, needsMessage, customAlerts } =
    await queues();
  return (
    <div className="stack wide">
      <h1>Dashboard</h1>
      <div className="stats">
        {[
          ["Pending", pending.length],
          ["Needs message", needsMessage.length],
          ["Due today", due.length],
          ["Expiring ≤ 7d", expiring.filter((r) => r.left <= 7).length],
        ].map(([label, n]) => (
          <div
            className={"card " + (label === "Needs message" && Number(n) > 0 ? "alert-stat" : "")}
            key={label as string}
          >
            <p>{label}</p>
            <h2>{n}</h2>
          </div>
        ))}
      </div>

      {needsMessage.length > 0 && (
        <div className="alert-strip stack">
          <strong>
            {needsMessage.length}{" "}
            {needsMessage.length === 1 ? "customer hasn't" : "customers haven't"}{" "}
            been messaged or called yet
          </strong>
          <p>
            Send the WhatsApp reminder or click &ldquo;Mark called&rdquo; on any
            service card below to clear it.
          </p>
        </div>
      )}

      <h2>Pending queue</h2>
      {!pending.length && <p>All caught up.</p>}
      {pending.map((p) => (
        <Link
          key={p.id}
          href={"/admin/" + p.url + "#" + p.id}
          className="card between"
        >
          <strong>
            {p.name} · {p.phone}
          </strong>
          {p.task} →
        </Link>
      ))}
      <Alerts
        rows={alerts}
        title="Quarterly visits · today, 1 and 7 days"
        service
      />
      <section className="stack">
        <div className="between">
          <h2>Custom reminders ({customAlerts.length})</h2>
          <Link href="/admin/reminders">Manage reminders →</Link>
        </div>
        {!customAlerts.length && (
          <p>No custom reminders due in the next 7 days.</p>
        )}
        {customAlerts.map((r) => (
          <Link
            key={r.id}
            href={"/admin/reminders#" + r.id}
            className="card between"
          >
            <div>
              <strong>{r.title}</strong>
              <p>
                {display(r.dueDate)}
                {r.phone && " · " + r.phone}
              </p>
            </div>
            <span
              className={
                "pill " + (r.left < 0 ? "red" : r.left === 0 ? "amber" : "blue")
              }
            >
              {r.left < 0
                ? `Overdue (${Math.abs(r.left)}d)`
                : r.left === 0
                  ? "TODAY"
                  : `In ${r.left}d`}
            </span>
          </Link>
        ))}
      </section>
      <Alerts rows={overdue} title="Overdue" />
    </div>
  );
}
