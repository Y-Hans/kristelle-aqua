import { label, B, Q, R, Payment, free } from "@/lib/common";
import { Form, Select } from "./forms";
import { display } from "@/lib/dates";
import type { AlertRow } from "@/lib/reminders";
const colors = {
  [B.PENDING]: "amber",
  [B.CONFIRMED]: "blue",
  [B.COMPLETED]: "gray",
  [B.CANCELLED]: "red",
  [R.PENDING_RENEWAL]: "indigo",
  [R.SCHEDULED]: "teal",
  [R.ACTIVE]: "green",
  [Q.NEW]: "amber",
  [Q.IN_REVIEW]: "blue",
  [Q.QUOTED]: "violet",
  [Q.CLOSED]: "gray",
};
export function Badge({ status }: { status: B | Q | R }) {
  return <span className={"pill " + colors[status]}>{label(status)}</span>;
}
export const options = (e: Record<string, string>): [string, string][] =>
  Object.values(e).map((v) => [v, label(v)]);
export function Pay() {
  return (
    <Select
      title="Payment"
      name="payment"
      options={options(Payment).map(([k, v]) => [
        k,
        k === Payment.COVERED ? "₹0 covered" : v,
      ])}
    />
  );
}
export function Send({
  id,
  kind,
  title,
}: {
  id: string;
  kind: string;
  title: string;
}) {
  return (
    <Form action="send" id={id} label={"Send " + title + " via WhatsApp"}>
      <input type="hidden" name="kind" value={kind} />
    </Form>
  );
}
export function Alerts({
  rows,
  title,
  service = false,
}: {
  rows: AlertRow[];
  title: string;
  service?: boolean;
}) {
  return (
    <>
      <h2>
        {title} ({rows.length})
      </h2>
      {!rows.length && <p>Nothing due.</p>}
      {rows.map(({ c, m, left, next }) => {
        const visit = service || (left >= 0 && title === "Overdue");
        return (
          <div className="card between" key={c.id}>
            <div>
              <strong>
                {m.customer.name} · {m.customer.phone}
              </strong>
              <p>
                {m.model} · {m.serial} · {c.plan.name}
              </p>
              <p>
                {visit
                  ? "Service due " + display(next!)
                  : "Contract ends " + display(c.end!)}{" "}
                {c.planId === free && " · Non-renewable"}
              </p>
            </div>
            {title === "Scheduled" ? (
              <Badge status={c.status} />
            ) : (
              <Send
                id={c.id}
                kind={visit ? "service" : "expiry"}
                title="reminder"
              />
            )}
          </div>
        );
      })}
    </>
  );
}
