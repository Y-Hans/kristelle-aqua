import { chromium } from "playwright";
import assert from "node:assert/strict";
import "dotenv/config";
import { mkdir } from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3013";
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : "chromium",
});
const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
p.setDefaultTimeout(30000);
p.on("pageerror", (e) => console.error(e.message));
await mkdir(".local", { recursive: true });
async function visit(route) {
  const r = await p.goto(base + route, { waitUntil: "networkidle" });
  console.log(route, r.status());
  assert.ok(r.ok());
  assert.ok(!(await p.getByText("We couldn’t load this page.").count()));
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    console.error("Overflow", route);
}
async function checkFilters() {
  const filters = p.getByRole("navigation", { name: "System type" });
  const cards = p.locator("article.product");
  assert.deepEqual(await filters.getByRole("link").allTextContents(), [
    "Domestic",
    "Industrial",
  ]);
  assert.equal(await p.locator("main select").count(), 0);
  assert.equal(
    await filters.locator('[aria-current="page"]').innerText(),
    "Domestic",
  );
  for (const label of ["Industrial", "Domestic"]) {
    await filters.getByRole("link", { name: label }).click();
    await filters
      .locator('a[aria-current="page"]', { hasText: label })
      .waitFor();
    const categories = await cards.locator("p").allTextContents();
    assert.ok(
      categories.length && categories.every((c) => c === label + " RO"),
    );
  }
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
}
try {
  await visit("/");
  assert.equal(await p.locator(".switch").count(), 0);
  await p.screenshot({ path: ".local/desktop.png" });
  await visit("/products");
  await checkFilters();
  await p.setViewportSize({ width: 375, height: 812 });
  for (const path of [
    "/",
    "/plans",
    "/products",
    "/products/demo-water-softener",
    "/book",
    "/renew",
    "/my-service/invalid",
    "/admin/login",
  ]) {
    await visit(path);
    if (path === "/")
      await p.screenshot({ path: ".local/mobile.png", fullPage: true });
    if (path === "/products") {
      await checkFilters();
      await p.screenshot({ path: ".local/products-mobile.png" });
      if (process.env.CATALOG_ONLY) break;
    }
    if (path === "/products/demo-water-softener")
      assert.equal(await p.getByText("Capacity").count(), 0);
  }
  if (!process.env.CATALOG_ONLY) {
    await p.fill("[name=email]", process.env.ADMIN_EMAIL);
    await p.fill("[name=password]", process.env.OWNER_PASSWORD);
    await p.getByText("Sign in", { exact: true }).click();
    await p.waitForURL("**/admin");
    for (const page of [
      "",
      "/staff",
      "/bookings",
      "/products",
      "/customers",
      "/renewals",
      "/audit",
      "/digest",
      "/settings",
      "/quotes",
    ])
      await visit("/admin" + page);
  }
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 300));
  throw e;
} finally {
  await browser.close();
}
