import { guard } from "@/lib/access";
import { queues } from "@/lib/reminders";
import { Alerts } from "@/components/admin";
import { display } from "@/lib/dates";
import {
  BellPlus,
  CalendarPlus,
  PackagePlus,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
export default async function Dashboard() {
  await guard();
  const { pending, due, expiring, overdue, alerts, needsMessage, customAlerts } =
    await queues();
  const expSoon = expiring.filter((r) => r.left <= 7).length;
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="page-sub">Today&apos;s work, alerts &amp; quick actions</p>
        </div>
      </div>

      <div className="quick-actions">
        <Link href="/admin/bookings?add=1" className="quick-action">
          <CalendarPlus size={18} />
          New booking
        </Link>
        <Link href="/admin/customers?add=1" className="quick-action">
          <UserPlus size={18} />
          Add customer
        </Link>
        <Link href="/admin/reminders?add=1" className="quick-action">
          <BellPlus size={18} />
          Add reminder
        </Link>
        <Link href="/admin/products?add=1" className="quick-action">
          <PackagePlus size={18} />
          Add product
        </Link>
      </div>

      <div className="stats">
        <Link href="/admin/bookings" className="card stat-link">
          <p>Pending requests</p>
          <h2>{pending.length}</h2>
        </Link>
        <Link
          href="#quarterly-visits"
          className={
            "card stat-link " + (needsMessage.length > 0 ? "alert-stat" : "")
          }
        >
          <p>Needs message</p>
          <h2>{needsMessage.length}</h2>
        </Link>
        <Link href="#quarterly-visits" className="card stat-link">
          <p>Due today</p>
          <h2>{due.length}</h2>
        </Link>
        <Link href="/admin/renewals" className="card stat-link">
          <p>Expiring ≤ 7d</p>
          <h2>{expSoon}</h2>
        </Link>
      </div>

      {needsMessage.length > 0 && (
        <div className="alert-strip stack">
          <strong>
            {needsMessage.length}{" "}
            {needsMessage.length === 1 ? "customer needs" : "customers need"} a
            reminder
          </strong>
          <p>
            Tap WhatsApp or &ldquo;Mark called&rdquo; on any card below to clear.
          </p>
        </div>
      )}

      <section className="stack">
        <h2>Pending ({pending.length})</h2>
        {!pending.length && <p className="page-sub">All caught up.</p>}
        {pending.map((p) => (
          <Link
            key={p.id}
            href={"/admin/" + p.url + "#" + p.id}
            className="card between"
          >
            <strong>
              {p.name} · {p.phone}
            </strong>
            <span className="edit-chip">{p.task} →</span>
          </Link>
        ))}
      </section>

      <section className="stack" id="quarterly-visits">
        <Alerts
          rows={alerts}
          title="Service visits · today, 1 & 7 days"
          service
        />
      </section>

      <section className="stack">
        <div className="between">
          <h2>Reminders ({customAlerts.length})</h2>
          <Link href="/admin/reminders" className="edit-chip">
            All reminders →
          </Link>
        </div>
        {!customAlerts.length && (
          <p className="page-sub">No reminders due in the next 7 days.</p>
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
