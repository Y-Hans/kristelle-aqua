import test from "node:test";
import assert from "node:assert/strict";
import { validateSchedule } from "../lib/contracts";
import { day } from "../lib/dates";
import { buildSmartComparison, type CompareProduct } from "../lib/compare";
import { Mode } from "../lib/common";

test("validateSchedule allows ordered dates within contract end", () => {
  assert.doesNotThrow(() =>
    validateSchedule(
      [
        { visit: 1, date: day("2026-04-01") },
        { visit: 2, date: day("2026-07-01") },
        { visit: 3, date: day("2026-10-01") },
        { visit: 4, date: day("2026-12-20") },
      ],
      day("2026-12-31"),
    ),
  );
});

test("validateSchedule rejects visits after contract end", () => {
  assert.throws(
    () =>
      validateSchedule(
        [
          { visit: 1, date: day("2026-04-01") },
          { visit: 2, date: day("2027-01-05") },
        ],
        day("2026-12-31"),
      ),
    /after the contract end date/i,
  );
});

test("validateSchedule allows visits after contract end with admin override, still enforcing order", () => {
  assert.doesNotThrow(() =>
    validateSchedule(
      [
        { visit: 1, date: day("2026-04-01") },
        { visit: 2, date: day("2027-01-05") },
      ],
      day("2026-12-31"),
      true,
    ),
  );
  assert.throws(
    () =>
      validateSchedule(
        [
          { visit: 1, date: day("2027-01-10") },
          { visit: 2, date: day("2027-01-05") },
        ],
        day("2026-12-31"),
        true,
      ),
    /cannot be before Visit 1/i,
  );
});

test("validateSchedule rejects out-of-order adjacent visits", () => {
  assert.throws(
    () =>
      validateSchedule(
        [
          { visit: 1, date: day("2026-08-01") },
          { visit: 2, date: day("2026-07-01") },
        ],
        day("2026-12-31"),
      ),
    /cannot be before Visit 1/i,
  );
});

test("buildSmartComparison ignores flow rate L/hr and budget digits", () => {
  const products: CompareProduct[] = [
    {
      slug: "tank-12",
      name: "Aqua Big 12L",
      category: "Domestic RO",
      description: "12L storage tank RO purifier",
      images: [],
      mode: Mode.FIXED_PRICE,
      price: 11500,
      specs: [{ name: "Storage tank", value: "12 L", unit: "" }],
      variants: [],
      minPrice: 11500,
      maxPrice: 11500,
    },
    {
      slug: "fast-flow",
      name: "Aqua Flow",
      category: "Domestic RO",
      description: "Compact purifier",
      images: [],
      mode: Mode.FIXED_PRICE,
      price: 11000,
      specs: [
        { name: "Purification capacity", value: "25 LPH", unit: "" },
        { name: "Storage tank", value: "7 L", unit: "" },
      ],
      variants: [],
      minPrice: 11000,
      maxPrice: 11000,
    },
  ];
  const res = buildSmartComparison(products, "Best tank under ₹15000");
  assert.equal(res.winner, "Aqua Big 12L");
});
