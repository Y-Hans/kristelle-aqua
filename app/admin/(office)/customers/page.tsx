import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { Form, Input, PhoneInput } from "@/components/forms";
import Link from "next/link";
export default async function Customers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await guard();
  const q = (await searchParams).q?.trim() || "";
  const customers = await db.customer.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { machines: { some: { serial: { contains: q.toUpperCase() } } } },
      ],
    },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack wide">
      <h1>Customers</h1>
      <details className="card">
        <summary>Add customer</summary>
        <Form action="customer">
          <Input title="Name" name="name" />
          <PhoneInput />
          <Input title="Address" name="address" />
        </Form>
      </details>
      <form className="stack">
        <Input
          title="Name, phone or serial"
          name="q"
          defaultValue={q}
          required={false}
        />
        <button className="btn primary">Search</button>
      </form>
      {!customers.length && <p>No matching customers.</p>}
      {customers.map((c) => (
        <Link
          key={c.id}
          href={"/admin/customers/" + c.id}
          className="card between"
        >
          {c.name} · {c.phone} →
        </Link>
      ))}
    </div>
  );
}
