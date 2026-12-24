import { guard } from "@/lib/access";
import { logout } from "@/lib/actions";
import { Role } from "@/lib/common";
import { db } from "@/lib/db";
import Link from "next/link";
import {
  Bell,
  LayoutDashboard,
  CalendarDays,
  RefreshCw,
  Users,
  Menu,
} from "lucide-react";
import { Form } from "@/components/forms";
import { Mobile } from "@/components/mobile";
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
    "Customers",
    "Products",
    "Quotes",
    ...(user.role === Role.OWNER
      ? ["Settings", "Digest", "Staff", "Audit"]
      : []),
  ];
  const items = routes.map((title, i) => {
    const Icon = [LayoutDashboard, CalendarDays, RefreshCw, Users][i];
    return (
      <Link key={title} href={i ? "/admin/" + title.toLowerCase() : "/admin"}>
        {Icon && <Icon size={19} />}
        {title}
      </Link>
    );
  });
  const exit = (
    <form action={logout}>
      <button>Sign out</button>
    </form>
  );
  return (
    <div className="office">
      <aside>
        <Link href="/">
          <img
            src="/kristelle-aqua-logo.svg"
            width="195"
            alt="Kristelle Aqua"
          />
        </Link>
        {items}
        {exit}
      </aside>
      <main>
        <div className="between mb-8">
          <strong>
            {user.name} · {user.role}
          </strong>
          <details className="bell">
            <summary>
              <Bell size={19} /> {count} unread
            </summary>
            <Form action="read" label="Mark all read" />
          </details>
        </div>
        {children}
      </main>
      <Mobile primary={items.slice(0, 4)}>
        <Menu />
        {items.slice(4)}
        {exit}
      </Mobile>
    </div>
  );
}
