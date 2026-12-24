import { db } from "@/lib/db";
import { Mode, rupees } from "@/lib/common";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductFilters, selectedCategory } from "@/components/product-filters";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const category = selectedCategory((await searchParams).category);
  const products = await db.product.findMany({
    where: { deletedAt: null, category },
    orderBy: { name: "asc" },
  });
  return (
    <div className="wrap section stack wide">
      <h1>Products & services</h1>
      <p>
        Water purifier sales, service and AMC, hard water solutions, rain water
        storage, kitchen chimneys and geysers.
      </p>
      <ProductFilters category={category} />
      {!products.length && (
        <p className="note">
          No listings here yet.{" "}
          <Link href="/book?type=consult">Request a free consultant call</Link>
        </p>
      )}
      <div className="grid3">
        {products.map((p) => {
          const fixed = p.mode === Mode.FIXED_PRICE,
            url = "/products/" + p.slug;
          return (
            <article className="card stack product" key={p.id}>
              <Link href={url}>
                <img
                  src={p.images[0] || "/kristelle-aqua-logo.svg"}
                  alt={p.name}
                />
                <p>{p.category}</p>
                <h2>{p.name}</h2>
              </Link>
              <div className="between mt-auto">
                {fixed && <strong>{rupees(p.price)}</strong>}
                <Button asChild>
                  <Link
                    href={fixed ? "/book?product=" + p.slug : url + "?quote=1"}
                  >
                    {fixed ? "Book" : "Get quote"}
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
