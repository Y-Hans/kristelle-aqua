import "dotenv/config";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { B, Type, Payment, Quota, free, R, Mode, Field } from "../lib/common";
import { day, iso, add, today, display } from "../lib/dates";
import { checkPlan, confirmPlan, nextVisit } from "../lib/contracts";
import { processBooking } from "../lib/booking";
import { manage } from "../lib/admin";
import { randomUUID } from "node:crypto";
assert.match(process.env.DATABASE_URL!, /@127\.0\.0\.1:55439\/postgres$/);
const db = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL + "?schema=qa",
});
const rollback = new Error("end QA");
async function run() {
  try {
    await db.$transaction(
      async (tx) => {
        const customer = await tx.customer.create({
          data: {
            phone: "7" + Date.now().toString().slice(-9),
            name: "QA",
            address: "Ahmedabad",
          },
        });
        const create = () =>
          tx.machine.create({
            data: {
              customerId: customer.id,
              model: "QA",
              serial: randomUUID().toUpperCase(),
            },
          });
        const machine = await create(),
          gift = await create();
        const lookup = (on: Date) =>
          checkPlan(tx, customer.phone, machine.serial, on);
        assert.equal(await lookup(today()), null);
        await assert.rejects(
          checkPlan(tx, "0000000000", machine.serial),
          /matching machine/,
        );
        await assert.rejects(
          checkPlan(tx, customer.phone, "MISSING-" + machine.serial),
          /matching machine/,
        );
        const initial = await confirmPlan(
          tx,
          machine.id,
          "standard",
          Payment.CASH,
          day("2024-02-29"),
        );
        assert.equal(iso(initial.end!), "2025-02-28");
        assert.equal(await lookup(day("2024-02-28")), null);
        assert.deepEqual(await lookup(initial.end!), {
          name: "Standard",
          active: true,
          start: display(initial.start!),
          end: display(initial.end!),
        });
        await tx.plan.update({
          where: { id: "standard" },
          data: { price: 2800 },
        });
        const pending = await tx.contract.create({
          data: {
            machineId: machine.id,
            planId: "standard",
            previousId: initial.id,
          },
        });
        assert.equal((await lookup(today()))?.active, false);
        const fresh = await confirmPlan(
          tx,
          machine.id,
          "standard",
          Payment.DIRECT_UPI,
          today(),
          pending.id,
        );
        assert.equal(fresh.status, R.ACTIVE);
        assert.ok(fresh.gap > 0);
        assert.equal(fresh.outer, 4);
        assert.equal(fresh.price, 2800);
        assert.equal(
          (await tx.contract.findUniqueOrThrow({ where: { id: initial.id } }))
            .price,
          2500,
        );
        assert.equal(iso(fresh.start!), iso(today()));
        assert.equal((await lookup(today()))?.active, true);
        assert.equal((await lookup(add(today(), -1)))?.active, false);
        assert.equal((await lookup(initial.end!))?.end, display(initial.end!));
        console.log("Plan lookup, matching details, inclusive dates and gaps");
        console.log("Late renewal, month-end, gap and immutable price");
        await confirmPlan(
          tx,
          gift.id,
          free,
          Payment.COVERED,
          day("2024-01-31"),
        );
        await assert.rejects(
          confirmPlan(tx, gift.id, free, Payment.COVERED, today()),
        );
        await confirmPlan(tx, gift.id, "standard", Payment.CASH, today());
        console.log("Free year blocked, paid upgrade allowed");
        const request = async (type: Type) =>
          tx.booking.create({
            data: {
              type,
              name: "QA",
              phone: customer.phone,
              address: customer.address,
              serial: machine.serial,
              model: "QA",
              date: today(),
              slot: "9 am – 12 pm",
            },
          });
        const f = {
          id: "",
          fee: "0",
          slot: "9 am – 12 pm",
          date: iso(today()),
          payment: Payment.COVERED,
          quota: Quota.INNER,
        };
        const paid = await request(Type.PAID_VISIT);
        await assert.rejects(
          processBooking(tx, "confirm", { ...f, id: paid.id, fee: "150" }),
          /active/,
        );
        for (let i = 0; i < 3; i++) {
          const b = await request(
            i === 2 ? Type.SINGLE_REPAIR : Type.PLAN_SERVICE,
          );
          f.id = b.id;
          await processBooking(tx, "confirm", f);
          if (i === 1)
            await assert.rejects(
              processBooking(tx, "complete", f),
              /No visits/,
            );
          else await processBooking(tx, "complete", f);
          if (i === 0)
            await assert.rejects(
              processBooking(tx, "complete", f),
              /Already completed/,
            );
        }
        const c = await tx.contract.findUniqueOrThrow({
          where: { id: fresh.id },
          include: { visits: true },
        });
        assert.equal(c.visits.length, 1);
        assert.equal(c.visits[0].quota, Quota.INNER);
        assert.ok(nextVisit(c)! > today());
        console.log(
          "Active coverage, inner quota, single repair and duplicate completion",
        );
        const b = await request(Type.CONSULTANT_CALL);
        const proposed = { ...f, id: b.id, date: iso(add(today(), 2)) };
        await processBooking(tx, "reschedule", proposed);
        assert.equal(
          (await tx.booking.findUniqueOrThrow({ where: { id: b.id } })).status,
          B.PENDING,
        );
        await assert.rejects(
          processBooking(tx, "confirm", {
            ...proposed,
            reply: "Yes",
            date: f.date,
          }),
          /agreed slot/,
        );
        await processBooking(tx, "confirm", { ...proposed, reply: "Agreed" });
        await processBooking(tx, "decline", {
          id: b.id,
          reason: "Customer called",
        });
        assert.equal(
          (await tx.booking.findUniqueOrThrow({ where: { id: b.id } })).status,
          B.CANCELLED,
        );
        console.log("Reschedule, reply and decline");
        const product = {
          name: "QA product",
          category: "Domestic RO",
          description: "",
          images: "",
          mode: Mode.FIXED_PRICE,
          price: "1300",
          fields: JSON.stringify([
            {
              id: "one",
              name: "Colour",
              type: Field.TEXT,
              visible: true,
              value: "Blue",
            },
          ]),
        };
        await manage(tx, "product", product, []);
        const created = await tx.product.findFirstOrThrow({
          where: { name: product.name },
        });
        await manage(
          tx,
          "product",
          {
            ...product,
            id: created.id,
            version: created.updatedAt.toISOString(),
            fields: "[]",
          },
          [],
        );
        const saved = await tx.product.findUniqueOrThrow({
          where: { id: created.id },
        });
        assert.ok(JSON.stringify(saved.fields).includes("archived"));
        assert.ok(JSON.stringify(saved.fields).includes("Blue"));
        await assert.rejects(
          manage(tx, "product", { ...product, category: "Geyser" }, []),
          /Get quote/,
        );
        await manage(tx, "removeDemo", {}, []);
        assert.equal(
          await tx.product.count({ where: { isDemo: true, deletedAt: null } }),
          0,
        );
        console.log("Category pricing, field archive and demo removal");
        throw rollback;
      },
      { timeout: 15000 },
    );
  } catch (e) {
    if (e !== rollback) throw e;
  }
}
run().finally(() => db.$disconnect());
