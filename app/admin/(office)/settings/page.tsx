import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import { free } from "@/lib/common";
import { Form, Input } from "@/components/forms";
export default async function Settings() {
  await guard(true);
  const s = await db.settings.findUniqueOrThrow({ where: { id: 1 } });
  const plans = await db.plan.findMany({
    where: { id: { not: free } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack wide">
      <h1>Settings</h1>
      <Form action="settings" className="card">
        <h2>Annual prices (₹)</h2>
        <div className="grid2">
          {plans.map((p) => (
            <Input
              key={p.id}
              title={p.name}
              name={p.id}
              type="number"
              min={1}
              defaultValue={p.price ?? ""}
              required={!p.id.startsWith("industrial")}
              placeholder="Call for price"
            />
          ))}
        </div>
        <Input
          title="Visit fee (₹)"
          name="visitFee"
          type="number"
          min={0}
          defaultValue={s.visitFee}
        />
        <Input
          title="Single repair description"
          name="single"
          defaultValue={s.single}
        />
        <Input
          title="Plan service note"
          name="planNote"
          defaultValue={s.planNote}
        />
        <label>
          Inner part warranty
          <textarea name="warranty" required defaultValue={s.warranty} />
        </label>
      </Form>
    </div>
  );
}
