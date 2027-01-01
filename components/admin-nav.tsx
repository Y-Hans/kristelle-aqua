"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  CalendarDays,
  FileText,
  LayoutDashboard,
  MessageSquareQuote,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
  Mail,
} from "lucide-react";

const iconMap = {
  Dashboard: LayoutDashboard,
  Bookings: CalendarDays,
  Renewals: RefreshCw,
  Reminders: BellRing,
  Customers: Users,
  Products: Package,
  Quotes: MessageSquareQuote,
  Settings,
  Digest: Mail,
  Staff: ShieldCheck,
  Audit: FileText,
} as const;

const labels: Record<string, string> = {
  Digest: "Daily email",
  Audit: "Activity log",
};

export function AdminNavLinks({
  routes,
  badges = {},
}: {
  routes: string[];
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  return (
    <>
      {routes.map((title) => {
        const href =
          title === "Dashboard" ? "/admin" : "/admin/" + title.toLowerCase();
        const active =
          href === "/admin"
            ? pathname === "/admin"
            : pathname === href || pathname.startsWith(href + "/");
        const Icon = iconMap[title as keyof typeof iconMap] ?? LayoutDashboard;
        const count = badges[title] ?? 0;
        const displayTitle = labels[title] ?? title;
        return (
          <Link
            key={title}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={18} aria-hidden />
            <span>{displayTitle}</span>
            {count > 0 && (
              <span
                className={
                  "nav-badge" +
                  (title === "Reminders" || title === "Renewals"
                    ? " amber"
                    : "")
                }
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );
}
