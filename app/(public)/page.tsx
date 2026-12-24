import { CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Call } from "@/components/contact";
export default function Home() {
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
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Quick links" className="wrap quick">
        {[
          ["Products", "Explore purifiers and more", "/products"],
          ["AMC plans", "Compare annual service plans", "/plans"],
          ["Renew plan", "Check dates and renew", "/renew"],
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
    </>
  );
}
