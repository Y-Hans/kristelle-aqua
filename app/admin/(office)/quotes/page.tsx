import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Role, Q, Mode, label } from "@/lib/common";
import { Badge, options } from "@/components/admin";
import { Form, Select } from "@/components/forms";
import Link from "next/link";
import { QuotePanel } from "@/components/quote";
export default async function Quotes({
  searchParams,
}: {
  searchParams: Promise<{ status?: Q }>;
}) {
  const owner = (await guard()).role === Role.OWNER;
  const s = (await searchParams).status;
  const list = await db.quote.findMany({
    where: {
      deletedAt: null,
      status: s && Object.values(Q).includes(s) ? s : undefined,
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
  const products = await db.product.findMany({
    where: { deletedAt: null, mode: Mode.CALL_FOR_QUOTE },
  });
  return (
    <div className="stack wide">
      <h1>Received quotes</h1>
      <details className="card">
        <summary>Create request for a caller</summary>
        {!products.length && <p>No quote products.</p>}
        {products.map((p) => (
          <details key={p.id}>
            <summary>{p.name}</summary>
            <QuotePanel id={p.id} name={p.name} open />
          </details>
        ))}
      </details>
      <div className="row">
        <Link href="/admin/quotes">All</Link>
        {Object.values(Q).map((q) => (
          <Link key={q} href={"?status=" + q} className={s === q ? "pill" : ""}>
            {label(q)}
          </Link>
        ))}
      </div>
      {!list.length && <p>No requests found.</p>}
      {list.map((q) => (
        <details key={q.id} id={q.id} className="card">
          <summary>
            {q.name} · {q.productName} <Badge status={q.status} />
          </summary>
          <div className="stack">
            <p>
              {q.phone} · {q.email} {q.address}
            </p>
            <p>
              Quantity · {q.quantity || "Unspecified"} · Preferred contact time
              · {q.time || "Any"}
            </p>
            <p>{q.requirements}</p>
            <Form action="updateQuote" id={q.id}>
              <Select
                title="Status"
                name="status"
                value={q.status}
                options={options(Q)}
              />
              <label>
                Internal notes
                <textarea name="notes" defaultValue={q.notes} />
              </label>
            </Form>
            {owner && (
              <Form
                id={q.id}
                action="removeQuote"
                label="Archive quote"
                danger
              />
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
