import test from "node:test";
import assert from "node:assert/strict";
import { day, iso, month, period, quarters, today } from "../lib/dates";
import { phone } from "../lib/common";
test("quarterly anchors don't drift", () => {
  const p = period(day("2024-01-31"));
  assert.deepEqual(quarters(p.start, p.end).map(iso), [
    "2024-04-30",
    "2024-07-31",
    "2024-10-31",
    "2025-01-30",
  ]);
});
test("leap years and short months", () => {
  assert.equal(iso(month(day("2023-11-30"), 3)), "2024-02-29");
  assert.equal(iso(month(day("2024-11-30"), 3)), "2025-02-28");
  assert.equal(iso(period(day("2024-02-29")).end), "2025-02-28");
});
test("renewals preserve old dates and track missed days", () => {
  const end = day("2026-04-30");
  for (const s of ["2026-04-25", "2026-04-30", "2026-05-01"])
    assert.equal(iso(period(day(s), end).start), "2026-05-01");
  const late = period(day("2026-05-03"), end);
  assert.equal(late.gap, 2);
  assert.equal(iso(late.start), "2026-05-03");
  assert.equal(iso(end), "2026-04-30");
});
test("IST midnight", () => {
  assert.equal(iso(today(new Date("2026-01-31T18:29:59Z"))), "2026-01-31");
  assert.equal(iso(today(new Date("2026-01-31T18:30:00Z"))), "2026-02-01");
});
test("normalize +91, spaces and dashes", () =>
  assert.equal(phone("+91 70488-85515"), "7048885515"));
