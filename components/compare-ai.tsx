"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";

const presets = [
  "Best budget option",
  "Best for small family (2–3 people)",
  "Best for large family (5+ people)",
  "Best for hard water / borewell",
  "Under-the-sink compact fit",
];

type Advice = {
  winner: string;
  summary: string;
  points: string[];
  source: "gemini" | "smart";
};

export function CompareSelectors({
  options,
  selected,
}: {
  options: { slug: string; name: string; category: string }[];
  selected: string[];
}) {
  const router = useRouter();
  const slots = [selected[0] || "", selected[1] || "", selected[2] || ""];

  const update = (idx: number, val: string) => {
    const next = [...slots];
    next[idx] = val;
    const clean = [...new Set(next.filter(Boolean))];
    router.push(
      clean.length ? "/compare?ids=" + encodeURIComponent(clean.join(",")) : "/compare",
      { scroll: false },
    );
  };

  return (
    <div className="grid3">
      {[0, 1, 2].map((i) => (
        <label key={i}>
          Product {i + 1}
          {i === 2 ? " (optional)" : ""}
          <select
            value={slots[i]}
            onChange={(e) => update(i, e.target.value)}
            aria-label={`Select product ${i + 1}`}
          >
            <option value="">Choose a product…</option>
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name} ({o.category})
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

export function CompareAI({ slugs }: { slugs: string[] }) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [advice, setAdvice] = useState<Advice | null>(null);

  const ask = async (qText: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/compare-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs, question: qText }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not compare right now.");
      else setAdvice(data as Advice);
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card stack ai-panel">
      <div className="between">
        <div className="row" style={{ gap: 8 }}>
          <Sparkles size={20} aria-hidden />
          <h2>AI Comparison Helper</h2>
        </div>
        <span className="pill">
          {advice?.source === "gemini" ? "Gemini AI" : "Smart Advisor"}
        </span>
      </div>
      <p>
        Confused which one fits your home? Tell us your family size, budget, or
        water type and we&rsquo;ll recommend the best match.
      </p>
      <div className="row">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            className="chip-btn"
            disabled={loading}
            onClick={() => {
              setQuestion(p);
              ask(p);
            }}
          >
            {p}
          </button>
        ))}
      </div>
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Family of 5, budget under ₹9,000, hard water…"
          aria-label="Describe your requirement"
        />
        <Button disabled={loading} style={{ minWidth: 152 }}>
          {loading ? "Comparing…" : "Ask AI"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {advice && (
        <div
          className="note stack"
          role="status"
          style={{
            opacity: loading ? 0.55 : 1,
            transition: "opacity 0.15s ease",
          }}
        >
          <div>
            <span className="pill green">Best Match</span>
            <h3 style={{ marginTop: 8 }}>{advice.winner}</h3>
            <p>{advice.summary}</p>
          </div>
          <ul className="ai-points">
            {advice.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
