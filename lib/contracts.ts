import { Prisma, Payment, Quota } from "@prisma/client";
import { free, messages, R } from "./common";
import { today, period, quarters, display, day, iso } from "./dates";
import { ensure } from "./access";
export type Tx = Prisma.TransactionClient;

export type VisitOverride = {
  visit: number;
  originalDate: string;
  date: string;
  reason: string;
  postponedAt: string;
};

export type ScheduledVisit = {
  visit: number;
  originalDate: Date;
  date: Date;
  reason: string;
  postponed: boolean;
  postponedAt?: string;
};

export function readOverrides(raw: unknown): VisitOverride[] {
  return Array.isArray(raw) ? (raw as VisitOverride[]) : [];
}

export function getSchedule(c: {
  start: Date | null;
  end: Date | null;
  scheduleOverrides?: unknown;
}): ScheduledVisit[] {
  if (!c.start || !c.end) return [];
  const overrides = readOverrides(c.scheduleOverrides);
  return quarters(c.start, c.end).map((base, idx) => {
    const visit = idx + 1;
    const ov = overrides.find((o) => o.visit === visit);
    const originalDate = ov?.originalDate ? day(ov.originalDate) : base;
    const date = ov?.date ? day(ov.date) : base;
    return {
      visit,
      originalDate,
      date,
      reason: ov?.reason ?? "",
      postponed: !!ov && ov.date !== iso(base),
      postponedAt: ov?.postponedAt,
    };
  });
}

export function validateSchedule(
  proposed: { visit: number; date: Date }[],
  end: Date | null,
  allowPastEnd = false,
) {
  const ordered = [...proposed].sort((a, b) => a.visit - b.visit);
  for (let i = 0; i < ordered.length; i++) {
    const cur = ordered[i];
    if (!allowPastEnd && end && cur.date > end) {
      ensure(
        false,
        `Visit ${cur.visit} (${display(cur.date)}) is after the contract end date (${display(end)}). Tick "Allow extending beyond contract expiry" to override.`,
      );
    }
    if (i > 0 && cur.date < ordered[i - 1].date) {
      ensure(
        false,
        `Visit ${cur.visit} (${display(cur.date)}) cannot be before Visit ${ordered[i - 1].visit} (${display(ordered[i - 1].date)}).`,
      );
    }
  }
}

export async function findCustomerMachine(
  tx: Tx,
  name: string,
  phone: string,
) {
  const customer = await tx.customer.findUnique({
    where: { phone },
    include: {
      machines: {
        include: {
          contracts: {
            orderBy: { end: "desc" },
            include: { plan: true },
          },
        },
      },
    },
  });
  const entered = name.trim().toLowerCase();
  const stored = customer?.name.trim().toLowerCase() ?? "";
  ensure(
    customer &&
      entered &&
      (stored === entered ||
        stored.includes(entered) ||
        entered.includes(stored)),
    messages.missing,
  );
  // Prefer the machine with the most recent dated contract; flag ambiguity when > 1 machine exists.
  const ranked = [...customer.machines].sort((a, b) => {
    const ae = a.contracts.find((c) => c.end)?.end?.getTime() ?? 0;
    const be = b.contracts.find((c) => c.end)?.end?.getTime() ?? 0;
    return be - ae;
  });
  const datedCount = ranked.filter((m) => m.contracts.some((c) => c.end)).length;
  return {
    customer,
    machine: ranked[0] ?? null,
    machines: ranked,
    ambiguous: datedCount > 1,
  };
}

export async function checkPlanByCustomer(
  tx: Tx,
  name: string,
  phone: string,
  on = today(),
) {
  const { machine } = await findCustomerMachine(tx, name, phone);
  if (!machine) return null;
  const current = machine.contracts.find(
    (c) => c.start && c.end && c.start <= on,
  );
  if (!current?.start || !current.end) return null;
  return {
    name: current.plan.name,
    active: current.end >= on,
    start: display(current.start),
    end: display(current.end),
  };
}

export async function checkPlan(
  tx: Tx,
  phone: string,
  serial: string,
  on = today(),
) {
  const machine = await tx.machine.findFirst({
    where: { serial, customer: { phone } },
    select: {
      contracts: {
        // Ignore pending renewals and future coverage, even if already paid.
        where: { start: { lte: on }, end: { not: null } },
        orderBy: { end: "desc" },
        take: 1,
        select: { start: true, end: true, plan: { select: { name: true } } },
      },
    },
  });
  ensure(machine, messages.missing);
  const current = machine.contracts[0];
  if (!current?.start || !current.end) return null;
  return {
    name: current.plan.name,
    active: current.end >= on,
    start: display(current.start),
    end: display(current.end),
  };
}

export const latest = (tx: Tx, machineId: string) =>
  tx.contract.findFirst({
    where: { machineId, end: { not: null } },
    orderBy: { end: "desc" },
    include: { plan: true },
  });
export const active = (tx: Tx, machineId: string, date: Date) =>
  tx.contract.findFirst({
    where: { machineId, start: { lte: date }, end: { gte: date } },
    include: { visits: true, plan: true },
  });
export function nextVisit(c: {
  start: Date | null;
  end: Date | null;
  scheduleOverrides?: unknown;
  visits: { quota: Quota | null }[];
}) {
  const schedule = getSchedule(c);
  if (!schedule.length) return;
  return schedule[c.visits.filter((v) => v.quota !== Quota.INNER).length]?.date;
}
export async function confirmPlan(
  tx: Tx,
  machineId: string,
  planId: string,
  payment: Payment,
  on: Date,
  requestId?: string,
) {
  const plan = await tx.plan.findUniqueOrThrow({ where: { id: planId } });
  const old = await latest(tx, machineId);
  ensure(plan.price !== null, "Enter a contract price in Settings first.");
  ensure(
    !old ||
      (requestId && old.planId !== free) ||
      (old.planId === free && planId !== free && old.end! < on),
    "Use Renew for an existing paid contract.",
  );
  ensure(!requestId || plan.id !== free, "The free year cannot be renewed.");
  ensure(on <= today(), "Confirmation cannot be in the future.");
  ensure(
    (payment === Payment.COVERED) === (plan.price === 0),
    "Check the payment method.",
  );
  const dates = period(on, old?.end);
  const data = {
    ...dates,
    confirmedOn: on,
    price: plan.price,
    payment,
    outer: plan.outer,
    inner: plan.inner,
    free: plan.free,
    warranty: plan.warranty
      ? (await tx.settings.findUniqueOrThrow({ where: { id: 1 } })).warranty
      : null,
    status: dates.start > today() ? R.SCHEDULED : R.ACTIVE,
  };
  return requestId
    ? tx.contract.update({
        where: {
          id: requestId,
          status: R.PENDING_RENEWAL,
          previousId: old?.id,
        },
        data,
      })
    : tx.contract.create({ data: { ...data, machineId, planId } });
}
