import { Prisma, Payment, Quota } from "@prisma/client";
import { free, messages, R } from "./common";
import { today, period, quarters, display } from "./dates";
import { ensure } from "./access";
export type Tx = Prisma.TransactionClient;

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
  visits: { quota: Quota | null }[];
}) {
  if (!c.start || !c.end) return;
  return quarters(c.start, c.end)[
    c.visits.filter((v) => v.quota !== Quota.INNER).length
  ];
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
