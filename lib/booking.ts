import { z } from "zod";
import { ensure, InputError } from "./access";
import { B, Type, Quota, Payment } from "./common";
import { active, Tx } from "./contracts";
import { date, amount, slot, str, optional } from "./validation";
import { today } from "./dates";
import type { Data } from "./admin";
async function customerCovered(tx: Tx, customerId: string, date: Date) {
  return tx.contract.findFirst({
    where: {
      machine: { customerId },
      start: { lte: date },
      end: { gte: date },
    },
  });
}
export async function processBooking(tx: Tx, action: string, f: Data) {
  const { id } = f;
  const b = await tx.booking.findUniqueOrThrow({ where: { id } });
  if (b.status === B.COMPLETED && action === "complete")
    throw new InputError("Already completed");
  ensure(
    b.status === B.PENDING || b.status === B.CONFIRMED,
    "This request is already closed.",
  );
  const where = { id, status: b.status };
  if (action === "decline")
    return tx.booking.update({
      where,
      data: { status: B.CANCELLED, reason: str.parse(f.reason), unread: false },
    });
  if (action === "reschedule" || action === "confirm") {
    const proposed = slot.parse(f);
    ensure(proposed.date >= today(), "Choose today or a future date.");
    const reply = b.proposal ? str.parse(f.reply) : b.reply;
    if (action === "reschedule")
      return {
        before: b,
        after: await tx.booking.update({
          where,
          data: {
            ...proposed,
            reply,
            status: B.PENDING,
            proposal: true,
            fee: null,
            unread: false,
          },
        }),
      };
    ensure(b.status === B.PENDING, "Already confirmed.");
    ensure(
      !b.proposal ||
        (b.slot === proposed.slot &&
          b.date.getTime() === proposed.date.getTime()),
      "Confirm the agreed slot or propose a new one.",
    );
    const fee = amount.parse(str.parse(f.fee));
    const customer = await tx.customer.upsert({
      where: { phone: b.phone },
      update: {},
      create: { phone: b.phone, name: b.name, address: b.address },
    });
    const serial = (f.serial || b.serial).trim().toUpperCase();
    let m = serial ? await tx.machine.findUnique({ where: { serial } }) : null;
    ensure(
      !m || m.customerId === customer.id,
      "Serial number belongs to another customer. Verify it by phone.",
    );
    if (!m && b.type === Type.PLAN_SERVICE) {
      // Public bookings omit serial; auto-match only when exactly one machine has an active plan.
      const machines = await tx.machine.findMany({
        where: { customerId: customer.id },
      });
      const covered = [];
      for (const cand of machines) {
        if (await active(tx, cand.id, proposed.date)) {
          covered.push(cand);
        }
      }
      ensure(
        covered.length <= 1,
        "Multiple active machines found for this phone (" +
          covered.map((x) => `${x.model} · ${x.serial}`).join(", ") +
          "). Enter the specific serial number before confirming.",
      );
      m = covered[0] ?? null;
    }
    const machine =
      m ||
      (serial
        ? await tx.machine.create({
            data: { serial, model: b.model, customerId: customer.id },
          })
        : null);
    const c = machine && (await active(tx, machine.id, proposed.date));
    if (b.type === Type.PLAN_SERVICE)
      ensure(
        c,
        "No active plan found for this phone on this date. Add a machine/plan in Customers or enter a serial.",
      );
    if (b.type === Type.PAID_VISIT) {
      ensure(
        machine ? !c : !(await customerCovered(tx, customer.id, proposed.date)),
        "Verify a serial number without an active contract.",
      );
      ensure(
        fee ===
          (await tx.settings.findUniqueOrThrow({ where: { id: 1 } })).visitFee,
        "Use the current visit fee.",
      );
    }
    if (b.type === Type.CONSULTANT_CALL)
      ensure(fee === 0, "Consultant calls are free.");
    return {
      before: b,
      after: await tx.booking.update({
        where,
        data: {
          ...proposed,
          reply,
          serial: machine?.serial ?? serial,
          customerId: customer.id,
          machineId: machine?.id ?? null,
          status: B.CONFIRMED,
          fee,
          proposal: false,
          unread: false,
        },
      }),
    };
  }
  ensure(
    action === "complete" && b.status === B.CONFIRMED,
    "Confirm this request first.",
  );
  const when = date.parse(f.date);
  ensure(when <= today(), "Visits cannot be completed in advance.");
  const payment = z.enum(Payment).parse(f.payment);
  ensure(
    (b.fee === 0) === (payment === Payment.COVERED),
    "Check the payment against the confirmed fee.",
  );
  let quota: Quota | null = null,
    contractId: string | null = null;
  if (b.type === Type.PLAN_SERVICE) {
    const c = await active(tx, b.machineId!, when);
    ensure(c, "No active plan on this date.");
    quota = z.enum(Quota).parse(f.quota);
    const max =
      quota === Quota.FREE ? c.free : quota === Quota.OUTER ? c.outer : c.inner;
    ensure(
      c.visits.filter((v) => v.quota === quota).length < max,
      "No visits left for this filter type.",
    );
    contractId = c.id;
  }
  if (b.type === Type.PAID_VISIT)
    ensure(
      !(b.machineId
        ? await active(tx, b.machineId, when)
        : await customerCovered(tx, b.customerId!, when)),
      "This customer has active coverage.",
    );
  await tx.booking.update({ where, data: { status: B.COMPLETED } });
  return tx.visit.create({
    data: {
      bookingId: id,
      date: when,
      amount: b.fee!,
      parts: optional.parse(f.parts),
      payment,
      quota,
      contractId,
    },
  });
}
