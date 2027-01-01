import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Role, Q, Mode, label, waHref, phone } from "@/lib/common";
import { Badge, options } from "@/components/admin";
import { Form, Select } from "@/components/forms";
import Link from "next/link";
import { QuotePanel } from "@/components/quote";
import { Plus } from "lucide-react";
export default async function Quotes({
  searchParams,
}: {
  searchParams: Promise<{ status?: Q; q?: string }>;
}) {
  const owner = (await guard()).role === Role.OWNER;
  const sp = await searchParams;
  const s = sp.status;
  const qText = sp.q?.trim() || "";
  const digits = phone(qText);
  const list = await db.quote.findMany({
    where: {
      deletedAt: null,
      status: s && Object.values(Q).includes(s) ? s : undefined,
      ...(qText
        ? {
            OR: [
              { name: { contains: qText, mode: "insensitive" } },
              { phone: { contains: qText } },
              ...(digits.length >= 5 ? [{ phone: { contains: digits } }] : []),
              { productName: { contains: qText, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
  const products = await db.product.findMany({
    where: { deletedAt: null, mode: Mode.CALL_FOR_QUOTE },
  });
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Quotes</h1>
          <p className="page-sub">Price requests &amp; caller enquiries</p>
        </div>
      </div>
      <details className="add-panel">
        <summary>
          <Plus size={16} />
          New quote
        </summary>
        {!products.length && <p>No quote products.</p>}
        {products.map((p) => (
          <details key={p.id}>
            <summary>{p.name}</summary>
            <QuotePanel id={p.id} name={p.name} open />
          </details>
        ))}
      </details>
      <form className="toolbar" action="/admin/quotes">
        {s && <input type="hidden" name="status" value={s} />}
        <input
          name="q"
          defaultValue={qText}
          placeholder="Search customer, phone, product…"
          aria-label="Search quotes"
        />
        <button className="btn primary small">Search</button>
        {qText && (
          <Link href={s ? "?status=" + s : "/admin/quotes"} className="clear-link">
            Clear
          </Link>
        )}
      </form>
      <div className="row">
        <Link href="/admin/quotes" className={!s ? "pill" : ""}>
          All
        </Link>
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
            <div className="summary-row">
              <div>
                <strong>{q.name}</strong>
                <p className="page-sub">
                  {q.productName} · {q.phone}
                </p>
              </div>
              <div className="row">
                <Badge status={q.status} />
                <span className="edit-chip">Open</span>
              </div>
            </div>
          </summary>
          <div className="stack">
            <p>
              {q.phone} · {q.email} {q.address}
            </p>
            <div className="row">
              <a href={"tel:+91" + q.phone} className="btn outline-btn small">
                Call
              </a>
              <a
                href={waHref(
                  q.phone,
                  `Hello ${q.name}, regarding your quote request for ${q.productName} at Kristelle Aqua.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn outline-btn small wa-btn"
              >
                WhatsApp
              </a>
            </div>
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
