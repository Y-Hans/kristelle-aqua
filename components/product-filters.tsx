import { Factory, House } from "lucide-react";
import Link from "next/link";

const filters = [
  { name: "Domestic RO", label: "Domestic", icon: House },
  { name: "Industrial RO", label: "Industrial", icon: Factory },
];

export function selectedCategory(category?: string) {
  return (filters.find((filter) => filter.name === category) ?? filters[0]).name;
}

export function ProductFilters({ category }: { category: string }) {
  return (
    <nav className="switch" aria-label="System type">
      {filters.map(({ name, label, icon: Icon }) => (
        <Link
          key={name}
          href={"/products?category=" + encodeURIComponent(name)}
          scroll={false}
          aria-current={category === name ? "page" : undefined}
        >
          <Icon aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
