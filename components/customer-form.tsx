"use client";
import { useState } from "react";
import { Form, Input, PhoneInput } from "./forms";
import { day, display, period, quarters } from "@/lib/dates";

export function CustomerForm({ defaultDate }: { defaultDate: string }) {
  const [freeYear, setFreeYear] = useState(false);
  const [purchaseDate, setPurchaseDate] = useState(defaultDate);
  const previewDates =
    freeYear && /^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)
      ? (() => {
          const { start, end } = period(day(purchaseDate));
          return quarters(start, end).map(display);
        })()
      : [];

  return (
    <Form action="customer" label={freeYear ? "Save customer & start free year" : "Save"}>
      <Input title="Name" name="name" />
      <PhoneInput />
      <Input title="Address" name="address" />
      <label className="note" style={{ cursor: "pointer" }}>
        <input
          type="checkbox"
          name="freeYear"
          checked={freeYear}
          onChange={(e) => setFreeYear(e.target.checked)}
        />{" "}
        <strong>Free 1-Year Service</strong> (4 free visits, once every 3 months)
      </label>
      {freeYear && (
        <fieldset className="card stack">
          <legend>Machine & start date</legend>
          <div className="grid2">
            <Input
              title="Machine / product (optional)"
              name="model"
              required={false}
              placeholder="e.g. Aqua 2090 RO"
            />
            <Input
              title="Serial number (optional)"
              name="serial"
              required={false}
              placeholder="Auto-generated if blank"
            />
          </div>
          <Input
            title="Purchase / installation date"
            name="date"
            type="date"
            max={defaultDate}
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />
          {previewDates.length === 4 && (
            <div className="note stack">
              <strong>Scheduled free service dates (7-day & same-day reminders)</strong>
              <p>
                {previewDates
                  .map((d, i) => `Visit ${i + 1}: ${d}`)
                  .join(" · ")}
              </p>
            </div>
          )}
        </fieldset>
      )}
    </Form>
  );
}
