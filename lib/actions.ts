"use server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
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
import { issueOtp, verifyOtp } from "./otp";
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

export async function login(form: FormData): Promise<Result> {
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    return { url: "/post-login" };
  } catch {
    return { error: "Sign-in failed. Check your details or try again later." };
  }
}
export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/post-login" });
}
export async function signup(form: FormData): Promise<Result> {
  try {
    await throttle("signup", 8);
    const name = str.parse(form.get("name"));
    const emailAddr = z.email().max(200).parse(String(form.get("email") ?? "").trim()).toLowerCase();
    const password = z.string().min(8, "Use at least 8 characters.").max(72).parse(String(form.get("password") ?? ""));
    const exists = await db.user.findUnique({ where: { email: emailAddr } });
    ensure(!exists, "An account with this email already exists. Please sign in.");
    await db.user.create({
      data: {
        name,
        email: emailAddr,
        password: await hash(password, 12),
        role: Role.CUSTOMER,
        provider: "credentials",
      },
    });
    await signIn("credentials", {
      email: emailAddr,
      password,
      redirect: false,
    });
    return { url: "/complete-profile" };
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    if (e instanceof z.ZodError) return { error: e.issues[0].message };
    console.error("Signup failed:", e);
    return { error: "Could not create account. Please try again." };
  }
}
export async function sendPhoneOtp(form: FormData): Promise<Result> {
  try {
    const user = await current();
    ensure(user && user.role === Role.CUSTOMER, "Sign in to continue.");
    await throttle("otp-send", 6);
    const phone = tel.parse(form.get("phone"));
    const taken = await db.user.findFirst({
      where: { phone, id: { not: user.id } },
    });
    ensure(!taken, "This phone number is already linked to another account.");
    const { mode } = await issueOtp(user.id, phone);
    await db.user.update({
      where: { id: user.id },
      data: { pendingPhone: phone },
    });
    return {
      message:
        mode === "dev"
          ? "OTP generated (check server console in local dev)."
          : "OTP sent to +91 " + phone + ".",
    };
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    if (e instanceof z.ZodError) return { error: e.issues[0].message };
    console.error("OTP send failed:", e);
    return { error: "Could not send OTP right now." };
  }
}
export async function verifyPhoneOtp(form: FormData): Promise<Result> {
  try {
    const user = await current();
    ensure(user && user.role === Role.CUSTOMER, "Sign in to continue.");
    await throttle("otp-verify", 15);
    const phone = tel.parse(form.get("phone"));
    const code = String(form.get("otp") ?? "");
    const address = optional.parse(form.get("address") ?? "");
    await verifyOtp(user.id, phone, code);
    await db.$transaction(async (tx) => {
      const taken = await tx.user.findFirst({
        where: { phone, id: { not: user.id } },
      });
      ensure(!taken, "This phone number is already linked to another account.");
      const existingCust = await tx.customer.findUnique({ where: { phone } });
      if (existingCust) {
        const linked = await tx.user.findFirst({
          where: { customerId: existingCust.id, id: { not: user.id } },
        });
        ensure(
          !linked,
          "This customer record is already linked to another login.",
        );
      }
      const customer =
        existingCust ??
        (await tx.customer.create({
          data: {
            name: user.name,
            phone,
            address: address || "Not provided",
          },
        }));
      await tx.user.update({
        where: { id: user.id },
        data: {
          phone,
          customerId: customer.id,
          pendingPhone: null,
        },
      });
    });
    revalidatePath("/my-account");
    return { url: "/my-account" };
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    if (e instanceof z.ZodError) return { error: e.issues[0].message };
    console.error("OTP verify failed:", e);
    return { error: "Could not verify OTP right now." };
  }
}
export async function logout() {
  await signOut({ redirectTo: "/login" });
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
    const isStaff = user?.role === Role.OWNER || user?.role === Role.STAFF;
    if (!isPublic || f.admin) ensure(isStaff, "Staff access required.");
    if (ownerActions.includes(action))
      ensure(user?.role === Role.OWNER, "Owner access required.");
    if (isPublic && !isStaff) {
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
      let m;
      if (useSerial) {
        m = await db.machine.findFirst({
          where: { serial: serial.parse(f.serial), customer: { phone } },
        });
      } else {
        const found = await findCustomerMachine(db, str.parse(f.name), phone);
        ensure(
          !found.ambiguous,
          "Multiple purifiers found for this phone (" +
            found.machines
              .filter((x) => x.contracts.some((c) => c.end))
              .map((x) => `${x.model} · ${x.serial}`)
              .join(", ") +
            "). Please enter the serial number to renew the right purifier.",
        );
        m = found.machine;
      }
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
    const photoFiles =
      action === "product"
        ? form
            .getAll("photos")
            .filter((v): v is File => typeof v !== "string" && v.size > 0)
        : [];
    let uploadedUrls: string[] = [];
    if (photoFiles.length) {
      const { upload } = await import("./upload");
      uploadedUrls = await Promise.all(photoFiles.map(upload));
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
            data: {
              ...data,
              notes: isStaff ? optional.parse(f.notes) : "",
              ...(user?.role === Role.CUSTOMER && user.customerId
                ? { customerId: user.customerId }
                : {}),
            },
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
                ensure(
                  !found.ambiguous,
                  "Multiple purifiers found for this phone (" +
                    found.machines
                      .filter((x) => x.contracts.some((c) => c.end))
                      .map((x) => `${x.model} · ${x.serial}`)
                      .join(", ") +
                    "). Please enter the serial number to renew the right purifier.",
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
          detail = await manage(tx, action, f, uploadedUrls, actor);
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
    if (e instanceof Prisma.PrismaClientInitializationError) {
      return {
        error: "Database is temporarily unavailable. Please try again shortly.",
      };
    }
    return { error: "Could not save. Check your details and try again." };
  }
}
