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

export function AdminNavLinks({ routes }: { routes: string[] }) {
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
        return (
          <Link
            key={title}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={19} aria-hidden />
            {title}
          </Link>
        );
      })}
    </>
  );
}
