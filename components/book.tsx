"use client";
import { useState } from "react";
import {
  ShieldCheck,
  Wrench,
  MapPin,
  Headphones,
  CheckCircle,
} from "lucide-react";
import { Type, label, slots, rupees, phone } from "@/lib/common";
import { today, iso, display, day } from "@/lib/dates";
import { Call } from "./contact";
import { Form, Input, Select } from "./forms";
import { Button } from "./ui/button";
import type { Settings } from "@prisma/client";
export function Book({
  settings,
  admin = false,
  consult,
  visit,
  industrial,
  product,
}: {
  settings: Settings;
  admin?: boolean;
  consult?: boolean;
  visit?: boolean;
  industrial?: boolean;
  product?: string;
}) {
  const [type, choose] = useState<Type>(
    visit
      ? Type.PAID_VISIT
      : consult || product
        ? Type.CONSULTANT_CALL
        : Type.PLAN_SERVICE,
  );
  const isDirectProduct = Boolean(product && !admin);
  const [step, go] = useState(isDirectProduct ? 1 : 0),
    [values, save] = useState<Record<string, string>>({}),
    [sent, done] = useState("");
  const notes = {
    [Type.PLAN_SERVICE]: settings.planNote,
    [Type.SINGLE_REPAIR]: settings.single,
    [Type.PAID_VISIT]:
      "Paid Site Visit Only Cost - " +
      rupees(settings.visitFee) +
      ". If you choose not to go ahead with a service or repair after inspection, only the visit charge applies.",
    [Type.CONSULTANT_CALL]: "Free phone guidance.",
  };
  if (sent)
    return (
      <div className="card stack" role="status">
        <CheckCircle />
        <h2>{sent}</h2>
        {admin ? (
          <Button
            onClick={() => {
              done("");
              go(0);
            }}
          >
            New request
          </Button>
        ) : (
          <Call />
        )}
      </div>
    );
  return (
    <div className="stack wide">
      {product && (
        <div className="note">
          <strong>{product}</strong>
        </div>
      )}
      {admin && (
        <ol className="steps">
          {["Type", "Details", "Review"].map((l, i) => (
            <li key={l} aria-current={step === i ? "step" : undefined}>
              {i + 1}. {l}
            </li>
          ))}
        </ol>
      )}
      {step === 0 ? (
        <>
          <div className="grid2">
            {Object.values(Type).map((t, i) => {
              const Icon = [ShieldCheck, Wrench, MapPin, Headphones][i];
              return (
                <button
                  key={t}
                  className="card stack tile"
                  aria-pressed={t === type}
                  onClick={() => choose(t)}
                >
                  <Icon />
                  <strong>{label(t)}</strong>
                  <span>{notes[t]}</span>
                </button>
              );
            })}
          </div>
          <Button onClick={() => go(1)}>Continue</Button>
        </>
      ) : step === 1 ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(
              new FormData(e.currentTarget),
            ) as Record<string, string>;
            if (!/^\d{10}$/.test(phone(data.phone))) {
              const el = e.currentTarget.elements.namedItem(
                "phone",
              ) as HTMLInputElement;
              el.setCustomValidity("Enter a 10-digit number.");
              el.reportValidity();
              el.oninput = () => el.setCustomValidity("");
              return;
            }
            if (!data.model) {
              data.model =
                product || (industrial ? "Industrial RO" : "RO Water Purifier");
            }
            save(data);
            go(2);
          }}
        >
          <Input title="Full name" name="name" defaultValue={values.name} />
          <Input
            title="Phone"
            name="phone"
            type="tel"
            defaultValue={values.phone}
          />
          <Input title="Address" name="address" defaultValue={values.address} />
          {admin && (
            <>
              <Input
                title="Machine model (optional)"
                name="model"
                required={false}
                defaultValue={
                  values.model ??
                  product ??
                  (industrial ? "Industrial RO" : "")
                }
                placeholder="e.g. Aqua 2090 RO"
              />
              <Input
                title="Serial number (optional)"
                name="serial"
                required={false}
                defaultValue={values.serial}
              />
            </>
          )}
          <div className="grid2">
            <Input
              title="Preferred date"
              name="date"
              type="date"
              min={iso(today())}
              defaultValue={values.date || iso(today())}
            />
            <Select
              title="Preferred slot (IST)"
              name="slot"
              options={slots.map((s) => [s, s])}
              value={values.slot}
            />
          </div>
          {admin && (
            <Input
              title="Staff notes"
              name="notes"
              defaultValue={values.notes}
              required={false}
            />
          )}
          <Button>Review request</Button>
          {!isDirectProduct && (
            <Button type="button" variant="ghost" onClick={() => go(0)}>
              Back
            </Button>
          )}
        </form>
      ) : (
        <Form
          action="booking"
          admin={admin}
          label="Submit request"
          onDone={(r) => done(r.message!)}
        >
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="product" value={product || ""} />
          <h2>{label(type)}</h2>
          <p>{notes[type]}</p>
          {Object.entries(values).map(([k, v]) => (
            <div className="between" key={k}>
              <input type="hidden" name={k} value={v} />
              {v && (admin || (k !== "model" && k !== "serial")) && (
                <>
                  <span className="capitalize">{k}</span>
                  <strong>{k === "date" ? display(day(v)) : v}</strong>
                </>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => go(1)}>
            Edit details
          </Button>
        </Form>
      )}
      {!admin && (
        <p>
          Need to change a request? <Call />
        </p>
      )}
    </div>
  );
}
