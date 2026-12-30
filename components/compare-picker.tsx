"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Scale, X } from "lucide-react";

const STORAGE_KEY = "ka-compare-slugs";
const EVENT_NAME = "ka-compare-change";

function readSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw.slice(0, 3) : [];
  } catch {
    return [];
  }
}

function writeSlugs(slugs: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs.slice(0, 3)));
  } catch {}
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function CompareToggle({ slug, name }: { slug: string; name: string }) {
  const [selected, setSelected] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = readSlugs();
      setSelected(list.includes(slug));
      setFull(list.length >= 3);
    };
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  return (
    <button
      type="button"
      className={"compare-toggle " + (selected ? "active" : "")}
      aria-pressed={selected}
      aria-label={
        selected ? `Remove ${name} from compare` : `Add ${name} to compare`
      }
      disabled={!selected && full}
      onClick={() => {
        const list = readSlugs();
        if (list.includes(slug)) {
          writeSlugs(list.filter((s) => s !== slug));
        } else if (list.length < 3) {
          writeSlugs([...list, slug]);
        }
      }}
    >
      <Scale size={14} aria-hidden />
      {selected ? "Added" : "Compare"}
    </button>
  );
}

export function CompareBar() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(readSlugs());
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!slugs.length) return null;
  const href = "/compare?ids=" + encodeURIComponent(slugs.join(","));

  return (
    <div className="compare-bar" role="region" aria-label="Product comparison">
      <div className="wrap between">
        <span className="row" style={{ gap: 8 }}>
          <Scale size={18} aria-hidden />
          <strong>
            {slugs.length} {slugs.length === 1 ? "product" : "products"} selected
          </strong>
          {slugs.length < 2 && (
            <span className="muted-count">Pick 1 more to compare</span>
          )}
        </span>
        <div className="row">
          <button
            type="button"
            className="btn outline-btn small"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            onClick={() => writeSlugs([])}
          >
            <X size={15} aria-hidden /> Clear
          </button>
          {slugs.length >= 2 ? (
            <Link href={href} className="btn primary small">
              Compare now →
            </Link>
          ) : (
            <Link href="/compare" className="btn outline-btn small">
              Open compare
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
