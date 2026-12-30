import { redirect } from "next/navigation";
import { current, googleEnabled } from "@/lib/access";
import { Role } from "@/lib/common";
import { LoginClient } from "@/components/login-client";
export const dynamic = "force-dynamic";
export default async function Login() {
  const u = await current();
  if (u) {
    if (u.role === Role.OWNER || u.role === Role.STAFF) redirect("/admin");
    redirect(u.phone && u.customerId ? "/my-account" : "/complete-profile");
  }
  return (
    <main className="wrap section login">
      <img src="/kristelle-aqua-logo.svg" alt="Kristelle Aqua" width="220" />
      <LoginClient googleEnabled={googleEnabled} />
    </main>
  );
}
