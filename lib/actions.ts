"use server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import {
  current,
  ensure,
  InputError,
  signIn,
  signOut,
  throttle,
} from "./access";
import { db } from "./db";
import { free, Role, Mode, messages, rupees, R } from "./common";
import { booking, quote, tel, serial, str, optional } from "./validation";
import { active, checkPlan, checkPlanByCustomer, findCustomerMachine, latest } from "./contracts";
import { today, days, display } from "./dates";
import { manage, ownerActions } from "./admin";
import { email } from "./mail";
import { digest } from "./reminders";
import { sendLink } from "./links";
function sanitizeErrorMessage(msg: string): string {
  return msg
    .replace(
      /(postgres(?:ql)?|mysql|redis|https?):\/\/[^\s"']+/gi,
      "$1://[redacted]",
    )
    .replace(/Bearer\s+[^\s"']+/gi, "Bearer [redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

export async function login(form: FormData) {
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    return { url: "/admin" };
  } catch {
    return { error: "Sign-in failed. Check your details or try again later." };
  }
}
export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}
export type Result = {
  error?: string;
  message?: string;
  url?: string;
  plan?: Awaited<ReturnType<typeof checkPlan>>;
  card?: { status: string; dates: string; price: string; eligible: boolean };
};
export async function submit(form: FormData): Promise<Result> {
  try {
    const f = Object.fromEntries(
      [...form].filter(([, v]) => typeof v === "string"),
    ) as Record<string, string>;
    const action = f.action;
    const isPublic = ["booking", "quote", "lookup", "renew"].includes(action);
    const user = await current();
    if (!isPublic || f.admin) ensure(user, "Sign in to continue.");
    if (ownerActions.includes(action))
      ensure(user?.role === Role.OWNER, "Owner access required.");
    if (isPublic && !user) {
      ensure(!f.website, "Request blocked.");
      await throttle(action);
    }
    if (action === "lookup") {
      const phone = tel.parse(f.phone);
      const useSerial = !f.name?.trim() && !!f.serial?.trim();
      if (f.purpose === "status") {
        return {
          plan: useSerial
            ? await checkPlan(db, phone, serial.parse(f.serial))
            : await checkPlanByCustomer(db, str.parse(f.name), phone),
        };
      }
      const m = useSerial
        ? await db.machine.findFirst({
            where: { serial: serial.parse(f.serial), customer: { phone } },
          })
        : (await findCustomerMachine(db, str.parse(f.name), phone)).machine;
      ensure(m, messages.missing);
      const recent = await latest(db, m.id);
      const scheduled = !!recent?.start && recent.start > today();
      const c = scheduled ? await active(db, m.id, today()) : recent;
      ensure(c?.end && c.start, messages.missing);
      const pending = await db.contract.findFirst({
        where: { machineId: m.id, status: R.PENDING_RENEWAL },
      });
      const n = days(c.end, today());
      return {
        card: {
          dates: display(c.start) + " – " + display(c.end),
          status: n < 0 ? "Expired" : n <= 30 ? "Expiring" : "Active",
          price: scheduled
            ? "Next contract starts " + display(recent!.start!)
            : pending
              ? messages.renewed
              : c.planId === free
                ? "Free first year cannot be renewed"
                : rupees(c.plan.price),
          eligible:
            !pending &&
            !scheduled &&
            c.planId !== free &&
            c.plan.price !== null,
        },
      };
    }
    const key = z.uuid().parse(f.key);
    if (action === "retry") {
      const message = await digest(true);
      revalidatePath("/admin/digest");
      return { message };
    }
    const result = await db.$transaction(
      async (tx) => {
        const actor = user?.email || "public";
        await tx.audit.create({
          data: { id: key, actor, action, target: f.id || "", detail: {} },
        });
        let detail: unknown = {},
          subject = "",
          message = "Saved",
          url = "",
          body = "";
        if (action === "quote") {
          const q = quote.parse(f);
          const item = await tx.product.findUniqueOrThrow({
            where: {
              id: q.productId,
              mode: Mode.CALL_FOR_QUOTE,
              deletedAt: null,
            },
          });
          const saved = await tx.quote.create({
            data: { ...q, productName: item.name },
          });
          subject = "New quote request";
          message = messages.quoted;
          detail = { id: saved.id };
          body = "Product: " + item.name + "\n" + JSON.stringify(q, null, 2);
        } else if (action === "booking") {
          const data = booking.parse(f);
          ensure(data.date >= today(), "Select today or a future date.");
          const saved = await tx.booking.create({
            data: { ...data, notes: user ? optional.parse(f.notes) : "" },
          });
          subject = "New booking request";
          message = messages.received;
          detail = { id: saved.id };
          body = JSON.stringify({ ...data, date: display(data.date) }, null, 2);
        } else if (action === "renew") {
          const phone = tel.parse(f.phone);
          const useSerial = !f.name?.trim() && !!f.serial?.trim();
          const m = useSerial
            ? await tx.machine.findFirst({
                where: {
                  serial: serial.parse(f.serial),
                  customer: { phone },
                },
                include: { customer: true },
              })
            : await (async () => {
                const found = await findCustomerMachine(
                  tx,
                  str.parse(f.name),
                  phone,
                );
                return found.machine
                  ? { ...found.machine, customer: found.customer }
                  : null;
              })();
          ensure(m, messages.missing);
          const c = await latest(tx, m.id);
          ensure(c?.start, messages.missing);
          ensure(
            c.start <= today(),
            "Your next contract is already scheduled.",
          );
          ensure(
            c.planId !== free && c.plan.price !== null,
            "Please call us to choose a paid plan.",
          );
          const saved = await tx.contract.create({
            data: {
              machineId: m.id,
              planId: c.planId,
              previousId: c.id,
              status: R.PENDING_RENEWAL,
              unread: true,
            },
          });
          subject = "New renewal request";
          message = messages.renewed;
          detail = { id: saved.id };
          body = [
            m.customer.name,
            m.customer.phone,
            m.serial,
            c.plan.name,
          ].join("\n");
        } else if (action === "send") {
          url = await sendLink(tx, f, key, user!.email);
          detail = { kind: f.kind };
          message = "WhatsApp link ready";
        } else {
          detail = await manage(
            tx,
            action,
            f,
            form
              .getAll("photos")
              .filter((v): v is File => typeof v !== "string" && v.size > 0),
            actor,
          );
        }
        await tx.audit.update({
          where: { id: key },
          data: { detail: JSON.parse(JSON.stringify(detail)) },
        });
        return { subject, message, url, body };
      },
      { isolationLevel: "Serializable", timeout: 25000 },
    );
    if (result.subject)
      await email("request-" + key, result.subject, result.body).catch(() =>
        console.error("Email log failed", key),
      );
    revalidatePath("/admin", "layout");
    if (ownerActions.includes(action)) revalidatePath("/", "layout");
    return { message: result.message, url: result.url };
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    if (e instanceof z.ZodError) {
      const i = e.issues[0];
      return { error: i.path.join(" ") + " · " + i.message };
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (
        form.get("action") === "complete" &&
        (await db.visit.findUnique({
          where: { bookingId: String(form.get("id")) },
        }))
      )
        return { message: "Already completed" };
      if (e.code === "P2002")
        return {
          error:
            "Already recorded. Check for an existing request or duplicate value.",
        };
      if (["P2025", "P2034"].includes(e.code))
        return { error: "This record changed. Refresh and try again." };
    }
    const actionName = form.get("action");
    const code =
      e &&
      typeof e === "object" &&
      "code" in e &&
      typeof (e as { code?: unknown }).code === "string"
        ? (e as { code: string }).code
        : undefined;
    console.error("submit unexpected error", {
      action: typeof actionName === "string" ? actionName : "unknown",
      name: e instanceof Error ? e.name : typeof e,
      ...(code ? { code } : {}),
      message:
        e instanceof Error
          ? sanitizeErrorMessage(e.message)
          : "Non-error thrown",
    });
    return { error: "Could not save. Check your details and try again." };
  }
}
