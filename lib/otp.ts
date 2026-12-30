import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { ensure } from "./access";

const TTL_MS = 5 * 60 * 1000;
const COOLDOWN_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

function hashOtp(userId: string, phone: string, code: string) {
  return createHmac("sha256", process.env.AUTH_SECRET || "dev-otp-secret")
    .update(`${userId}:${phone}:${code}`)
    .digest("hex");
}

export function smsProviderConfigured() {
  return Boolean(
    (process.env.SMSCHEF_SECRET && process.env.SMSCHEF_DEVICE_ID) ||
      (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) ||
      (process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM),
  );
}

async function deliverSms(phone: string, code: string): Promise<"sms" | "dev"> {
  const {
    SMSCHEF_SECRET,
    SMSCHEF_DEVICE_ID,
    SMSCHEF_SIM,
    SMSCHEF_API_URL,
    MSG91_AUTH_KEY,
    MSG91_TEMPLATE_ID,
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN,
    TWILIO_FROM,
  } = process.env;

  if (SMSCHEF_SECRET && SMSCHEF_DEVICE_ID) {
    const endpoint =
      SMSCHEF_API_URL || "https://www.cloud.smschef.com/api/send/sms";
    const params = new URLSearchParams({
      secret: SMSCHEF_SECRET,
      mode: "devices",
      device: SMSCHEF_DEVICE_ID,
      sim: SMSCHEF_SIM || "1",
      priority: "1",
      phone: "+91" + phone,
      message: `Your Kristelle Aqua verification code is ${code}. Valid for 5 minutes.`,
    });
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(10000),
    });
    const body = (await res.json().catch(() => null)) as {
      status?: number;
    } | null;
    ensure(
      res.ok && (!body || body.status === undefined || body.status === 200),
      "Could not send OTP via SMS gateway. Check the Android device is online.",
    );
    return "sms";
  }

  if (MSG91_AUTH_KEY && MSG91_TEMPLATE_ID) {
    const res = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        authkey: MSG91_AUTH_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        template_id: MSG91_TEMPLATE_ID,
        mobile: "91" + phone,
        otp: code,
      }),
      signal: AbortSignal.timeout(10000),
    });
    ensure(res.ok, "Could not send OTP SMS. Please try again shortly.");
    return "sms";
  }

  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_FROM) {
    const auth = Buffer.from(
      `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`,
    ).toString("base64");
    const params = new URLSearchParams({
      To: "+91" + phone,
      From: TWILIO_FROM,
      Body: `Your Kristelle Aqua verification code is ${code}. Valid for 5 minutes.`,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(TWILIO_ACCOUNT_SID)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: "Basic " + auth,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
        signal: AbortSignal.timeout(10000),
      },
    );
    ensure(res.ok, "Could not send OTP SMS. Please try again shortly.");
    return "sms";
  }

  ensure(
    process.env.NODE_ENV !== "production",
    "SMS OTP service is not configured yet. Please contact support.",
  );
  console.log(`[DEV OTP] +91 ${phone} -> ${code}`);
  return "dev";
}

export async function issueOtp(userId: string, phone: string) {
  const recent = await db.otpChallenge.findFirst({
    where: {
      userId,
      phone,
      createdAt: { gt: new Date(Date.now() - COOLDOWN_MS) },
    },
    orderBy: { createdAt: "desc" },
  });
  ensure(!recent, "Please wait 30 seconds before requesting another OTP.");

  const code = String(randomInt(100000, 1000000));
  const challenge = await db.otpChallenge.create({
    data: {
      userId,
      phone,
      codeHash: hashOtp(userId, phone, code),
      expiresAt: new Date(Date.now() + TTL_MS),
    },
  });

  const mode = await deliverSms(phone, code).catch(async (e) => {
    await db.otpChallenge.delete({ where: { id: challenge.id } }).catch(() => {});
    throw e;
  });
  return { mode };
}

export async function verifyOtp(userId: string, phone: string, code: string) {
  const clean = code.trim();
  ensure(/^\d{6}$/.test(clean), "Enter the 6-digit OTP code.");

  const challenge = await db.otpChallenge.findFirst({
    where: {
      userId,
      phone,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });
  ensure(challenge, "OTP expired or not found. Please request a new one.");
  ensure(
    challenge.attempts < MAX_ATTEMPTS,
    "Too many wrong attempts. Request a new OTP.",
  );

  const expected = Buffer.from(challenge.codeHash, "hex");
  const actual = Buffer.from(hashOtp(userId, phone, clean), "hex");
  const match =
    expected.length === actual.length && timingSafeEqual(expected, actual);

  if (!match) {
    await db.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    ensure(false, "Incorrect OTP. Please check and try again.");
  }

  await db.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });
}
