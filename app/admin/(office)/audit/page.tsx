import { guard } from "@/lib/access";
import { db } from "@/lib/db";
import Link from "next/link";
export default async function Audit({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await guard(true);
  const n = Math.max(1, parseInt((await searchParams).page || "1") || 1);
  const logs = await db.audit.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    skip: (n - 1) * 50,
  });
  return (
    <div className="stack wide">
      <div className="page-head">
        <div>
          <h1>Activity log</h1>
          <p className="page-sub">Who changed what &amp; when</p>
        </div>
      </div>
      {!logs.length && <p className="page-sub">No activity recorded yet.</p>}
      {logs.map((a) => (
        <details className="card" key={a.id}>
          <summary>
            {a.action} · {a.actor} ·{" "}
            {a.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
            IST
          </summary>
          {a.target}
          <pre className="whitespace-pre-wrap">
            {JSON.stringify(a.detail, null, 2)}
          </pre>
        </details>
      ))}
      <div className="row">
        {n > 1 && <Link href={"?page=" + (n - 1)}>Newer</Link>}
        {logs.length === 50 && <Link href={"?page=" + (n + 1)}>Older</Link>}
      </div>
    </div>
  );
}
