import { db } from "./db";
import { today, days, display, iso } from "./dates";
import { B, Q, R, free, label } from "./common";
import { getSchedule } from "./contracts";
import { email } from "./mail";

export type NotifyStatus = {
  state: "not_sent" | "wa_opened" | "called";
  at: Date | null;
  target: string;
};

export async function queues() {
  const now = today();
  await db.contract.updateMany({
    where: { status: R.SCHEDULED, start: { lte: now } },
    data: { status: R.ACTIVE },
  });
  const [bookings, quotes, renewals, machines, customAll, notifyLogs] =
    await Promise.all([
      db.booking.findMany({
        where: { status: B.PENDING },
        orderBy: { createdAt: "asc" },
      }),
      db.quote.findMany({ where: { status: Q.NEW, deletedAt: null } }),
      db.contract.findMany({
        where: { status: R.PENDING_RENEWAL },
        include: { machine: { include: { customer: true } }, plan: true },
      }),
      db.machine.findMany({
        include: {
          customer: true,
          contracts: {
            where: { start: { not: null } },
            orderBy: { end: "desc" },
            include: { plan: true, visits: true },
          },
        },
      }),
      db.reminder.findMany({
        where: { done: false },
        orderBy: { dueDate: "asc" },
      }),
      db.reminderLog.findMany({
        where: {
          kind: {
            in: [
              "service-wa",
              "service-postponed-wa",
              "service-called",
              "expiry-wa",
              "expiry-called",
            ],
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const logByTarget = new Map<string, { kind: string; at: Date }>();
  for (const l of notifyLogs) {
    if (!logByTarget.has(l.target)) {
      logByTarget.set(l.target, { kind: l.kind, at: l.sentAt ?? l.createdAt });
    }
  }
  const notifyFor = (target: string): NotifyStatus => {
    const hit = logByTarget.get(target);
    if (!hit) return { state: "not_sent", at: null, target };
    return {
      state: hit.kind.endsWith("-called") ? "called" : "wa_opened",
      at: hit.at,
      target,
    };
  };

  const contracts = machines.flatMap((m) =>
    m.contracts.map((c, i) => {
      const doneCount = c.visits.filter((v) => v.quota !== "INNER").length;
      const schedule = getSchedule(c);
      const slot = schedule[doneCount];
      const next = slot?.date;
      const visitNo = doneCount + 1;
      const serviceTarget = next
        ? c.id + ":v" + visitNo + ":" + iso(next)
        : "";
      const expiryTarget = c.id + ":expiry:" + iso(c.end!);
      return {
        c,
        m,
        left: days(c.end!, now),
        latest: i === 0,
        next,
        visitNo,
        postponed: !!slot?.postponed,
        originalDate: slot?.originalDate,
        postponeReason: slot?.reason ?? "",
        serviceNotify: notifyFor(serviceTarget),
        expiryNotify: notifyFor(expiryTarget),
      };
    }),
  );
  const expiring = contracts.filter(
    (r) => r.latest && r.left >= 0 && r.left <= 30,
  );
  const scheduled = contracts.filter((r) => r.c.start! > now);
  const service = contracts
    .filter((r) => r.next && r.c.start! <= now && r.left >= 0)
    .map((r) => ({ ...r, due: days(r.next!, now) }));
  const due = service.filter((r) => r.due === 0);
  const overdue = [
    ...contracts.filter((r) => r.latest && r.left < 0),
    ...service.filter((r) => r.due < 0),
  ];
  const alerts = service
    .filter((r) => [7, 1, 0].includes(r.due))
    .sort((a, b) => a.due - b.due);
  const needsMessage = [
    ...alerts.filter((r) => r.serviceNotify.state === "not_sent"),
    ...service.filter(
      (r) => r.due < 0 && r.serviceNotify.state === "not_sent",
    ),
  ];
  const customAlerts = customAll
    .map((r) => ({ ...r, left: days(r.dueDate, now) }))
    .filter((r) => r.left <= 7);
  const pending = [
    ...bookings.map((b) => ({
      name: b.name,
      phone: b.phone,
      task: label(b.type) + " · " + display(b.date),
      url: "bookings",
      id: b.id,
    })),
    ...renewals.map((r) => ({
      name: r.machine.customer.name,
      phone: r.machine.customer.phone,
      task: "Renew " + r.plan.name,
      url: "renewals",
      id: r.id,
    })),
    ...quotes.map((q) => ({
      name: q.name,
      phone: q.phone,
      task: "Quote · " + q.productName,
      url: "quotes",
      id: q.id,
    })),
  ];
  return {
    expiring,
    scheduled,
    due,
    overdue,
    alerts,
    needsMessage,
    pending,
    renewals,
    customAlerts,
    notifyFor,
  };
}
export type AlertRow = Awaited<ReturnType<typeof queues>>["overdue"][number];
export async function digest(retry = false) {
  const { pending, alerts, needsMessage, expiring, overdue, customAlerts } =
    await queues();
  const list = (rows: AlertRow[], visit = false) =>
    rows.map((r) =>
      [
        r.m.customer.name,
        r.m.customer.phone,
        r.m.serial,
        r.c.planId === free ? "Free year" : r.c.plan.name,
        visit || "due" in r
          ? "Visit " + r.visitNo + " of " + (r.c.free || r.c.outer || 4) + " · " + display(r.next!)
          : "Expiry " + display(r.c.end!),
      ].join(" · "),
    );
  const customLines = customAlerts.map((r) =>
    [
      display(r.dueDate),
      r.left < 0 ? "OVERDUE" : r.left === 0 ? "TODAY" : "in " + r.left + "d",
      r.title,
      r.phone || "",
      r.note || "",
    ]
      .filter(Boolean)
      .join(" · "),
  );
  const sections = [
    ["NEEDS MESSAGE (not yet sent or called)", ...list(needsMessage, true)],
    ["Pending", ...pending.map((p) => [p.name, p.phone, p.task].join(" · "))],
    ["Due today and service alerts (1 or 7 days)", ...list(alerts, true)],
    [
      "Expiring (30, 7, 1 days or today)",
      ...list(expiring.filter((r) => [30, 7, 1, 0].includes(r.left))),
    ],
    ["Overdue", ...list(overdue)],
    ["Custom reminders (overdue, today & next 7 days)", ...customLines],
  ];
  const id = "digest-" + iso(today());
  const existing = await db.reminderLog.findUnique({ where: { id } });
  return email(
    id,
    "Kristelle Aqua · " + display(today()),
    sections
      .map((s) => (s.length === 1 ? s[0] + "\nNone" : s.join("\n")))
      .join("\n\n"),
    retry && !!existing,
  );
}
