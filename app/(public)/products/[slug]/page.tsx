import { db } from "@/lib/db";
import { Spec, Mode, rupees } from "@/lib/common";
import { Gallery, QuotePanel } from "@/components/quote";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ quote?: string }>;
}) {
  const p = await db.product.findUnique({
    where: { slug: (await params).slug, deletedAt: null },
  });
  if (!p) notFound();
  return (
    <div className="wrap section stack wide">
      <Link href="/products">← All products</Link>
      <div className="grid2">
        <Gallery name={p.name} images={p.images} />
        <div className="stack">
          <p>{p.category}</p>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          {(p.fields as Spec[])
            .filter((f) => f.visible && !f.archived && f.value.trim())
            .map((f) => (
              <div className="between border-b pb-2" key={f.id}>
                {f.name}
                <strong>
                  {f.value} {f.unit}
                </strong>
              </div>
            ))}
          {p.mode === Mode.FIXED_PRICE ? (
            <>
              <strong className="price">{rupees(p.price)}</strong>
              <Button asChild>
                <Link href={"/book?product=" + p.slug}>Book</Link>
              </Button>
            </>
          ) : (
            <QuotePanel
              id={p.id}
              name={p.name}
              open={!!(await searchParams).quote}
            />
          )}
        </div>
      </div>
    </div>
  );
}
