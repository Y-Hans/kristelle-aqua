import {
  BookingType,
  Pricing,
  QuoteStatus,
  BookingStatus,
  RenewalStatus,
  Role,
  Payment,
  Quota,
} from "@prisma/client";
export {
  BookingType as Type,
  Pricing as Mode,
  QuoteStatus as Q,
  BookingStatus as B,
  RenewalStatus as R,
  Role,
  Payment,
  Quota,
};
// Custom fields live in JSON, so Prisma omits their unused enum in browser builds.
export const Field = {
  TEXT: "TEXT",
  NUMBER: "NUMBER",
  YES_NO: "YES_NO",
  DROPDOWN: "DROPDOWN",
} as const;
export type Field = keyof typeof Field;
type FieldType = Field;
export const business = {
  name: "Kristelle Aqua RO Water Systems",
  address:
    "Shop No. 3, Sudama Avenue, Opp. Prem Prakash Ashram, Nr. Kailash Shivalay, Nana Chiloda, Ahmedabad.",
  raja: "7048885515",
  rishabh: "7600799379",
};
export const free = "first-year";
export const capacities = ["20–30", "50–60", "80–100"];
export const slots = [
  "9 am – 12 pm",
  "12 pm – 3 pm",
  "3 pm – 6 pm",
  "6 pm – 8 pm",
];
export const rupees = (value: number | null) =>
  value == null ? "Call for price" : "₹" + value.toLocaleString("en-IN");
export const label = (s: string) =>
  s === Payment.DIRECT_UPI
    ? "Direct UPI"
    : s.charAt(0) + s.slice(1).toLowerCase().replaceAll("_", " ");
export const phone = (s: string) =>
  s.replace(/[\s-]/g, "").replace(/^\+91/, "");
export const waHref = (num: string, text = "") =>
  "https://wa.me/91" +
  phone(num) +
  (text ? "?text=" + encodeURIComponent(text) : "");
export const cleanWarranty = (s?: string | null) =>
  !s || s.includes("{{INNER_WARRANTY_COPY}}") ? "" : s;
export type Spec = {
  id: string;
  name: string;
  type: FieldType;
  unit: string;
  options: string;
  value: string;
  visible: boolean;
  archived?: boolean;
};
export type Variant = { label: string; price: number };
export const readVariants = (fields: unknown): Variant[] =>
  Array.isArray(fields)
    ? (fields as Spec[])
        .filter((f) => !f.archived && f.options === "variant" && Number(f.value) > 0)
        .map((f) => ({ label: f.name, price: Math.round(Number(f.value)) }))
    : [];
export const messages = {
  received:
    "Request received. Nothing is booked until our team confirms. No online payment is needed.",
  quoted: "Thank you. Raja will contact you with a quote.",
  renewed: "Pending. Pay offline and our team will confirm.",
  missing: "We couldn't find a matching machine. Please call us.",
};
