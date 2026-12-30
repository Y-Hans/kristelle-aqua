import { redirect } from "next/navigation";
import { guardCustomer } from "@/lib/access";
import { logout } from "@/lib/actions";
import { OtpOnboarding } from "@/components/otp-onboarding";
export const dynamic = "force-dynamic";
export default async function CompleteProfile() {
  const u = await guardCustomer();
  if (u.phone && u.customerId) redirect("/my-account");
  return (
    <main className="wrap section login" style={{ maxWidth: 480 }}>
      <img src="/kristelle-aqua-logo.svg" alt="Kristelle Aqua" width="220" />
      <OtpOnboarding initialPhone={u.pendingPhone || ""} name={u.name} />
      <form action={logout} className="mt-4" style={{ textAlign: "center" }}>
        <button className="clear-link">Sign out</button>
      </form>
    </main>
  );
}
