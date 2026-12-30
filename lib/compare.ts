import { Mode, readVariants, rupees, type Spec } from "./common";

export type CompareProduct = {
  slug: string;
  name: string;
  category: string;
  description: string;
  images: string[];
  mode: Mode;
  price: number | null;
  specs: { name: string; value: string; unit: string }[];
  variants: { label: string; price: number }[];
  minPrice: number | null;
  maxPrice: number | null;
};

export function toCompareProduct(p: {
  slug: string;
  name: string;
  category: string;
  description: string;
  images: string[];
  mode: Mode;
  price: number | null;
  fields: unknown;
}): CompareProduct {
  const raw = Array.isArray(p.fields) ? (p.fields as Spec[]) : [];
  const specs = raw
    .filter(
      (f) => f.visible && !f.archived && f.options !== "variant" && f.value.trim(),
    )
    .map((f) => ({ name: f.name, value: f.value, unit: f.unit || "" }));
  const variants = readVariants(p.fields);
  const prices = variants.length
    ? variants.map((v) => v.price)
    : p.price != null
      ? [p.price]
      : [];
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    description: p.description,
    images: p.images,
    mode: p.mode,
    price: p.price,
    specs,
    variants,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
  };
}

function parseTankLiters(p: CompareProduct): number | null {
  const spec = p.specs.find(
    (s) =>
      /storage|tank/i.test(s.name) &&
      !/lph|l\/hr|per\s*hour|filtration|output/i.test(s.name + " " + s.value + " " + s.unit),
  );
  if (spec) {
    const nums = spec.value.match(/\d+(?:\.\d+)?/g);
    if (nums?.length) return Math.max(...nums.map(Number));
  }
  const text = (p.name + " " + p.description).replace(/\d+(?:\.\d+)?\s*(?:lph|l\/hr)\b/gi, "");
  const m = text.match(/(\d+(?:\.\d+)?)\s*(?:l|ltr|litre|liter)\b/i);
  return m ? Number(m[1]) : null;
}

