import { label, B, Q, R, Payment, free } from "@/lib/common";
import { Form, Input, Select } from "./forms";
import { display, iso, today } from "@/lib/dates";
import type { AlertRow, NotifyStatus } from "@/lib/reminders";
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
export function Pay({ value }: { value?: string }) {
  return (
    <Select
      title="Payment"
      name="payment"
      value={value}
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
const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(d);

export function NotifyPill({ status }: { status: NotifyStatus }) {
  if (status.state === "not_sent")
    return <span className="pill red">Not sent yet</span>;
  if (status.state === "called")
    return (
      <span className="pill green">
        Called{status.at ? " · " + fmtTime(status.at) : ""}
      </span>
    );
  return (
    <span className="pill blue">
      WhatsApp opened{status.at ? " · " + fmtTime(status.at) : ""}
    </span>
  );
}

export function PostponeForm({
  contractId,
  visitNo,
  currentDate,
}: {
  contractId: string;
  visitNo: number;
  currentDate: Date;
}) {
  const minDate = iso(today());
  const defaultDate = iso(currentDate) >= minDate ? iso(currentDate) : minDate;
  return (
    <details key={contractId + "-" + visitNo + "-" + iso(currentDate)}>
      <summary>Postpone Visit {visitNo}</summary>
      <Form
        action="postponeVisit"
        id={contractId}
        label="Save new date"
      >
        <input type="hidden" name="visit" value={String(visitNo)} />
        <div className="grid2">
          <Input
            title="New service date"
            name="date"
            type="date"
            min={minDate}
            defaultValue={defaultDate}
          />
          <Select
            title="Apply to"
            name="scope"
            options={[
              ["single", "Only this visit"],
              ["shift", "Shift remaining visits too"],
            ]}
          />
        </div>
        <Input
          title="Reason (optional)"
          name="reason"
          required={false}
          placeholder="e.g. Customer travelling"
        />
        <label className="check">
          <input type="checkbox" name="allowPastEnd" />
          Allow extending beyond contract expiry (admin override)
        </label>
      </Form>
    </details>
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
      {rows.map(
        ({
          c,
          m,
          left,
          next,
          visitNo,
          postponed,
          originalDate,
          postponeReason,
          serviceNotify,
          expiryNotify,
        }) => {
          const visit = service || (left >= 0 && title === "Overdue");
          const total = c.free || c.outer || 4;
          const notify = visit ? serviceNotify : expiryNotify;
          return (
            <div className="card stack" key={c.id + (visit ? "-v" : "-e")}>
              <div className="between">
                <div>
                  <strong>
                    {m.customer.name} · {m.customer.phone}
                  </strong>
                  <p>
                    {m.model} · {m.serial} ·{" "}
                    {c.planId === free ? "Free 1-Year Service" : c.plan.name}
                  </p>
                  <p>
                    {visit
                      ? `Visit ${visitNo} of ${total} · due ${display(next!)}`
                      : "Contract ends " + display(c.end!)}{" "}
                    {c.planId === free && " · Non-renewable"}
                  </p>
                  {visit && postponed && originalDate && (
                    <p className="postpone-note">
                      Postponed from {display(originalDate)}
                      {postponeReason ? " (" + postponeReason + ")" : ""}
                    </p>
                  )}
                </div>
                {title === "Scheduled" ? (
                  <Badge status={c.status} />
                ) : (
                  <NotifyPill status={notify} />
                )}
              </div>
              {title !== "Scheduled" && (
                <div className="row">
                  <Send
                    id={c.id}
                    kind={visit ? (postponed ? "postponed" : "service") : "expiry"}
                    title={visit && postponed ? "new date" : "reminder"}
                  />
                  {notify.state === "not_sent" && notify.target && (
                    <Form action="markNotified" label="Mark called">
                      <input type="hidden" name="target" value={notify.target} />
                      <input
                        type="hidden"
                        name="kind"
                        value={visit ? "service" : "expiry"}
                      />
                    </Form>
                  )}
                </div>
              )}
              {visit && next && title !== "Scheduled" && (
                <PostponeForm
                  contractId={c.id}
                  visitNo={visitNo}
                  currentDate={next}
                />
              )}
            </div>
          );
        },
      )}
    </>
  );
}
