"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminProductsToolbar({
  initialQ,
  initialCategory,
  categories,
}: {
  initialQ: string;
  initialCategory: string;
  categories: string[];
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    setQ(initialQ);
    setCategory(initialCategory);
  }, [initialQ, initialCategory]);

  const go = (nq = q, nc = category) => {
    const params = new URLSearchParams();
    if (nq.trim()) params.set("q", nq.trim());
    if (nc) params.set("category", nc);
    const qs = params.toString();
    router.push("/admin/products" + (qs ? "?" + qs : ""), { scroll: false });
  };

  return (
    <form
      className="toolbar"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <input
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search product name…"
        aria-label="Search products"
      />
      <select
        name="category"
        value={category}
        aria-label="Category"
        onChange={(e) => {
          setCategory(e.target.value);
          go(q, e.target.value);
        }}
      >
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <button type="submit" className="btn primary small">
        Filter
      </button>
      {(q || category) && (
        <button
          type="button"
          className="btn outline-btn small"
          onClick={() => {
            setQ("");
            setCategory("");
            go("", "");
          }}
        >
          Clear
        </button>
      )}
    </form>
  );
}
