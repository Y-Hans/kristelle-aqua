"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function ProductsToolbar({
  category,
  initialQ,
  initialPricing,
  initialSort,
  initialMin,
  initialMax,
}: {
  category: string;
  initialQ: string;
  initialPricing: string;
  initialSort: string;
  initialMin: string;
  initialMax: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [pricing, setPricing] = useState(initialPricing);
  const [sort, setSort] = useState(initialSort);
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);

  useEffect(() => {
    setQ(initialQ);
    setPricing(initialPricing);
    setSort(initialSort);
    setMin(initialMin);
    setMax(initialMax);
  }, [initialQ, initialPricing, initialSort, initialMin, initialMax]);

  const navigate = (next: {
    q?: string;
    pricing?: string;
    sort?: string;
    min?: string;
    max?: string;
    category?: string;
  }) => {
    const params = new URLSearchParams();
    const cat = next.category ?? category;
    if (cat && cat !== "All") params.set("category", cat);
    const nq = (next.q ?? q).trim();
    const np = next.pricing ?? pricing;
    const ns = next.sort ?? sort;
    const nmin = (next.min ?? min).trim();
    const nmax = (next.max ?? max).trim();
    if (nq) params.set("q", nq);
    if (np) params.set("pricing", np);
    if (ns) params.set("sort", ns);
    if (nmin) params.set("min", nmin);
    if (nmax) params.set("max", nmax);
    const qs = params.toString();
    router.push("/products" + (qs ? "?" + qs : ""), { scroll: false });
  };

  const hasFilters = !!(q || pricing || sort || min || max);

  return (
    <form
      className="toolbar-wrap stack"
      onSubmit={(e) => {
        e.preventDefault();
        navigate({});
      }}
    >
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={18} aria-hidden />
          <input
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search model, capacity, type…"
            aria-label="Search products"
          />
        </div>
        <select
          name="pricing"
          value={pricing}
          aria-label="Pricing filter"
          onChange={(e) => {
            setPricing(e.target.value);
            navigate({ pricing: e.target.value });
          }}
        >
          <option value="">All pricing</option>
          <option value="fixed">With fixed price</option>
          <option value="quote">Get quote only</option>
        </select>
        <select
          name="sort"
          value={sort}
          aria-label="Sort products"
          onChange={(e) => {
            setSort(e.target.value);
            navigate({ sort: e.target.value });
          }}
        >
          <option value="">Sort: Recommended</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>
      <div className="toolbar price-range-row">
        <div className="price-inputs">
          <input
            name="min"
            type="number"
            min={0}
            inputMode="numeric"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="Min ₹"
            aria-label="Minimum price in rupees"
          />
          <span className="muted-count">to</span>
          <input
            name="max"
            type="number"
            min={0}
            inputMode="numeric"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder="Max ₹"
            aria-label="Maximum price in rupees"
          />
        </div>
        <button type="submit" className="btn primary small">
          Apply
        </button>
        {hasFilters && (
          <button
            type="button"
            className="btn outline-btn small"
            onClick={() => {
              setQ("");
              setPricing("");
              setSort("");
              setMin("");
              setMax("");
              navigate({
                q: "",
                pricing: "",
                sort: "",
                min: "",
                max: "",
                category: "All",
              });
            }}
          >
            Clear all
          </button>
        )}
      </div>
    </form>
  );
}
