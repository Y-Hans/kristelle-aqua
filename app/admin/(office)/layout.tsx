import { guard } from "@/lib/access";
import { logout } from "@/lib/actions";
import { Role } from "@/lib/common";
import { db } from "@/lib/db";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Form } from "@/components/forms";
import { Mobile } from "@/components/mobile";
import { AdminNavLinks } from "@/components/admin-nav";
export const dynamic = "force-dynamic";
export default async function Office({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await guard();
  const count =
    (await db.booking.count({ where: { unread: true } })) +
    (await db.quote.count({ where: { unread: true, deletedAt: null } })) +
    (await db.contract.count({ where: { unread: true } }));
  const routes = [
    "Dashboard",
    "Bookings",
    "Renewals",
    "Reminders",
    "Customers",
    "Products",
    "Quotes",
    ...(user.role === Role.OWNER
      ? ["Settings", "Digest", "Staff", "Audit"]
      : []),
  ];
  const exit = (
    <form action={logout}>
      <button>Sign out</button>
    </form>
  );
  return (
    <div className="office">
      <aside>
        <Link href="/" className="aside-logo">
          <img
            src="/kristelle-aqua-logo.svg"
            width="195"
            alt="Kristelle Aqua"
          />
        </Link>
        <AdminNavLinks routes={routes} />
        {exit}
      </aside>
      <main>
        <div className="between mb-8">
          <strong>
            {user.name} · {user.role}
          </strong>
          <details className="bell">
            <summary>
              <Bell size={19} />{" "}
              <span className={count > 0 ? "pill amber" : ""}>
                {count} unread
              </span>
            </summary>
            <Form action="read" label="Mark all read" />
          </details>
        </div>
        {children}
      </main>
      <Mobile primary={<AdminNavLinks routes={routes.slice(0, 4)} />}>
        <AdminNavLinks routes={routes.slice(4)} />
        {exit}
      </Mobile>
    </div>
  );
}
