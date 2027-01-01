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
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="page-sub">Plan prices, visit fee &amp; warranty text</p>
        </div>
      </div>
      <Form action="settings" className="stack wide" label="Save settings">
        <section className="sub-card stack">
          <h2>AMC plan prices (₹)</h2>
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
        </section>

        <section className="sub-card stack">
          <h2>Visit fee &amp; labels</h2>
          <div className="grid2">
            <Input
              title="Paid visit fee (₹)"
              name="visitFee"
              type="number"
              min={0}
              defaultValue={s.visitFee}
            />
            <Input
              title="Single repair label"
              name="single"
              defaultValue={s.single}
            />
          </div>
          <Input
            title="Plan service note"
            name="planNote"
            defaultValue={s.planNote}
          />
        </section>

        <section className="sub-card stack">
          <h2>Inner part warranty</h2>
          <label>
            Shown on plans page
            <textarea name="warranty" required defaultValue={s.warranty} />
          </label>
        </section>
      </Form>
    </div>
  );
}
