import { db } from "@/lib/db";
import { Mode, readVariants, rupees } from "@/lib/common";
import { Book } from "@/components/book";
const planNames: Record<string, string> = {
  basic: "Basic AMC Plan",
  standard: "Standard AMC Plan",
  full: "Full Care AMC Plan",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    product?: string;
    variant?: string;
    plan?: string;
    for?: string;
  }>;
}) {
  const q = await searchParams;
  const product = q.product
    ? await db.product.findUnique({
        where: { slug: q.product, deletedAt: null, mode: Mode.FIXED_PRICE },
      })
    : null;
  const planRow =
    !product && q.plan
      ? await db.plan.findUnique({ where: { id: q.plan } })
      : null;
  const matched =
    product && q.variant
      ? readVariants(product.fields).find((v) => v.label === q.variant)
      : null;
  const productLabel = product
    ? matched
      ? `${product.name} — ${matched.label} (${rupees(matched.price)})`
      : product.name
    : planRow
      ? `${planRow.name}${planRow.price != null ? " (" + rupees(planRow.price) + "/yr)" : " (Call for price)"}`
      : q.plan && planNames[q.plan]
        ? planNames[q.plan]
        : undefined;
  return (
    <div className="wrap section narrow stack wide">
      <h1>
        {productLabel
          ? "Enquire / Book"
          : q.type === "visit"
            ? "Book paid site visit"
            : "Book service"}
      </h1>
      <Book
        key={[q.type, q.product, q.variant, q.plan, q.for].join("|")}
        settings={await db.settings.findUniqueOrThrow({ where: { id: 1 } })}
        product={productLabel}
        industrial={q.for === "industrial"}
        visit={q.type === "visit"}
        consult={q.type === "consult" || !!q.plan}
      />
    </div>
  );
}
