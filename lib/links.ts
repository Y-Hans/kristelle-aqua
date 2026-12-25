import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { db } from "./db";
import { Tx, getSchedule, nextVisit } from "./contracts";
import { B, free, rupees, label } from "./common";
import { display, add, days, iso, today } from "./dates";
import { ensure } from "./access";
import type { Data } from "./admin";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const sign = (s: string) =>
  createHmac("sha256", process.env.LINK_SECRET!).update(s).digest("base64url");
export async function serviceCustomer(token: string) {
  if (!/^[\w-]{43}\.[\w-]{43}$/.test(token) || !process.env.LINK_SECRET) return;
  const [raw, sig] = token.split(".");
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(sign(raw)))) return;
  const link = await db.serviceLink.findUnique({
    where: { hash: hash(raw), revokedAt: null, expires: { gt: new Date() } },
    select: { customerId: true },
  });
  if (link) return link.customerId;
}
export async function sendLink(tx: Tx, f: Data, key: string, actor: string) {
  const { kind, id } = f;
  let message = "",
    phone = "",
    logKind = kind,
    logTarget = id + " · " + actor;
  if (kind === "history") {
    const c = await tx.customer.findUniqueOrThrow({ where: { id } });
    ensure(
      process.env.APP_URL && process.env.LINK_SECRET,
      "Configure the site URL and link secret.",
    );
    const raw = randomBytes(32).toString("base64url");
    await tx.serviceLink.create({
      data: { hash: hash(raw), customerId: id, expires: add(new Date(), 30) },
    });
    phone = c.phone;
    message =
      "Your private Kristelle Aqua service history (valid for 30 days): " +
      process.env.APP_URL +
      "/my-service/" +
      raw +
      "." +
      sign(raw);
  } else if (kind === "booking") {
    const b = await tx.booking.findUniqueOrThrow({
      where: { id },
      include: { visit: true },
    });
    ensure(b.status === B.CONFIRMED || b.visit, "Confirm the request first.");
    phone = b.phone;
    message = b.visit
      ? "Service completed on " +
        display(b.visit.date) +
        ". Receipt: " +
        rupees(b.visit.amount) +
        " · " +
        label(b.visit.payment) +
        (b.visit.parts ? ". " + b.visit.parts : ".")
      : "Service confirmed for " +
        display(b.date) +
        ", " +
        b.slot +
        " IST. Fee: " +
        rupees(b.fee) +
        ".";
  } else if (kind === "custom") {
    const r = await tx.reminder.findUniqueOrThrow({ where: { id } });
    ensure(r.phone, "Add a phone number to this reminder first.");
    const diff = days(r.dueDate, today());
    const when =
      diff === 0
        ? "TODAY (" + display(r.dueDate) + ")"
        : diff > 0
          ? "in " + diff + (diff === 1 ? " day" : " days") + " (" + display(r.dueDate) + ")"
          : "on " + display(r.dueDate);
    phone = r.phone;
    message =
      "Reminder for " + when + ": " + r.title + (r.note ? " · " + r.note : "");
  } else {
    const c = await tx.contract.findUniqueOrThrow({
      where: { id },
      include: { machine: { include: { customer: true } }, visits: true },
    });
    const schedule = getSchedule(c);
    const total = c.free || c.outer || 4;
    const visitNo =
      c.visits.filter((v) => v.quota !== "INNER").length + 1;
    const slot = schedule[visitNo - 1];
    const next = slot?.date ?? nextVisit(c);
    ensure(c.end, "Missing contract dates.");
    phone = c.machine.customer.phone;
    const labelPlan = c.planId === free ? "Free 1-Year Service" : "AMC service";
    let body = "";
    if (kind === "postponed" && slot) {
      body =
        "Update: Your " +
        labelPlan +
        " (Visit " +
        visitNo +
        " of " +
        total +
        ") has been rescheduled from " +
        display(slot.originalDate) +
        " to " +
        display(slot.date) +
        (slot.reason ? " (" + slot.reason + ")" : "") +
        ". Please call us if you need another date.";
      logKind = "service-postponed-wa";
      logTarget = c.id + ":v" + visitNo + ":" + iso(slot.date);
    } else if (kind === "service" && next) {
      const diff = days(next, today());
      if (diff === 0)
        body =
          "There is a " +
          labelPlan +
          " (Visit " +
          visitNo +
          " of " +
          total +
          ") for your machine TODAY (" +
          display(next) +
          "). Please call us if you need to change the slot.";
      else if (diff > 0)
        body =
          "Reminder: Your " +
          labelPlan +
          " (Visit " +
          visitNo +
          " of " +
          total +
          ") is due in " +
          diff +
          (diff === 1 ? " day" : " days") +
          " on " +
          display(next) +
          ". Please call us to confirm your slot.";
      else
        body =
          "Reminder: Your " +
          labelPlan +
          " (Visit " +
          visitNo +
          " of " +
          total +
          ") was due on " +
          display(next) +
          ". Please call us to book.";
      logKind = "service-wa";
      logTarget = c.id + ":v" + visitNo + ":" + iso(next);
    } else {
      body =
        "Your plan ends on " +
        display(c.end) +
        ". " +
        (c.planId === free
          ? "Call us about paid plans."
          : "Request renewal at " + process.env.APP_URL + "/renew");
      logKind = "expiry-wa";
      logTarget = c.id + ":expiry:" + iso(c.end);
    }
    message = c.machine.model + " · " + body;
  }
  await tx.reminderLog.create({
    data: {
      id: key,
      kind: logKind,
      target: logTarget,
      sentAt: new Date(),
      error: "By " + actor,
    },
  });
  return (
    "https://wa.me/91" +
    phone +
    "?text=" +
    encodeURIComponent("Kristelle Aqua · " + message)
  );
}
