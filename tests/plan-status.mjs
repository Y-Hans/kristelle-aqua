import { chromium } from "playwright";
import assert from "node:assert/strict";
import "dotenv/config";
import { PrismaClient, RenewalStatus, Payment } from "@prisma/client";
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
const phone = "9" + Date.now().toString().slice(-9);
const suffix = randomUUID().toUpperCase();
const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const date = (offset) => new Date(Date.parse(today) + offset * 86400000);
const contract = (offset) => ({
  planId: "standard",
  start: date(offset),
  end: date(offset + 364),
  price: 2500,
  payment: Payment.CASH,
  status: offset > 0 ? RenewalStatus.SCHEDULED : RenewalStatus.ACTIVE,
});
try {
  const customer = await db.customer.create({
    data: {
      name: "Plan lookup QA",
      phone,
      address: "QA",
      machines: {
        create: [
          {
            model: "QA",
            serial: "CURRENT-" + suffix,
            contracts: { create: [contract(-364), contract(1)] },
          },
          {
            model: "QA",
            serial: "OLD-" + suffix,
            contracts: { create: [contract(-365)] },
          },
          { model: "QA", serial: "NONE-" + suffix },
        ],
      },
    },
  });
  for (const width of [375, 1280]) {
    const p = await browser.newPage({ viewport: { width, height: 850 } });
    p.setDefaultTimeout(10000);
    await p.goto(base + "/plans", { waitUntil: "networkidle" });
    await p.getByRole("link", { name: "Check your plan" }).click();
    await p.waitForURL("**/check-plan");
    for (const [prefix, status] of [
      ["wrong", null],
      ["current", "Active"],
      ["old", "Expired"],
      ["none", "No active plan"],
    ]) {
      await p.getByLabel("Mobile number").fill("+91 " + phone);
      await p.getByLabel("Machine serial number").fill(prefix + "-" + suffix);
      await p.getByRole("button", { name: "Check plan" }).click();
      if (!status) {
        await p.getByText(/couldn't find a matching machine/).waitFor();
        continue;
      }
      const result = p.getByRole("status");
      await result.getByText(status, { exact: true }).waitFor();
      if (prefix !== "none")
        await result.getByText("Standard", { exact: true }).waitFor();
      assert.equal(p.url(), base + "/check-plan");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.getByRole("button", { name: "Check another machine" }).click();
    }
    await p.close();
    console.log(
      width,
      "px · mismatch, active through today, expired and no coverage passed",
    );
  }
  assert.equal(
    await db.contract.count({
      where: { machine: { customerId: customer.id } },
    }),
    3,
  );
} finally {
  await browser.close();
  await db.$disconnect();
}
