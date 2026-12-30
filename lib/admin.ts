import { z } from "zod";
import { hash } from "bcryptjs";
import { ensure } from "./access";
import { Mode, Role, Payment, Spec, Q, free } from "./common";
import { amount, date, optional, person, serial, spec, str, tel } from "./validation";
import {
  confirmPlan,
  getSchedule,
  readOverrides,
  validateSchedule,
  Tx,
} from "./contracts";
import { add, day, days, iso, today } from "./dates";
import { processBooking } from "./booking";
export const ownerActions = [
  "product",
  "removeProduct",
  "removeDemo",
  "category",
  "settings",
  "staff",
  "disable",
  "reset",
  "removeQuote",
  "revoke",
  "retry",
];
export type Data = Record<string, string>;
export async function manage(
  tx: Tx,
  action: string,
  f: Data,
  uploadedUrls: string[] = [],
  actor = "",
) {
  const { id } = f;
  const deletedAt = new Date();
  switch (action) {
    case "product": {
      const data = z
        .object({
          name: str,
          description: z.string().trim().max(2000),
          category: str,
          mode: z.enum(Mode),
        })
        .parse(f);
      const category = await tx.category.findUniqueOrThrow({
        where: { name: data.category },
      });
      ensure(
        !category.quoteOnly || data.mode === Mode.CALL_FOR_QUOTE,
        "This category requires Get quote.",
      );
      const old = id
        ? await tx.product.findUniqueOrThrow({ where: { id, deletedAt: null } })
        : null;
      const fields = spec.array().max(80).parse(JSON.parse(f.fields));
      ensure(
        new Set(fields.map((s) => s.id)).size === fields.length,
        "Duplicate fields",
      );
      const variantPrices = fields
        .filter((s) => s.options === "variant" && Number(s.value) > 0)
        .map((s) => Math.round(Number(s.value)));
      const price =
        data.mode === Mode.FIXED_PRICE
          ? variantPrices.length > 0
            ? Math.min(...variantPrices)
            : amount.refine((v) => v > 0).parse(f.price)
          : null;
      const history = ((old?.fields ?? []) as Spec[])
        .filter((s) => s.archived || !fields.some((n) => n.id === s.id))
        .map((s) => ({ ...s, archived: true }));
      const images = (f.images ?? "")
        .split(/\r?\n/)
        .map((v) => v.trim())
        .filter(Boolean);
      ensure(
        images.every(
          (url) =>
            old?.images.includes(url) ||
            (url.startsWith("/products/") &&
              !url.includes("..") &&
              !url.includes("\\")) ||
            (url.startsWith("https://") && URL.canParse(url)),
        ),
        "Use HTTPS image URLs or /products/ paths.",
      );
      if (uploadedUrls.length) {
        images.push(...uploadedUrls);
      }
      const values = {
        ...data,
        price,
        fields: [...fields, ...history],
        images,
      };
      if (old) {
        await tx.product.update({
          where: { id, updatedAt: new Date(f.version) },
          data: values,
        });
        return { before: old, after: values };
      }
      const slug =
        (data.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .slice(0, 70) || "item") +
        "-" +
        crypto.randomUUID().slice(0, 8);
      return tx.product.create({ data: { ...values, slug } });
    }
    case "removeDemo":
      return tx.product.updateMany({
        where: { isDemo: true, deletedAt: null },
        data: { deletedAt },
      });
    case "removeProduct":
      return tx.product.update({
        where: { id, deletedAt: null },
        data: { deletedAt },
      });
    case "category":
      return tx.category.create({
        data: { name: str.parse(f.name), quoteOnly: f.quoteOnly === "on" },
      });
    case "settings": {
      const before = await tx.settings.findUniqueOrThrow({ where: { id: 1 } });
      const plans = await tx.plan.findMany();
      for (const plan of plans)
        if (plan.id !== free) {
          const price =
            f[plan.id] === "" && plan.id.startsWith("industrial")
              ? null
              : amount.refine((n) => n > 0).parse(f[plan.id]);
          await tx.plan.update({ where: { id: plan.id }, data: { price } });
        }
      const after = await tx.settings.update({
        where: { id: 1 },
        data: {
          visitFee: amount.parse(f.visitFee),
          single: str.parse(f.single),
          planNote: str.parse(f.planNote),
          warranty: z.string().trim().min(1).max(1000).parse(f.warranty),
        },
      });
      return {
        before,
        plans,
        after,
        prices: Object.fromEntries(plans.map((p) => [p.id, f[p.id]])),
      };
    }
    case "customer": {
      const customer = await tx.customer.create({ data: person.parse(f) });
      if (f.freeYear !== "on") return customer;
      const purchaseDate = date.parse(f.date);
      ensure(purchaseDate <= today(), "Purchase date cannot be in the future.");
      const rawSerial = f.serial?.trim();
      const machineSerial = rawSerial
        ? serial.parse(rawSerial)
        : "KA-" +
          customer.phone.slice(-4) +
          "-" +
          crypto.randomUUID().slice(0, 4).toUpperCase();
      const machine = await tx.machine.create({
        data: {
          customerId: customer.id,
          model: f.model?.trim() ? str.parse(f.model) : "RO Water Purifier",
          serial: machineSerial,
        },
      });
      const contract = await confirmPlan(
        tx,
        machine.id,
        free,
        Payment.COVERED,
        purchaseDate,
      );
      return { customer, machine, contract };
    }
    case "reminder": {
      const phone = f.phone?.trim() ? tel.parse(f.phone) : "";
      return tx.reminder.create({
        data: {
          title: str.parse(f.title),
          note: optional.parse(f.note),
          dueDate: date.parse(f.dueDate),
          phone,
          createdBy: actor,
        },
      });
    }
    case "toggleReminder": {
      const r = await tx.reminder.findUniqueOrThrow({ where: { id } });
      return tx.reminder.update({
        where: { id },
        data: { done: !r.done, doneAt: r.done ? null : new Date() },
      });
    }
    case "deleteReminder":
      return tx.reminder.delete({ where: { id } });
    case "postponeVisit": {
      const c = await tx.contract.findUniqueOrThrow({
        where: { id },
        include: { visits: true },
      });
      const visitNo = z.coerce.number().int().min(1).max(4).parse(f.visit);
      const newDate = date.parse(f.date);
      const reason = optional.parse(f.reason) || "Rescheduled by staff";
      const scope = f.scope === "shift" ? "shift" : "single";
      ensure(newDate >= today(), "Choose today or a future date.");
      const doneCount = c.visits.filter((v) => v.quota !== "INNER").length;
      ensure(visitNo > doneCount, "This visit is already completed.");
      const currentSchedule = getSchedule(c);
      const targetSlot = currentSchedule.find((s) => s.visit === visitNo);
      ensure(targetSlot, "Visit not found in schedule.");
      const deltaDays = days(newDate, targetSlot.date);
      const nextOverrides = readOverrides(c.scheduleOverrides).filter(
        (o) => (scope === "shift" ? o.visit < visitNo : o.visit !== visitNo),
      );
      const stampedAt = new Date().toISOString();
      if (scope === "shift") {
        for (const s of currentSchedule) {
          if (s.visit >= visitNo) {
            nextOverrides.push({
              visit: s.visit,
              originalDate: iso(s.originalDate),
              date: iso(s.visit === visitNo ? newDate : add(s.date, deltaDays)),
              reason,
              postponedAt: stampedAt,
            });
          }
        }
      } else {
        nextOverrides.push({
          visit: visitNo,
          originalDate: iso(targetSlot.originalDate),
          date: iso(newDate),
          reason,
          postponedAt: stampedAt,
        });
      }
      const allowPastEnd = f.allowPastEnd === "on";
      const proposedSchedule = currentSchedule.map((s) => {
        const ov = nextOverrides.find((o) => o.visit === s.visit);
        return { visit: s.visit, date: ov ? day(ov.date) : s.date };
      });
      validateSchedule(proposedSchedule, c.end, allowPastEnd);
      await tx.contract.update({
        where: { id },
        data: { scheduleOverrides: nextOverrides },
      });
      return {
        visitNo,
        from: iso(targetSlot.date),
        to: iso(newDate),
        scope,
        reason,
        extendedPastEnd:
          allowPastEnd && !!c.end && proposedSchedule.some((s) => s.date > c.end!),
      };
    }
    case "markNotified": {
      const target = str.parse(f.target);
      const kind = f.kind === "expiry" ? "expiry-called" : "service-called";
      return tx.reminderLog.create({
        data: {
          id: crypto.randomUUID(),
          kind,
          target,
          sentAt: new Date(),
          error: actor ? "Called by " + actor : null,
        },
      });
    }
    case "machine":
      return tx.machine.create({
        data: {
          customerId: id,
          model: str.parse(f.model),
          serial: serial.parse(f.serial),
        },
      });
    case "contract":
      return confirmPlan(
        tx,
        id,
        str.parse(f.planId),
        z.enum(Payment).parse(f.payment),
        date.parse(f.date),
      );
    case "approve": {
      const c = await tx.contract.findUniqueOrThrow({ where: { id } });
      return confirmPlan(
        tx,
        c.machineId,
        c.planId,
        z.enum(Payment).parse(f.payment),
        today(),
        id,
      );
    }
    case "updateQuote":
      return tx.quote.update({
        where: { id, deletedAt: null },
        data: {
          status: z.enum(Q).parse(f.status),
          notes: z.string().trim().max(3000).parse(f.notes),
          unread: false,
        },
      });
    case "removeQuote":
      return tx.quote.update({
        where: { id, deletedAt: null },
        data: { deletedAt },
      });
    case "staff":
      return tx.user.create({
        data: {
          email: z.email().parse(f.email).toLowerCase(),
          name: str.parse(f.name),
          role: Role.STAFF,
          password: await hash(
            z.string().min(12).max(72).parse(f.password),
            12,
          ),
        },
        select: { id: true, email: true },
      });
    case "disable":
    case "reset":
      return tx.user.update({
        where: { id, role: Role.STAFF, deletedAt: null },
        data: {
          version: { increment: 1 },
          ...(action === "disable"
            ? { deletedAt }
            : {
                password: await hash(
                  z.string().min(12).max(72).parse(f.password),
                  12,
                ),
              }),
        },
        select: { email: true },
      });
    case "revoke":
      return tx.serviceLink.update({
        where: { id },
        data: { revokedAt: new Date() },
        select: { customerId: true },
      });
    case "read":
      await tx.booking.updateMany({
        where: { unread: true },
        data: { unread: false },
      });
      await tx.contract.updateMany({
        where: { unread: true },
        data: { unread: false },
      });
      return tx.quote.updateMany({
        where: { unread: true },
        data: { unread: false },
      });
    default:
      return processBooking(tx, action, f);
  }
}
