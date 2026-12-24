import "@fontsource-variable/inter";
import "./globals.css";
import { business } from "@/lib/common";
export const metadata = {
  title: business.name,
  description:
    "Water purifier sales, maintenance plans and RO service in Ahmedabad.",
  icons: { icon: "/kristelle-aqua-logo.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
