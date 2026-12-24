import { digest } from "@/lib/reminders";
import { timingSafeEqual } from "node:crypto";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const expected = Buffer.from("Bearer " + process.env.CRON_SECRET),
    actual = Buffer.from(req.headers.get("authorization") || "");
  if (
    !process.env.CRON_SECRET ||
    expected.length !== actual.length ||
    !timingSafeEqual(expected, actual)
  )
    return new Response("Unauthorized", { status: 401 });
  const status = await digest(true);
  return Response.json(
    { status },
    {
      status: [
        "Sent",
        "Already sent or in progress",
        "Already logged",
      ].includes(status)
        ? 200
        : 503,
    },
  );
}
