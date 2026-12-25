"use client";
import { useState } from "react";
import { Form, PhoneInput, Input } from "@/components/forms";
import type { Result } from "@/lib/actions";
export function RenewLookupForm() {
  const [card, set] = useState<Result["card"]>();
  const [sent, done] = useState("");
  if (sent)
    return (
      <div className="stack">
        <strong role="status">{sent}</strong>
        <button
          type="button"
          className="btn outline-btn small w-fit"
          onClick={() => {
            done("");
            set(undefined);
          }}
        >
          Check another plan
        </button>
      </div>
    );
  return (
    <Form
      action={card?.eligible ? "renew" : "lookup"}
      label={card?.eligible ? "Request renewal" : "Check plan"}
      onDone={(r) => (r.card ? set(r.card) : done(r.message!))}
    >
      <div className="stack" onChange={() => set(undefined)}>
        <Input name="name" title="Full name" autoComplete="name" />
        <PhoneInput />
      </div>
      {card && (
        <div className="note stack">
          <strong>{card.status}</strong>
          <p>{card.dates}</p>
          <strong>{card.price}</strong>
        </div>
      )}
    </Form>
  );
}
