import Link from "next/link";
import { CalendarDays, Phone, MapPin, MessageCircle } from "lucide-react";
import { business as b, waHref } from "@/lib/common";
import { Call } from "@/components/contact";
import { Button } from "@/components/ui/button";
export default function Public({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <div className="wrap topinner">
          <Link href="/" aria-label="Kristelle Aqua home">
            <img
              src="/kristelle-aqua-logo.svg"
              width="225"
              height="49"
              alt={b.name}
            />
          </Link>
          <nav>
            <Link href="/products">Products</Link>
            <Link href="/plans">Plans</Link>
            <Link href="/check-plan">Check plan</Link>
          </nav>
          <div className="row">
            <Button asChild>
              <Link href="/book">
                <CalendarDays size={18} />
                Book service
              </Link>
            </Button>
            <Call short />
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap foot">
          <div>
            <strong>{b.name}</strong>
            <p>
              <MapPin size={19} />
              {b.address}
            </p>
          </div>
          <div>
            <a href={"tel:+91" + b.raja}>
              <Phone size={16} />
              Raja Wadhwani · {b.raja}
            </a>
            <a href={"tel:+91" + b.rishabh}>
              <Phone size={16} />
              Rishabh Wadhwani · {b.rishabh}
            </a>
            <a
              href={waHref(b.raja, "Hello Kristelle Aqua, I have an enquiry.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} />
              Chat on WhatsApp
            </a>
          </div>
          <div>
            <Link href="/products">Products</Link>
            <Link href="/check-plan">Check your plan</Link>
            <Link href="/renew">Renew your plan</Link>
            <Link href="/book">Book service</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
