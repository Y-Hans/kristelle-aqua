import { db } from "@/lib/db";
import { Mode, readVariants, rupees } from "@/lib/common";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductFilters, selectedCategory } from "@/components/product-filters";
import { ProductsToolbar } from "@/components/products-toolbar";
import { CompareBar, CompareToggle } from "@/components/compare-picker";

export const dynamic = "force-dynamic";

const order = [
  "Domestic RO",
  "Industrial RO",
  "RO Spare Parts",
  "Water Cooler",
  "Geyser",
  "Water Softener",
  "Kitchen Chimney",
  "Rain Water Storage",
  "Other",
];

const parsePrice = (raw?: string) => {
  if (!raw?.trim()) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
};

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
    pricing?: string;
    min?: string;
    max?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const sort = sp.sort || "";
  const pricing = sp.pricing || "";
  const minVal = parsePrice(sp.min);
  const maxVal = parsePrice(sp.max);
  const min = minVal !== undefined ? String(minVal) : "";
  const max = maxVal !== undefined ? String(maxVal) : "";

  const grouped = await db.product.groupBy({
    by: ["category"],
    where: { deletedAt: null },
  });
  const present = grouped
    .map((g) => g.category)
    .sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  const available = present.length
    ? present
    : ["Domestic RO", "Industrial RO"];
  const category = selectedCategory(sp.category, available);

  const rawProducts = await db.product.findMany({
    where: {
      deletedAt: null,
      ...(category === "All" ? {} : { category }),
      ...(pricing === "quote"
        ? { mode: Mode.CALL_FOR_QUOTE }
        : pricing === "fixed" || minVal !== undefined || maxVal !== undefined
          ? { mode: Mode.FIXED_PRICE }
          : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { category: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy:
      sort === "price-asc"
        ? [{ price: { sort: "asc", nulls: "last" } }, { name: "asc" }]
        : sort === "price-desc"
          ? [{ price: { sort: "desc", nulls: "last" } }, { name: "asc" }]
          : sort === "name"
            ? [{ name: "asc" }]
            : [{ mode: "asc" }, { price: "asc" }, { name: "asc" }],
  });

  // Match either base price or any variant price against entered Min/Max range.
  const products =
    minVal === undefined && maxVal === undefined
      ? rawProducts
      : rawProducts.filter((p) => {
          const vs = readVariants(p.fields).map((v) => v.price);
          const prices = vs.length ? vs : p.price != null ? [p.price] : [];
          return prices.some(
            (pr) =>
              (minVal === undefined || pr >= minVal) &&
              (maxVal === undefined || pr <= maxVal),
          );
        });

  if (sort === "price-desc") {
    products.sort((a, b) => {
      const av = readVariants(a.fields).map((v) => v.price);
      const bv = readVariants(b.fields).map((v) => v.price);
      const ap = av.length ? Math.max(...av) : (a.price ?? -1);
      const bp = bv.length ? Math.max(...bv) : (b.price ?? -1);
      return bp - ap;
    });
  } else if (sort === "price-asc") {
    products.sort((a, b) => {
      const av = readVariants(a.fields).map((v) => v.price);
      const bv = readVariants(b.fields).map((v) => v.price);
      const ap = av.length ? Math.min(...av) : (a.price ?? Infinity);
      const bp = bv.length ? Math.min(...bv) : (b.price ?? Infinity);
      return ap - bp;
    });
  }

  return (
    <div className="wrap section stack wide">
      <h1>Products & services</h1>
      <p>
        Water purifier sales, service and AMC, commercial RO plants, water
        coolers, geysers and storage tanks.
      </p>
      <ProductsToolbar
        category={category}
        initialQ={q}
        initialPricing={pricing}
        initialSort={sort}
        initialMin={min}
        initialMax={max}
      />
      <div className="between">
        <ProductFilters
          category={category}
          available={available}
          q={q}
          sort={sort}
          pricing={pricing}
          min={min}
          max={max}
        />
        <span className="row">
          <Link href="/compare" className="btn outline-btn small">
            Compare products
          </Link>
          <span className="muted-count">
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </span>
      </div>
      {!products.length && (
        <p className="note">
          No matching products.{" "}
          <Link href="/products">Reset filters</Link> or{" "}
          <Link href="/book?type=consult">request a free consultant call</Link>.
        </p>
      )}
      <div className="grid3">
        {products.map((p) => {
          const fixed = p.mode === Mode.FIXED_PRICE;
          const variants = readVariants(p.fields);
          const url = "/products/" + p.slug;
          const minPrice = variants.length
            ? Math.min(...variants.map((v) => v.price))
            : p.price;
          return (
            <article className="card stack product" key={p.id}>
              <Link href={url}>
                <img
                  src={p.images[0] || "/kristelle-aqua-logo.svg"}
                  alt={p.name}
                  decoding="async"
                />
                <p>{p.category}</p>
                <h2>{p.name}</h2>
              </Link>
              <CompareToggle slug={p.slug} name={p.name} />
              <div className="between mt-auto">
                {fixed ? (
                  <div className="price-cell">
                    <strong>
                      {variants.length > 1
                        ? "From " + rupees(minPrice)
                        : rupees(minPrice)}
                    </strong>
                    {variants.length > 1 && (
                      <span className="pill">
                        {variants.length} options
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="muted-count">Price on call</span>
                )}
                <Button asChild>
                  <Link
                    href={
                      fixed
                        ? variants.length > 1
                          ? url
                          : "/book?product=" + p.slug
                        : url + "?quote=1"
                    }
                  >
                    {fixed
                      ? variants.length > 1
                        ? "View options"
                        : "Enquire"
                      : "Get quote"}
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <CompareBar />
    </div>
  );
}
