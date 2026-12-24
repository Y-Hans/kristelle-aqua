import { chromium } from "playwright";
import assert from "node:assert/strict";
import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
const base = process.env.TEST_URL || "http://127.0.0.1:3013";
assert.match(base, /^http:\/\/127\.0\.0\.1:301[3-9]$/);
assert.match(process.env.DATABASE_URL, /@127\.0\.0\.1:55439\/postgres$/);
const db = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL + "?schema=qa",
});
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : "chromium",
});
const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
p.setDefaultTimeout(8000);
const visit = async (path) => {
  await p.goto(base + path, { waitUntil: "networkidle" });
  assert.equal(await p.getByText("We couldn’t load this page.").count(), 0);
};
const input = async (name, v, scope = p) =>
  scope
    .locator("[name=" + name + "]")
    .first()
    .fill(v);
const click = async (name, scope = p) =>
  scope.getByRole("button", { name, exact: true }).first().click();
const wait = async (t) => p.getByText(t, { exact: false }).first().waitFor();
const phone = "8" + Date.now().toString().slice(-9);
const name = "QA " + phone,
  serial = "RO-" + phone;
const date = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const login = async (email, password) => {
  await visit("/admin/login");
  await input("email", email);
  await input("password", password);
  await click("Sign in");
  await p.waitForURL("**/admin");
};
try {
  await visit("/products/demo-water-softener?quote=1");
  await input("name", name);
  await input("phone", "+91 " + phone);
  await input("requirements", "Water softener for QA");
  await click("Request quote");
  await wait("Raja will contact");
  const quote = await db.quote.findFirstOrThrow({ where: { phone } });
  console.log("Quote recorded");
  await visit("/book");
  await p.getByText("Single repair", { exact: true }).click();
  await click("Continue");
  for (const [k, v] of Object.entries({
    name,
    phone,
    address: "Ahmedabad",
    model: "QA purifier",
    serial,
    date,
  }))
    await input(k, v);
  await click("Review request");
  await click("Submit request");
  await wait("Request received");
  const booking = await db.booking.findFirstOrThrow({ where: { phone } });
  console.log("Booking recorded");
  await login(process.env.ADMIN_EMAIL, process.env.OWNER_PASSWORD);
  await visit("/admin/products");
  await wait("Add product");
  await p
    .locator("summary")
    .filter({ hasText: "Demo Water Softener" })
    .first()
    .click();
  await p
    .getByPlaceholder("Add value")
    .filter({ visible: true })
    .first()
    .waitFor();
  console.log("Editor renders");
  await visit("/admin/bookings");
  let card = p.locator("#" + booking.id);
  await card.getByText("Confirm slot and fee").click();
  await input("fee", "250", card);
  await click("Confirm booking", card);
  await card.waitFor({ state: "detached" });
  await visit("/admin/bookings?status=CONFIRMED");
  card = p.locator("#" + booking.id);
  await card.getByText("Mark complete").click();
  await input("parts", "Tap", card);
  await card.getByRole("button", { name: "Record completion" }).dblclick();
  await card.waitFor({ state: "detached" });
  assert.equal(await db.visit.count({ where: { bookingId: booking.id } }), 1);
  const machine = await db.machine.findUniqueOrThrow({ where: { serial } });
  console.log("Confirmed, completed once");
  await visit("/admin/customers/" + machine.customerId);
  await p.getByText("Start contract").click();
  await p.selectOption("[name=planId]", "standard");
  await click("Save");
  await wait("Standard ·");
  await visit("/renew");
  await input("phone", phone);
  await input("serial", serial);
  await click("Check plan");
  await click("Request renewal");
  await wait("Pay offline");
  await visit("/admin/renewals");
  const renewal = await db.contract.findFirstOrThrow({
    where: { machineId: machine.id, start: null },
  });
  card = p.locator("#" + renewal.id);
  await click("Confirm payment & renew", card);
  await card.waitFor({ state: "detached" });
  const contracts = await db.contract.findMany({
    where: { machineId: machine.id },
    orderBy: { start: "asc" },
  });
  assert.equal(
    contracts[1].start.getTime() - contracts[0].end.getTime(),
    86400000,
  );
  console.log("Early renewal starts next day");
  await visit("/admin/customers/" + machine.customerId);
  const handoff = p.waitForRequest("https://wa.me/**");
  await p.route("https://wa.me/**", async (route) => {
    await route.abort();
  });
  await click("Send history link via WhatsApp");
  const target = (await handoff).url();
  const token = new URL(target).searchParams
    .get("text")
    .split("/my-service/")[1];
  await visit("/my-service/" + token);
  await wait(serial);
  await visit("/admin/digest");
  p.on("dialog", (d) => d.accept());
  const linkCard = p.locator(".card").filter({ hasText: phone }).first();
  await click("Revoke", linkCard);
  await linkCard.waitFor({ state: "detached" });
  await visit("/my-service/" + token);
  await wait("no longer active");
  assert.equal(await p.getByText(serial).count(), 0);
  console.log("History and revocation");
  const password = randomUUID(),
    email = phone + "@example.test";
  await db.user.create({
    data: { name, email, password: await hash(password, 12), role: Role.STAFF },
  });
  await p.context().clearCookies();
  await login(email, password);
  for (const path of ["audit", "digest", "staff", "settings"]) {
    await visit("/admin/" + path);
    assert.match(
      await p.locator("body").innerText(),
      /404|could not be found/i,
    );
  }
  await visit("/admin/products");
  assert.equal(await p.getByText("Add product").count(), 0);
  await visit("/admin/quotes");
  card = p.locator("#" + quote.id);
  await card.locator("summary").click();
  assert.equal(await card.getByText("Archive quote").count(), 0);
  await input("notes", "QA note", card);
  const savedQuote = p.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith("/admin/quotes"),
  );
  await click("Save", card);
  assert.ok((await savedQuote).ok());
  await card
    .getByRole("status")
    .getByText("Saved", { exact: true })
    .or(card.getByText("Saved", { exact: true }))
    .first()
    .waitFor();
  assert.equal(
    (await db.quote.findUniqueOrThrow({ where: { id: quote.id } })).notes,
    "QA note",
  );
  console.log("Staff permissions and quote update");
} catch (e) {
  console.error(
    p.url().split("/my-service/")[0],
    (await p.locator("body").innerText()).slice(0, 800),
  );
  throw e;
} finally {
  await browser.close();
  await db.$disconnect();
}
