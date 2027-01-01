import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Role, Spec, readVariants, rupees } from "@/lib/common";
import Editor from "@/components/editor";
import { Form, Input } from "@/components/forms";
import { AdminProductsToolbar } from "@/components/admin-products-toolbar";
import { PackagePlus, FolderPlus } from "lucide-react";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; add?: string }>;
}) {
  const owner = (await guard()).role === Role.OWNER;
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const category = sp.category || "";
  const addOpen = sp.add === "1";
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  const products = await db.product.findMany({
    where: {
      deletedAt: null,
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Products</h1>
          <p className="page-sub">Catalog, photos &amp; prices</p>
        </div>
      </div>
      {owner && (
        <div className="stack">
          <details className="add-panel" open={addOpen}>
            <summary>
              <PackagePlus size={16} />
              Add product
            </summary>
            <Editor categories={categories} />
          </details>
          <details className="add-panel">
            <summary>
              <FolderPlus size={16} />
              Add category
            </summary>
            <Form action="category">
              <Input title="Category name" name="name" />
              <label>
                <input type="checkbox" name="quoteOnly" defaultChecked /> Quote
                only
              </label>
            </Form>
          </details>
          {products.some((p) => p.isDemo) && (
            <Form
              action="removeDemo"
              label="Archive all demo products"
              danger
              confirmText="Archive every demo product?"
            />
          )}
        </div>
      )}
      <AdminProductsToolbar
        initialQ={q}
        initialCategory={category}
        categories={categories.map((c) => c.name)}
      />
      <p className="muted-count">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>
      {!products.length && <p className="page-sub">No matching products.</p>}
      {products.map((p) => {
        const variants = readVariants(p.fields);
        const priceLabel = !p.price
          ? "Get quote"
          : variants.length > 1
            ? `From ${rupees(Math.min(...variants.map((v) => v.price)))} (${variants.length} options)`
            : rupees(p.price);
        return (
          <details key={p.id + p.updatedAt.toISOString()} className="card">
            <summary>
              <div className="summary-row">
                <div className="summary-main">
                  {p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt=""
                      className="prod-thumb"
                      decoding="async"
                    />
                  ) : (
                    <div className="prod-thumb" aria-hidden />
                  )}
                  <div>
                    <strong>{p.name}</strong>
                    <p className="page-sub">{p.category}</p>
                  </div>
                </div>
                <div className="row">
                  <span className={p.price ? "pill green" : "pill amber"}>
                    {priceLabel}
                  </span>
                  <span className="edit-chip">{owner ? "Edit" : "View"}</span>
                </div>
              </div>
            </summary>
            {owner ? (
              <div className="stack">
                <Editor p={p} categories={categories} />
                <Form
                  id={p.id}
                  action="removeProduct"
                  danger
                  label="Archive product"
                />
              </div>
            ) : (
              <>
                <p>{p.description}</p>
                {(p.fields as Spec[])
                  .filter((s) => !s.archived && s.options !== "variant")
                  .map((s) => (
                    <p key={s.id}>
                      {s.name} · {s.value} {s.unit}
                    </p>
                  ))}
              </>
            )}
          </details>
        );
      })}
    </div>
  );
}
