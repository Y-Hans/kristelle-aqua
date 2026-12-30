import {
  CalendarDays,
  ArrowRight,
  Gift,
  ShieldCheck,
  Wrench,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/db";
import { Mode, readVariants, rupees } from "@/lib/common";
import { Button } from "@/components/ui/button";
import { Call, WhatsApp } from "@/components/contact";
export const dynamic = "force-dynamic";
export default async function Home() {
  const featured = await db.product.findMany({
    where: {
      deletedAt: null,
      mode: Mode.FIXED_PRICE,
      category: "Domestic RO",
    },
    orderBy: [{ price: "asc" }],
    take: 4,
  });
  return (
    <>
      <section className="hero">
        <img
          className="scene"
          src="/home.webp"
          alt="RO water purifier and glass of water"
          fetchPriority="high"
        />
        <div className="wrap">
          <div className="intro">
            <h1>
              Water purifier
              <br />
              <span>service & repair</span>
            </h1>
            <p>
              RO sales, repairs and annual maintenance for homes and businesses
              in Ahmedabad.
            </p>
            <div className="row">
              <Button asChild>
                <Link href="/book">
                  <CalendarDays size={20} />
                  Book service
                </Link>
              </Button>
              <Call />
              <WhatsApp />
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Quick links" className="wrap quick">
        {[
          ["Products", "Explore 49+ purifiers & plants", "/products"],
          ["AMC plans", "Compare annual service plans", "/plans"],
          ["Check / Renew", "Check dates or renew plan", "/check-plan"],
        ].map(([title, desc, href], i) => (
          <Link href={href} key={title}>
            <span
              className="art"
              style={{ backgroundPositionX: i * 50 + "%" }}
            />
            <div>
              <h2>{title}</h2>
              <p>{desc}</p>
            </div>
            <ArrowRight />
          </Link>
        ))}
      </section>

      {featured.length > 0 && (
        <section className="wrap section-tight stack wide">
          <div className="between">
            <h2>Popular water purifiers</h2>
            <Link href="/products">View all products →</Link>
          </div>
          <div className="grid4">
            {featured.map((p) => {
              const variants = readVariants(p.fields);
              const min = variants.length
                ? Math.min(...variants.map((v) => v.price))
                : p.price;
              return (
                <Link
                  href={"/products/" + p.slug}
                  key={p.id}
                  className="card stack product compact-card"
                >
                  <img
                    src={p.images[0] || "/kristelle-aqua-logo.svg"}
                    alt={p.name}
                    decoding="async"
                  />
                  <h3>{p.name}</h3>
                  <strong className="mt-auto">
                    {variants.length > 1 ? "From " + rupees(min) : rupees(min)}
                  </strong>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="wrap section-tight stack wide">
        <div className="card trust-banner between">
          <div className="row">
            <Gift size={28} />
            <div>
              <h2>Free 1-Year Service on new purifiers</h2>
              <p>
                4 scheduled service visits (every 3 months) with advance
                reminders before every visit.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/products">Browse purifiers</Link>
          </Button>
        </div>
        <div className="grid3">
          {[
            [
              ShieldCheck,
              "Zinc, Copper & Alkaline",
              "Mineral-rich filtration options for healthy drinking water at home.",
            ],
            [
              Wrench,
              "Prompt Ahmedabad service",
              "Reliable local technician support for repairs, filter changes, and installations.",
            ],
            [
              Clock,
              "Pay only after confirmation",
              "No online payment required. Book or enquire and confirm over phone or WhatsApp.",
            ],
          ].map(([Icon, title, desc]) => {
            const C = Icon as typeof ShieldCheck;
            return (
              <div className="note stack" key={title as string}>
                <C size={22} />
                <h3>{title as string}</h3>
                <p>{desc as string}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
