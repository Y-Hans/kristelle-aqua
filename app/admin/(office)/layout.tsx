import { guard } from "@/lib/access";
import { logout } from "@/lib/actions";
import { B, Q, R, Role } from "@/lib/common";
import { db } from "@/lib/db";
import { today } from "@/lib/dates";
import Link from "next/link";
import { Bell, LogOut } from "lucide-react";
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
  const now = today();
  const [
    unreadBookings,
    unreadQuotes,
    unreadContracts,
    pendingBookings,
    pendingRenewals,
    newQuotes,
    dueReminders,
  ] = await Promise.all([
    db.booking.count({ where: { unread: true } }),
    db.quote.count({ where: { unread: true, deletedAt: null } }),
    db.contract.count({ where: { unread: true } }),
    db.booking.count({ where: { status: B.PENDING } }),
    db.contract.count({ where: { status: R.PENDING_RENEWAL } }),
    db.quote.count({ where: { status: Q.NEW, deletedAt: null } }),
    db.reminder.count({ where: { done: false, dueDate: { lte: now } } }),
  ]);
  const unread = unreadBookings + unreadQuotes + unreadContracts;
  const badges: Record<string, number> = {
    Bookings: pendingBookings,
    Renewals: pendingRenewals,
    Quotes: newQuotes,
    Reminders: dueReminders,
  };
  const daily = ["Dashboard", "Bookings", "Renewals", "Reminders", "Customers"];
  const catalog = ["Products", "Quotes"];
  const owner =
    user.role === Role.OWNER ? ["Settings", "Digest", "Staff", "Audit"] : [];
  const exit = (
    <form action={logout}>
      <button>
        <LogOut size={18} aria-hidden />
        Sign out
      </button>
    </form>
  );
  return (
    <div className="office">
      <aside>
        <Link href="/" className="aside-logo" title="View live website">
          <img
            src="/kristelle-aqua-logo.svg"
            width="185"
            alt="Kristelle Aqua"
          />
        </Link>
        <div className="nav-group">
          <span className="nav-group-label">Daily work</span>
          <AdminNavLinks routes={daily} badges={badges} />
        </div>
        <div className="nav-group">
          <span className="nav-group-label">Catalog & leads</span>
          <AdminNavLinks routes={catalog} badges={badges} />
        </div>
        {owner.length > 0 && (
          <div className="nav-group">
            <span className="nav-group-label">Owner</span>
            <AdminNavLinks routes={owner} badges={badges} />
          </div>
        )}
        <div style={{ marginTop: "auto" }}>{exit}</div>
      </aside>
      <main>
        <div className="between mb-8">
          <div className="row">
            <strong>{user.name}</strong>
            <span className="pill gray">{user.role}</span>
          </div>
          <details className="bell">
            <summary>
              <Bell size={18} />{" "}
              <span className={unread > 0 ? "pill amber" : "pill gray"}>
                {unread > 0 ? `${unread} new` : "All read"}
              </span>
            </summary>
            {unread > 0 && <Form action="read" label="Mark all read" />}
          </details>
        </div>
        {children}
      </main>
      <Mobile
        primary={<AdminNavLinks routes={daily.slice(0, 4)} badges={badges} />}
      >
        <AdminNavLinks
          routes={["Customers", ...catalog, ...owner]}
          badges={badges}
        />
        {exit}
      </Mobile>
    </div>
  );
}
