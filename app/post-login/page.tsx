import { redirect } from "next/navigation";
import { current } from "@/lib/access";
import { Role } from "@/lib/common";
export const dynamic = "force-dynamic";
export default async function PostLogin() {
  const u = await current();
  if (!u) redirect("/login");
  if (u.role === Role.OWNER || u.role === Role.STAFF) redirect("/admin");
  if (!u.phone || !u.customerId) redirect("/complete-profile");
  redirect("/my-account");
}
