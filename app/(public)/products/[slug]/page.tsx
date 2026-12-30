import { db } from "@/lib/db";
import { Spec, Mode, readVariants, rupees, business, waHref } from "@/lib/common";
import { Gallery, QuotePanel, VariantBooking } from "@/components/quote";
import { CompareBar, CompareToggle } from "@/components/compare-picker";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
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
  const variants = readVariants(p.fields);
  const singleWaMsg = `Hello Kristelle Aqua, I'm interested in ${p.name}${p.price ? " (" + rupees(p.price) + ")" : ""}. Please share details.`;
  return (
    <div className="wrap section stack wide">
      <Link href={"/products?category=" + encodeURIComponent(p.category)}>
        ← Back to {p.category}
      </Link>
      <div className="grid2">
        <Gallery name={p.name} images={p.images} />
        <div className="stack">
          <div className="between">
            <p>{p.category}</p>
            <CompareToggle slug={p.slug} name={p.name} />
          </div>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          {(p.fields as Spec[])
            .filter(
              (f) =>
                f.visible &&
                !f.archived &&
                f.options !== "variant" &&
                f.value.trim(),
            )
            .map((f) => (
              <div className="between border-b pb-2" key={f.id}>
                {f.name}
                <strong>
                  {f.value} {f.unit}
                </strong>
              </div>
            ))}
          {p.mode === Mode.FIXED_PRICE ? (
            variants.length > 0 ? (
              <VariantBooking slug={p.slug} name={p.name} variants={variants} />
            ) : (
              <>
                <strong className="price">{rupees(p.price)}</strong>
                <div className="row">
                  <Button asChild>
                    <Link href={"/book?product=" + p.slug}>
                      Enquire / Book
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="wa-btn">
                    <a
                      href={waHref(business.raja, singleWaMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={18} />
                      Ask on WhatsApp
                    </a>
                  </Button>
                </div>
              </>
            )
          ) : (
            <div className="stack">
              <QuotePanel
                id={p.id}
                name={p.name}
                open={!!(await searchParams).quote}
              />
              <Button asChild variant="outline" className="wa-btn w-fit">
                <a
                  href={waHref(business.raja, singleWaMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} />
                  Ask on WhatsApp
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>
      <CompareBar />
    </div>
  );
}
