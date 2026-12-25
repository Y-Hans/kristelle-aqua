import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Role, Spec, readVariants, rupees } from "@/lib/common";
import Editor from "@/components/editor";
import { Form, Input } from "@/components/forms";
import { AdminProductsToolbar } from "@/components/admin-products-toolbar";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const owner = (await guard()).role === Role.OWNER;
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const category = sp.category || "";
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
      <h1>Products</h1>
      {owner && (
        <div className="stack">
          <details className="card">
            <summary>Add product</summary>
            <Editor categories={categories} />
          </details>
          <details className="card">
            <summary>Add category</summary>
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
        Showing {products.length} {products.length === 1 ? "product" : "products"}
      </p>
      {!products.length && <p>No matching products.</p>}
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
              {p.name} · {p.category} · {priceLabel}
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
