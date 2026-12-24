import { z } from "zod";
import { Type, phone, slots, Field } from "./common";
import { iso, day } from "./dates";
export const str = z.string().trim().min(1, "Required").max(200);
export const optional = z.string().trim().max(300).default("");
export const tel = z
  .string()
  .transform(phone)
  .pipe(z.string().regex(/^\d{10}$/, "Enter a 10-digit phone number."));
export const serial = str.toUpperCase();
export const date = z.iso
  .date()
  .refine((s) => iso(day(s)) === s)
  .transform(day);
export const amount = z.coerce.number().int().min(0).max(99999999);
export const slot = z.object({
  slot: z.enum(slots as [string, ...string[]]),
  date,
});
export const person = z.object({ name: str, phone: tel, address: str });
export const booking = person.extend({
  type: z.enum(Type),
  serial: optional.transform((s) => s.toUpperCase()),
  model: str,
  product: optional,
  ...slot.shape,
});
export const quote = z.object({
  productId: str,
  name: str,
  phone: tel,
  address: optional,
  email: z.union([z.email().max(200), z.literal("")]),
  quantity: z.union([
    z.literal("").transform(() => null),
    amount.refine((n) => n > 0),
  ]),
  requirements: z.string().trim().min(1).max(1000),
  time: optional,
});
export const spec = z
  .object({
    id: str,
    name: str,
    type: z.enum(Field),
    unit: optional,
    visible: z.boolean(),
    options: optional,
    value: optional,
  })
  .superRefine((s, c) => {
    if (
      (s.type === Field.NUMBER &&
        s.value &&
        !Number.isFinite(Number(s.value))) ||
      (s.type === Field.YES_NO &&
        s.value &&
        !["Yes", "No"].includes(s.value)) ||
      (s.type === Field.DROPDOWN &&
        (!s.options ||
          (s.value &&
            !s.options
              .split(",")
              .map((v) => v.trim())
              .includes(s.value))))
    )
      c.addIssue({
        code: "custom",
        message: "Check options and value for " + s.name,
      });
  });
