import { db } from "@/lib/db";
import { capacities, cleanWarranty, rupees } from "@/lib/common";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Gift, Search } from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Plans() {
  const plans = await db.plan.findMany(),
    settings = await db.settings.findUniqueOrThrow({ where: { id: 1 } });
  const warranty = cleanWarranty(settings.warranty);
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
      <Link href="/products" className="note between plan-link-card">
        <span className="row">
          <Gift />
          <span>
            Buy an RO from us and get <strong>four free visits</strong> at
            months 3, 6, 9 and 12. The free year cannot be renewed.
          </span>
        </span>
        <ArrowRight size={18} aria-hidden />
      </Link>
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
                {warranty && (
                  <>
                    <br />
                    {warranty}
                  </>
                )}
              </p>
            )}
            <Button asChild className="mt-auto">
              <Link href={"/book?type=consult&plan=" + id}>
                Ask about {["Basic", "Standard", "Full Care"][i]}
              </Link>
            </Button>
          </article>
        ))}
      </div>
      <h2 id="industrial">Industrial contracts</h2>
      <p>Select any capacity and service type below to request a quote.</p>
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
              <td>
                <strong>{c} L</strong>
              </td>
              <td>
                <Link
                  className="table-plan-link"
                  href={"/book?type=consult&for=industrial&plan=industrial-" + i + "0"}
                >
                  {price("industrial-" + i + "0")} <ArrowRight size={14} aria-hidden />
                </Link>
              </td>
              <td>
                <Link
                  className="table-plan-link"
                  href={"/book?type=consult&for=industrial&plan=industrial-" + i + "1"}
                >
                  {price("industrial-" + i + "1")} <ArrowRight size={14} aria-hidden />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="note between">
        <span>
          <strong>Paid Site Visit Only Cost - {rupees(settings.visitFee)}.</strong>{" "}
          If you choose not to go ahead with a service or repair after
          inspection, only the visit charge applies.
        </span>
        <Button asChild variant="outline">
          <Link href="/book?type=visit">Book a visit</Link>
        </Button>
      </div>
    </div>
  );
}
