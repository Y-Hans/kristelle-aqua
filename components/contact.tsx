import { business as b } from "@/lib/common";
import { Phone, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
export function Call({ short = false }: { short?: boolean }) {
  return (
    <Button asChild variant="outline">
      <a href={"tel:+91" + b.raja}>
        <Phone size={18} />
        {short ? "Call" : "Call us"}
      </a>
    </Button>
  );
}
export function Contact() {
  return (
    <div className="note stack">
      <strong>Raja Wadhwani · {b.raja}</strong>
      <div className="row">
        <Call short />
        <Button asChild variant="outline">
          <a href={"https://wa.me/91" + b.raja}>
            <MessageCircle size={18} />
            WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
