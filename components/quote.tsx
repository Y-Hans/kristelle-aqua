"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Form, Input, PhoneInput } from "./forms";
import { Contact } from "./contact";
export function Gallery({ name, images }: { name: string; images: string[] }) {
  const [i, set] = useState(0);
  return (
    <div className="stack gallery">
      <img alt={name} src={images[i] || "/kristelle-aqua-logo.svg"} />
      {images.length > 1 && (
        <div className="row">
          {images.map((src, j) => (
            <button key={j} onClick={() => set(j)} aria-pressed={i === j}>
              <img alt={name + " view " + (j + 1)} width="80" src={src} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function QuotePanel({
  id,
  name,
  open,
}: {
  id: string;
  name: string;
  open: boolean;
}) {
  const [active, set] = useState(open),
    [sent, done] = useState("");
  return !active ? (
    <Button onClick={() => set(true)}>Get quote</Button>
  ) : sent ? (
    <>
      <h2 role="status">{sent}</h2>
      <Contact />
    </>
  ) : (
    <>
      <Contact />
      <Form
        action="quote"
        label="Request quote"
        onDone={(r) => done(r.message!)}
      >
        <input type="hidden" name="productId" value={id} />
        <Input title="Product" name="product" readOnly value={name} />
        <Input title="Full name" name="name" />
        <PhoneInput />
        <Input
          title="Email (optional)"
          name="email"
          type="email"
          required={false}
        />
        <Input
          title="City or address (optional)"
          name="address"
          required={false}
        />
        <Input
          title="Quantity (optional)"
          type="number"
          min="1"
          name="quantity"
          required={false}
        />
        <label>
          Requirements
          <textarea required maxLength={1000} name="requirements" />
        </label>
        <Input
          title="Preferred contact time (optional)"
          name="time"
          required={false}
        />
      </Form>
    </>
  );
}
