import { guard } from "@/lib/access";
import { queues } from "@/lib/reminders";
import { Alerts, Badge, Pay } from "@/components/admin";
import { Form } from "@/components/forms";
import { rupees } from "@/lib/common";
import { latest } from "@/lib/contracts";
import { display, period, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { RenewLookupForm } from "@/components/renew-form";
import { RefreshCw } from "lucide-react";
export default async function Renewals() {
  await guard();
  const { expiring, scheduled, renewals, overdue } = await queues();
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Renewals</h1>
          <p className="page-sub">Pending payments &amp; expiring plans</p>
        </div>
      </div>
      <details className="add-panel">
        <summary>
          <RefreshCw size={16} />
          Renew for a caller
        </summary>
        <RenewLookupForm />
      </details>
      <h2>Awaiting payment</h2>
      {!renewals.length && <p>No pending renewals.</p>}
      {await Promise.all(
        renewals.map(async (r) => {
          const old = await latest(db, r.machineId),
            dates = period(today(), old?.end);
          return (
            <div className="card stack" id={r.id} key={r.id}>
              <Badge status={r.status} />
              <strong>
                {r.machine.customer.name} · {r.machine.customer.phone} ·{" "}
                {r.machine.serial}
              </strong>
              <p>
                {r.plan.name} · {rupees(r.plan.price)} · {display(dates.start)}{" "}
                – {display(dates.end)}
              </p>
              <Form action="approve" id={r.id} label="Confirm payment & renew">
                <Pay />
              </Form>
            </div>
          );
        }),
      )}
      {[30, 7, 1].map((n) => (
        <Alerts
          key={n}
          title={
            n === 30
              ? "Expiring in 8–30 days"
              : n === 7
                ? "Expiring in 2–7 days"
                : "Expiring today or tomorrow"
          }
          rows={expiring.filter(
            (r) => r.left <= n && r.left > (n === 30 ? 7 : n === 7 ? 1 : -1),
          )}
        />
      ))}
      <Alerts rows={scheduled} title="Scheduled" />
      <Alerts rows={overdue.filter((r) => r.left < 0)} title="Expired" />
    </div>
  );
}
