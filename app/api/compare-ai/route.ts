import { z } from "zod";
import { db } from "@/lib/db";
import { throttle } from "@/lib/access";
import {
  buildSmartComparison,
  compareWithGemini,
  toCompareProduct,
} from "@/lib/compare";

const payload = z.object({
  slugs: z.array(z.string().min(1).max(120)).min(2).max(3),
  question: z.string().trim().max(400).default(""),
});

export async function POST(req: Request) {
  try {
    await throttle("compare-ai", 20);
    const body = payload.parse(await req.json());
    const unique = [...new Set(body.slugs)];
    const rows = await db.product.findMany({
      where: { slug: { in: unique }, deletedAt: null },
    });
    if (rows.length < 2) {
      return Response.json(
        { error: "Select at least 2 products to compare." },
        { status: 400 },
      );
    }
    const products = unique
      .map((s) => rows.find((r) => r.slug === s))
      .filter((r): r is NonNullable<typeof r> => !!r)
      .map(toCompareProduct);

    const ai = await compareWithGemini(products, body.question).catch(
      () => null,
    );
    return Response.json(ai ?? buildSmartComparison(products, body.question));
  } catch (e) {
    if (e instanceof z.ZodError) {
      return Response.json(
        { error: "Select 2 or 3 products to compare." },
        { status: 400 },
      );
    }
    const msg = e instanceof Error ? e.message : "Could not compare right now.";
    return Response.json(
      { error: msg.includes("Too many") ? msg : "Could not compare right now." },
      { status: msg.includes("Too many") ? 429 : 500 },
    );
  }
}
