import { db } from "./db";
export async function email(
  id: string,
  subject: string,
  text: string,
  retry = false,
) {
  const { ADMIN_EMAIL, RESEND_API_KEY, EMAIL_FROM } = process.env;
  const lock = { id, kind: "email", target: subject };
  if (retry) {
    const result = await db.reminderLog.updateMany({
      where: {
        id,
        sentAt: null,
        OR: [
          { error: { not: null } },
          { createdAt: { lt: new Date(Date.now() - 300000) } },
        ],
      },
      data: { error: null, createdAt: new Date() },
    });
    if (!result.count) return "Already sent or in progress";
  } else if (
    !(await db.reminderLog.createMany({ data: [lock], skipDuplicates: true }))
      .count
  )
    return "Already logged";
  let error: string | null = null;
  try {
    if (!RESEND_API_KEY || !EMAIL_FROM || !ADMIN_EMAIL)
      error = "Email is not configured.";
    else {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": id,
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: ADMIN_EMAIL,
          subject,
          text,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) error = "Email provider returned " + response.status;
    }
  } catch {
    error = "Email request failed.";
  }
  await db.reminderLog.update({
    where: { id },
    data: { sentAt: error ? null : new Date(), error },
  });
  return error || "Sent";
}
