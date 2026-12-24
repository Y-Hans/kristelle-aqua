"use client";
import { useState } from "react";
import { Menu } from "lucide-react";
export function Mobile({
  primary,
  children,
}: {
  primary: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, set] = useState(false);
  return (
    <nav className="mobile">
      {primary}
      <button aria-expanded={open} onClick={() => set(!open)}>
        <Menu size={19} />
        More
      </button>
      {open && (
        <div className="card stack" onClick={() => set(false)}>
          {children}
        </div>
      )}
    </nav>
  );
}
