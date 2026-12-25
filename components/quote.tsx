"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Form, Input, PhoneInput } from "./forms";
import { Contact } from "./contact";
import { business, rupees, waHref, type Variant } from "@/lib/common";
export function VariantBooking({
  slug,
  name,
  variants,
}: {
  slug: string;
  name: string;
  variants: Variant[];
}) {
  const [selected, setSelected] = useState(0);
  const current = variants[selected] ?? variants[0];
  const waMsg = `Hello Kristelle Aqua, I'm interested in ${name} — ${current.label} (${rupees(current.price)}). Please share details.`;
  return (
    <div className="stack">
      <div className="variant-group" role="group" aria-label="Select option">
        {variants.map((v, i) => (
          <button
            key={v.label}
            type="button"
            className="variant-btn"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
          >
            <span className="row" style={{ gap: 6 }}>
              {i === selected && <Check size={14} />}
              {v.label}
            </span>
            <strong>{rupees(v.price)}</strong>
          </button>
        ))}
      </div>
      <strong className="price">{rupees(current.price)}</strong>
      <div className="row">
        <Button asChild>
          <Link
            href={
              "/book?product=" +
              encodeURIComponent(slug) +
              "&variant=" +
              encodeURIComponent(current.label)
            }
          >
            Enquire / Book {current.label}
          </Link>
        </Button>
        <Button asChild variant="outline" className="wa-btn">
          <a
            href={waHref(business.raja, waMsg)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} />
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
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
