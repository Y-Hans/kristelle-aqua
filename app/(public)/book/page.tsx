import { db } from "@/lib/db";
import { Mode } from "@/lib/common";
import { Book } from "@/components/book";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; product?: string; for?: string }>;
}) {
  const q = await searchParams;
  const product = q.product
    ? await db.product.findUnique({
        where: { slug: q.product, deletedAt: null, mode: Mode.FIXED_PRICE },
      })
    : null;
  return (
    <div className="wrap section narrow stack wide">
      <h1>Book service</h1>
      <Book
        settings={await db.settings.findUniqueOrThrow({ where: { id: 1 } })}
        product={product?.name}
        industrial={q.for === "industrial"}
        consult={q.type === "consult"}
      />
    </div>
  );
}
