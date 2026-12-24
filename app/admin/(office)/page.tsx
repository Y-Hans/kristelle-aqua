import { guard } from "@/lib/access";
import { queues } from "@/lib/reminders";
import { Alerts } from "@/components/admin";
import Link from "next/link";
export default async function Dashboard() {
  await guard();
  const { pending, due, expiring, overdue, alerts } = await queues();
  return (
    <div className="stack wide">
      <h1>Dashboard</h1>
      <div className="stats">
        {["Pending", "Due today", "Expiring in 7 days", "Overdue"].map(
          (s, i) => (
            <div className="card" key={s}>
              <p>{s}</p>
              <h2>
                {
                  [pending, due, expiring.filter((r) => r.left <= 7), overdue][
                    i
                  ].length
                }
              </h2>
            </div>
          ),
        )}
      </div>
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
      <Alerts rows={overdue} title="Overdue" />
    </div>
  );
}
