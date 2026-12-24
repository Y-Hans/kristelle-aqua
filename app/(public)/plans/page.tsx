import { db } from "@/lib/db";
import { capacities, rupees } from "@/lib/common";
import { Button } from "@/components/ui/button";
import { Check, Gift, Search } from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Plans() {
  const plans = await db.plan.findMany(),
    settings = await db.settings.findUniqueOrThrow({ where: { id: 1 } });
  const price = (id: string) =>
    rupees(plans.find((p) => p.id === id)?.price ?? null);
  return (
    <div className="wrap section stack wide">
      <div className="between">
        <h1>Annual maintenance plans</h1>
        <div className="row max-sm:w-full">
          <Button className="max-sm:w-full" asChild>
            <Link href="/check-plan">
              <Search size={18} aria-hidden />
              Check your plan
            </Link>
          </Button>
          <Button className="max-sm:w-full" variant="outline" asChild>
            <Link href="/renew">Renew your plan</Link>
          </Button>
        </div>
      </div>
      <div className="row note">
        <Gift />
        Buy an RO from us and get four free visits at months 3, 6, 9 and 12. The
        free year cannot be renewed.
      </div>
      <h2>Domestic plans</h2>
      <div className="grid3">
        {["basic", "standard", "full"].map((id, i) => (
          <article
            key={id}
            className={"card stack " + (i === 1 ? "popular" : "")}
          >
            <div className="between">
              <h2>{["Basic", "Standard", "Full Care"][i]}</h2>
              {i === 1 && <b className="pill">Most popular</b>}
            </div>
            <div>
              <strong className="price">{price(id)}</strong> / year
              <p>
                {i
                  ? "Purifier or RO"
                  : "Purifier · " + price("basic-ro") + " / year for RO"}
              </p>
            </div>
            <p>
              <Check />4 quarterly outer filter services
            </p>
            {i > 0 && (
              <p>
                <Check />1 inner filter service
              </p>
            )}
            {i === 2 && (
              <p>
                <Check />
                Inner part warranty
                <br />
                {settings.warranty}
              </p>
            )}
            <Button asChild className="mt-auto">
              <Link href="/book?type=consult">Ask about this plan</Link>
            </Button>
          </article>
        ))}
      </div>
      <h2 id="industrial">Industrial contracts</h2>
      <table>
        <thead>
          <tr>
            <th>Capacity (LPH)</th>
            <th>External Filter</th>
            <th>Full Plant Service</th>
          </tr>
        </thead>
        <tbody>
          {capacities.map((c, i) => (
            <tr key={c}>
              <td>{c} L</td>
              <td>{price("industrial-" + i + "0")}</td>
              <td>{price("industrial-" + i + "1")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        A paid site visit costs {rupees(settings.visitFee)} without an active
        plan. <Link href="/book">Request service</Link>
      </p>
    </div>
  );
}