export function buildSmartComparison(
  products: CompareProduct[],
  question: string,
): { winner: string; summary: string; points: string[]; source: "gemini" | "smart" } {
  const q = question.toLowerCase();
  const budgetMatch = q.match(/(?:under|below|max|budget|upto|up to|₹|rs\.?)\s*(\d[\d,]{2,6})/i);
  const budget = budgetMatch ? Number(budgetMatch[1].replaceAll(",", "")) : null;
  const qNoBudget = q.replace(/(?:under|below|max|budget|upto|up to|₹|rs\.?)\s*\d[\d,]*/gi, " ");
  const wantsSmall = /\b(small|compact|budget|cheap|lowest|affordable|value)\b|\b[1-3]\s*(?:people|person|member|members|bhk)\b/.test(qNoBudget);
  const wantsBig = /\b(large|big|joint|family|office|commercial|heavy|tank|capacity)\b|\b(?:[5-9]|\d{2})\s*(?:people|person|member|members|bhk)\b/.test(qNoBudget);
  const wantsUtc = /under.?sink|under.?counter|\butc\b|hidden|compact/.test(q);
  const wantsHard = /\b(hard|tds|ro|borewell|salty)\b/.test(q);

  const scored = products.map((p) => {
    let score = 0;
    const reasons: string[] = [];
    const tank = parseTankLiters(p);
    const hasRo =
      p.variants.some((v) => /\bro\b/i.test(v.label)) ||
      /\bro\b/i.test(p.name + " " + p.description);
    const isUtc = /under.?the.?counter|under.?sink|\butc\b/i.test(
      p.name + " " + p.description,
    );
    const hasMineral = /zinc|copper|alkaline/i.test(
      p.description + " " + p.specs.map((s) => s.value).join(" "),
    );

    if (p.minPrice != null) {
      if (budget != null) {
        if (p.minPrice <= budget) {
          score += 3;
          reasons.push(`fits within your ${rupees(budget)} budget`);
        } else {
          score -= 2;
        }
      }
      if (wantsSmall) {
        score += Math.max(0, 3 - p.minPrice / 5000);
      }
    }
    if (tank != null) {
      if (wantsBig) {
        score += tank / 4;
        if (tank >= 12) reasons.push(`larger ${tank}L storage tank`);
      } else if (tank >= 10) {
        score += 1;
        reasons.push(`${tank}L storage capacity`);
      }
    }
    if (wantsUtc && isUtc) {
      score += 4;
      reasons.push("under-the-counter space-saving design");
    }
    if (wantsHard && hasRo) {
      score += 2.5;
      reasons.push("includes RO purification for hard/high-TDS water");
    }
    if (hasMineral) {
      score += 1;
      reasons.push("Zinc, Copper & Alkaline mineral support");
    }
    if (p.variants.length > 1) {
      score += 0.5;
      reasons.push(`${p.variants.length} flexible options (Purifier/RO)`);
    }
    return { p, score, tank, hasRo, isUtc, reasons };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const priceValues = products.filter((p) => p.minPrice != null);
  const cheapest = priceValues.length
    ? [...priceValues].sort((a, b) => a.minPrice! - b.minPrice!)[0]
    : null;
  const biggestTank = scored
    .filter((s) => s.tank != null)
    .sort((a, b) => b.tank! - a.tank!)[0];

  const points: string[] = [];
  if (cheapest) {
    points.push(
      `Best budget pick: ${cheapest.name} (${cheapest.variants.length > 1 ? "from " : ""}${rupees(cheapest.minPrice)}).`,
    );
  }
  if (biggestTank && biggestTank.p.slug !== cheapest?.slug) {
    points.push(
      `Largest capacity: ${biggestTank.p.name} (${biggestTank.tank}L storage).`,
    );
  }
  for (const s of scored) {
    const labelPrice =
      s.p.minPrice == null
        ? "Call for quote"
        : s.p.variants.length > 1
          ? `${rupees(s.p.minPrice)} – ${rupees(s.p.maxPrice)}`
          : rupees(s.p.minPrice);
    const detail = s.reasons.slice(0, 2).join(", ") || s.p.category;
    points.push(`${s.p.name} (${labelPrice}): ${detail}.`);
  }

  const summary = top.reasons.length
    ? `Based on your requirement, ${top.p.name} stands out because it offers ${top.reasons.slice(0, 2).join(" and ")}.`
    : `${top.p.name} is the strongest overall match among your selected models. You can tap WhatsApp for final installation guidance.`;

  return {
    winner: top.p.name,
    summary,
    points: [...new Set(points)].slice(0, 5),
    source: "smart",
  };
}

export async function compareWithGemini(
  products: CompareProduct[],
  question: string,
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const catalogText = products
    .map((p, i) => {
      const priceText =
        p.variants.length > 0
          ? p.variants.map((v) => `${v.label}: ₹${v.price}`).join(", ")
          : p.price != null
            ? `₹${p.price}`
            : "Call for quote";
      const specText = p.specs.map((s) => `${s.name}: ${s.value} ${s.unit}`.trim()).join("; ");
      return `${i + 1}. ${p.name} (${p.category})\n   Price: ${priceText}\n   Specs: ${specText || "Standard"}\n   Description: ${p.description}`;
    })
    .join("\n\n");

  const prompt = `You are a helpful, honest water purifier advisor for Kristelle Aqua RO Water Systems (Ahmedabad, India).
Compare ONLY the products listed below and answer the customer's question concisely in simple English. Do NOT invent specs or prices that are not listed.

Products:
${catalogText}

Customer question: ${question || "Which one is best overall and who should pick each option?"}

Reply strictly as valid JSON with keys:
- "winner": exact product name that best fits
- "summary": 1-2 short sentences explaining why
- "points": array of 3 to 5 concise bullet strings comparing price, capacity/fit, and who should choose each`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  const parsed = JSON.parse(text) as {
    winner?: string;
    summary?: string;
    points?: string[];
  };
  if (!parsed.winner || !parsed.summary || !Array.isArray(parsed.points))
    return null;
  return {
    winner: String(parsed.winner),
    summary: String(parsed.summary),
    points: parsed.points.map(String).slice(0, 5),
    source: "gemini" as const,
  };
}
