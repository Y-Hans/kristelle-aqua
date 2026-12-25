import { business as b, waHref } from "@/lib/common";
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
export function WhatsApp({
  text = "Hello Kristelle Aqua, I have an enquiry.",
  label = "WhatsApp",
  phone = b.raja,
  className = "",
}: {
  text?: string;
  label?: string;
  phone?: string;
  className?: string;
}) {
  return (
    <Button asChild variant="outline" className={"wa-btn " + className}>
      <a href={waHref(phone, text)} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={18} />
        {label}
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
        <WhatsApp />
      </div>
    </div>
  );
}
