import { z } from "zod";
import { hash } from "bcryptjs";
import { ensure } from "./access";
import { Mode, Role, Payment, Spec, Q, free } from "./common";
import { amount, date, person, serial, spec, str } from "./validation";
import { confirmPlan, Tx } from "./contracts";
import { today } from "./dates";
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
export async function manage(tx: Tx, action: string, f: Data, files: File[]) {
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
      const price =
        data.mode === Mode.FIXED_PRICE
          ? amount.refine((v) => v > 0).parse(f.price)
          : null;
      const old = id
        ? await tx.product.findUniqueOrThrow({ where: { id, deletedAt: null } })
        : null;
      const fields = spec.array().max(80).parse(JSON.parse(f.fields));
      ensure(
        new Set(fields.map((s) => s.id)).size === fields.length,
        "Duplicate fields",
      );
      const history = ((old?.fields ?? []) as Spec[])
        .filter((s) => s.archived || !fields.some((n) => n.id === s.id))
        .map((s) => ({ ...s, archived: true }));
      const images = f.images
        .split(/\r?\n/)
        .map((v) => v.trim())
        .filter(Boolean);
      ensure(
        images.every(
          (url) =>
            old?.images.includes(url) ||
            (url.startsWith("https://") && URL.canParse(url)),
        ),
        "Use HTTPS image URLs.",
      );
      if (files.length) {
        const { upload } = await import("./upload");
        images.push(...(await Promise.all(files.map(upload))));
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
    case "customer":
      return tx.customer.create({ data: person.parse(f) });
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
