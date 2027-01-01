import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { days, display, iso, today } from "@/lib/dates";
import { Form, Input } from "@/components/forms";
import { Send } from "@/components/admin";
import { BellPlus } from "lucide-react";
import type { Reminder } from "@prisma/client";

function ReminderCard({ r, now }: { r: Reminder; now: Date }) {
  const diff = days(r.dueDate, now);
  const statusPill = r.done ? (
    <span className="pill green">Done</span>
  ) : diff < 0 ? (
    <span className="pill red">Overdue ({Math.abs(diff)}d ago)</span>
  ) : diff === 0 ? (
    <span className="pill amber">TODAY</span>
  ) : diff <= 7 ? (
    <span className="pill amber">
      In {diff} {diff === 1 ? "day" : "days"}
    </span>
  ) : (
    <span className="pill gray">{display(r.dueDate)}</span>
  );
  return (
    <article className="card stack" key={r.id} id={r.id}>
      <div className="between">
        <div>
          <strong>{r.title}</strong>
          <p>
            Due {display(r.dueDate)}
            {r.phone && " · " + r.phone}
          </p>
          {r.note && <p>{r.note}</p>}
        </div>
        {statusPill}
      </div>
      <div className="row">
        <Form
          action="toggleReminder"
          id={r.id}
          label={r.done ? "Reopen" : "Mark done"}
        />
        {!r.done && r.phone && (
          <Send id={r.id} kind="custom" title="reminder" />
        )}
        <Form
          action="deleteReminder"
          id={r.id}
          label="Delete"
          danger
          confirmText="Delete this reminder permanently?"
        />
      </div>
    </article>
  );
}

export default async function RemindersPage({
  searchParams,
}: {
  searchParams: Promise<{ add?: string }>;
}) {
  await guard();
  const addOpen = (await searchParams).add === "1";
  const now = today();
  const all = await db.reminder.findMany({ orderBy: { dueDate: "asc" } });
  const open = all.filter((r) => !r.done);
  const done = all.filter((r) => r.done);
  const groups = [
    ["Overdue", open.filter((r) => days(r.dueDate, now) < 0)],
    ["Due today", open.filter((r) => days(r.dueDate, now) === 0)],
    [
      "Next 7 days",
      open.filter((r) => {
        const d = days(r.dueDate, now);
        return d > 0 && d <= 7;
      }),
    ],
    ["Later", open.filter((r) => days(r.dueDate, now) > 7)],
  ] as const;

  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Reminders</h1>
          <p className="page-sub">Follow-ups, stock &amp; customer calls</p>
        </div>
      </div>
      <details className="add-panel" open={addOpen || !all.length}>
        <summary>
          <BellPlus size={16} />
          Add reminder
        </summary>
        <Form action="reminder" label="Save reminder">
          <Input
            title="Reminder title"
            name="title"
            placeholder="e.g. Call Sharma ji for filter change"
          />
          <div className="grid2">
            <Input
              title="Due date"
              name="dueDate"
              type="date"
              defaultValue={iso(now)}
            />
            <Input
              title="Phone (optional, for WhatsApp)"
              name="phone"
              type="tel"
              placeholder="10-digit number"
              required={false}
            />
          </div>
          <label>
            Notes (optional)
            <textarea
              name="note"
              maxLength={300}
              placeholder="Parts needed, address, timing, etc."
            />
          </label>
        </Form>
      </details>

      {groups.map(([title, list]) => (
        <section className="stack" key={title}>
          <h2>
            {title} ({list.length})
          </h2>
          {!list.length && <p>Nothing here.</p>}
          {list.map((r) => (
            <ReminderCard key={r.id} r={r} now={now} />
          ))}
        </section>
      ))}

      {done.length > 0 && (
        <details className="card">
          <summary>Completed ({done.length})</summary>
          <div className="stack">
            {done.map((r) => (
              <ReminderCard key={r.id} r={r} now={now} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
