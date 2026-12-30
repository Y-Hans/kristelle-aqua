import { db } from "@/lib/db";
import { Mode, business, rupees, waHref } from "@/lib/common";
import { toCompareProduct } from "@/lib/compare";
import { CompareAI, CompareSelectors } from "@/components/compare-ai";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const sp = await searchParams;
  const all = await db.product.findMany({
    where: { deletedAt: null },
    orderBy: [{ category: "asc" }, { price: "asc" }, { name: "asc" }],
  });
  const requested = (sp.ids || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  const unique = [...new Set(requested)];
  const selected = unique
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map(toCompareProduct);

  const specNames = [
    ...new Set(selected.flatMap((p) => p.specs.map((s) => s.name))),
  ];

  return (
    <div className="wrap section stack wide">
      <div className="between">
        <div>
          <h1>Compare products</h1>
          <p>
            Pick up to 3 water purifiers, coolers, or RO plants to compare
            side-by-side and get an AI recommendation.
          </p>
        </div>
        <Link href="/products">← Back to products</Link>
      </div>

      <div className="card">
        <CompareSelectors
          selected={selected.map((s) => s.slug)}
          options={all.map((p) => ({
            slug: p.slug,
            name: p.name,
            category: p.category,
          }))}
        />
      </div>

      {selected.length < 2 ? (
        <div className="note stack">
          <strong>Select at least 2 products above to compare.</strong>
          <p>
            Or browse <Link href="/products">all 49 products</Link> and tap{" "}
            <strong>Compare</strong> on any cards you like.
          </p>
        </div>
      ) : (
        <>
          <CompareAI slugs={selected.map((p) => p.slug)} />

          <div className="compare-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {selected.map((p) => (
                    <th key={p.slug}>
                      <Link href={"/products/" + p.slug} className="compare-head">
                        <img
                          src={p.images[0] || "/kristelle-aqua-logo.svg"}
                          alt={p.name}
                        />
                        <span>{p.name}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Category</strong>
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug}>{p.category}</td>
                  ))}
                </tr>
                <tr>
                  <td>
                    <strong>Price</strong>
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug}>
                      {p.mode === Mode.FIXED_PRICE ? (
                        p.variants.length > 1 ? (
                          <div className="stack" style={{ gap: 4 }}>
                            {p.variants.map((v) => (
                              <span key={v.label}>
                                {v.label}: <strong>{rupees(v.price)}</strong>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <strong>{rupees(p.price)}</strong>
                        )
                      ) : (
                        <span className="muted-count">Call for quote</span>
                      )}
                    </td>
                  ))}
                </tr>
                {specNames.map((name) => (
                  <tr key={name}>
                    <td>
                      <strong>{name}</strong>
                    </td>
                    {selected.map((p) => {
                      const s = p.specs.find((x) => x.name === name);
                      return (
                        <td key={p.slug}>
                          {s ? `${s.value} ${s.unit}`.trim() : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Summary</strong>
                  </td>
                  {selected.map((p) => (
                    <td key={p.slug}>{p.description}</td>
                  ))}
                </tr>
                <tr>
                  <td>
                    <strong>Action</strong>
                  </td>
                  {selected.map((p) => {
                    const fixed = p.mode === Mode.FIXED_PRICE;
                    const waText = `Hello Kristelle Aqua, I compared and want details for ${p.name}${p.minPrice ? " (from " + rupees(p.minPrice) + ")" : ""}.`;
                    return (
                      <td key={p.slug}>
                        <div className="stack" style={{ gap: 8 }}>
                          <Button asChild size="sm">
                            <Link
                              href={
                                fixed
                                  ? p.variants.length > 1
                                    ? "/products/" + p.slug
                                    : "/book?product=" + p.slug
                                  : "/products/" + p.slug + "?quote=1"
                              }
                            >
                              {fixed
                                ? p.variants.length > 1
                                  ? "Choose option"
                                  : "Enquire / Book"
                                : "Get quote"}
                            </Link>
                          </Button>
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="wa-btn"
                          >
                            <a
                              href={waHref(business.raja, waText)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageCircle size={15} />
                              WhatsApp
                            </a>
                          </Button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
