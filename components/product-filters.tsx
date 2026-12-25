import { Factory, Flame, House, Layers, Package, Snowflake } from "lucide-react";
import Link from "next/link";

const meta: Record<string, { label: string; icon: typeof House }> = {
  All: { label: "All", icon: Layers },
  "Domestic RO": { label: "Domestic", icon: House },
  "Industrial RO": { label: "Industrial", icon: Factory },
  "Water Cooler": { label: "Water Cooler", icon: Snowflake },
  Geyser: { label: "Geyser", icon: Flame },
  Other: { label: "Parts & More", icon: Package },
};

export function selectedCategory(category?: string, available?: string[]) {
  const list = available?.length ? available : ["Domestic RO", "Industrial RO"];
  const hasExtras = list.some((c) => c !== "Domestic RO" && c !== "Industrial RO");
  if (hasExtras && (!category || category === "All")) return "All";
  return list.find((c) => c === category) ?? (hasExtras ? "All" : "Domestic RO");
}

export function ProductFilters({
  category,
  available,
  q = "",
  sort = "",
  pricing = "",
  min = "",
  max = "",
}: {
  category: string;
  available: string[];
  q?: string;
  sort?: string;
  pricing?: string;
  min?: string;
  max?: string;
}) {
  const hasExtras = available.some(
    (c) => c !== "Domestic RO" && c !== "Industrial RO",
  );
  const items = hasExtras ? ["All", ...available] : available;
  const hrefFor = (name: string) => {
    const params = new URLSearchParams();
    if (name !== "All") params.set("category", name);
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    if (pricing) params.set("pricing", pricing);
    if (min) params.set("min", min);
    if (max) params.set("max", max);
    const qs = params.toString();
    return "/products" + (qs ? "?" + qs : "");
  };
  return (
    <nav className="switch" aria-label="System type">
      {items.map((name) => {
        const { label, icon: Icon } = meta[name] ?? {
          label: name,
          icon: Package,
        };
        return (
          <Link
            key={name}
            href={hrefFor(name)}
            scroll={false}
            aria-current={category === name ? "page" : undefined}
          >
            <Icon aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
