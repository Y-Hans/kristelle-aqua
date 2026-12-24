import { db } from "./db";
import { today, days, display, iso } from "./dates";
import { B, Q, R, free, label } from "./common";
import { nextVisit } from "./contracts";
import { email } from "./mail";
export async function queues() {
  const now = today();
  await db.contract.updateMany({
    where: { status: R.SCHEDULED, start: { lte: now } },
    data: { status: R.ACTIVE },
  });
  const [bookings, quotes, renewals, machines] = await Promise.all([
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
  ]);
  const contracts = machines.flatMap((m) =>
    m.contracts.map((c, i) => ({
      c,
      m,
      left: days(c.end!, now),
      latest: i === 0,
      next: nextVisit(c),
    })),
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
  const alerts = service.filter((r) => [7, 1, 0].includes(r.due));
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
  return { expiring, scheduled, due, overdue, alerts, pending, renewals };
}
export type AlertRow = Awaited<ReturnType<typeof queues>>["overdue"][number];
export async function digest(retry = false) {
  const { pending, alerts, expiring, overdue } = await queues();
  const list = (rows: AlertRow[], visit = false) =>
    rows.map((r) =>
      [
        r.m.customer.name,
        r.m.customer.phone,
        r.m.serial,
        r.c.planId === free ? "Free year" : r.c.plan.name,
        visit || "due" in r
          ? "Service " + display(r.next!)
          : "Expiry " + display(r.c.end!),
      ].join(" · "),
    );
  const sections = [
    ["Pending", ...pending.map((p) => [p.name, p.phone, p.task].join(" · "))],
    ["Due today and service alerts (1 or 7 days)", ...list(alerts, true)],
    [
      "Expiring (30, 7, 1 days or today)",
      ...list(expiring.filter((r) => [30, 7, 1, 0].includes(r.left))),
    ],
    ["Overdue", ...list(overdue)],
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
