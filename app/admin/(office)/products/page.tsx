import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Role, Spec, rupees } from "@/lib/common";
import Editor from "@/components/editor";
import { Form, Input } from "@/components/forms";
export default async function Products() {
  const owner = (await guard()).role === Role.OWNER;
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  const products = await db.product.findMany({
    where: { deletedAt: null },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack wide">
      <h1>Products</h1>
      {owner && (
        <>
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
        </>
      )}
      {!products.length && <p>No products yet.</p>}
      {products.map((p) => (
        <details key={p.id + p.updatedAt.toISOString()} className="card">
          <summary>
            {p.name} · {p.category} · {p.price ? rupees(p.price) : "Get quote"}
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
                .filter((s) => !s.archived)
                .map((s) => (
                  <p key={s.id}>
                    {s.name} · {s.value} {s.unit}
                  </p>
                ))}
            </>
          )}
        </details>
      ))}
    </div>
  );
}
