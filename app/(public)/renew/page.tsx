import { Call } from "@/components/contact";
import { RenewLookupForm } from "@/components/renew-form";
export default function Renew() {
  return (
    <div className="wrap section narrow stack wide">
      <h1>Renew your plan</h1>
      <p>
        Enter your name and registered phone number to check your current plan
        and request renewal.
      </p>
      <div className="card">
        <RenewLookupForm />
      </div>
      <Call />
    </div>
  );
}
