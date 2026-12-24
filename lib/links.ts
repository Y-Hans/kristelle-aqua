import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { db } from "./db";
import { Tx, nextVisit } from "./contracts";
import { B, free, rupees, label } from "./common";
import { display, add } from "./dates";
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
    phone = "";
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
        ". " +
        b.visit.parts
      : "Service confirmed for " +
        display(b.date) +
        ", " +
        b.slot +
        " IST. Fee: " +
        rupees(b.fee) +
        ".";
  } else {
    const c = await tx.contract.findUniqueOrThrow({
      where: { id },
      include: { machine: { include: { customer: true } }, visits: true },
    });
    const next = nextVisit(c);
    ensure(c.end, "Missing contract dates.");
    phone = c.machine.customer.phone;
    message =
      c.machine.model +
      " · " +
      (kind === "service" && next
        ? "Your quarterly service is due " +
          display(next) +
          ". Please call us to book."
        : "Your plan ends on " +
          display(c.end) +
          ". " +
          (c.planId === free
            ? "Call us about paid plans."
            : "Request renewal at " + process.env.APP_URL + "/renew"));
  }
  await tx.reminderLog.create({
    data: { id: key, kind, target: id + " · " + actor, sentAt: new Date() },
  });
  return (
    "https://wa.me/91" +
    phone +
    "?text=" +
    encodeURIComponent("Kristelle Aqua · " + message)
  );
}
