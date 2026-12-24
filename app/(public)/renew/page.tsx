"use client";
import { Form, PhoneInput, Input } from "@/components/forms";
import { Call } from "@/components/contact";
import { useState } from "react";
import type { Result } from "@/lib/actions";
export default function Renew() {
  const [card, set] = useState<Result["card"]>(),
    [sent, done] = useState("");
  return (
    <div className="wrap section narrow stack wide">
      <h1>Renew your plan</h1>
      {sent ? (
        <h2 role="status">{sent}</h2>
      ) : (
        <Form
          action={card?.eligible ? "renew" : "lookup"}
          label={card?.eligible ? "Request renewal" : "Check plan"}
          onDone={(r) => (r.card ? set(r.card) : done(r.message!))}
        >
          <div className="stack" onChange={() => set(undefined)}>
            <PhoneInput />
            <Input name="serial" title="Machine serial number" />
          </div>
          {card && (
            <div className="note stack">
              <strong>{card.status}</strong>
              <p>{card.dates}</p>
              <strong>{card.price}</strong>
            </div>
          )}
        </Form>
      )}
      <Call />
    </div>
  );
}
