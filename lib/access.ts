import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { db } from "./db";
import { Role, phone as normPhone } from "./common";
import { headers } from "next/headers";
import { createHmac } from "node:crypto";
import { notFound, redirect } from "next/navigation";

export class InputError extends Error {}
export function ensure(value: unknown, message: string): asserts value {
  if (!value) throw new InputError(message);
}
export async function throttle(scope: string, max = 12) {
  const h = await headers();
  const ip = (
    h.get(process.env.TRUSTED_IP_HEADER || "x-forwarded-for") || "local"
  )
    .split(",")
    .at(-1)!
    .trim();
  const key = createHmac("sha256", process.env.AUTH_SECRET!)
    .update(scope + ":" + ip + ":" + Math.floor(Date.now() / 600000))
    .digest("hex");
  const rate = await db.rate.upsert({
    where: { key },
    create: { key },
    update: { hits: { increment: 1 } },
  });
  ensure(
    rate.hits <= max,
    "Too many attempts. Please wait ten minutes or call us.",
  );
}

export const googleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

const providers = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(c) {
      await throttle("login", 10);
      const raw = String(c.email ?? "").trim();
      const digits = normPhone(raw);
      const isPhone = /^\d{10}$/.test(digits);
      const u = await db.user.findFirst({
        where: isPhone
          ? { phone: digits, deletedAt: null }
          : { email: raw.toLowerCase(), deletedAt: null },
      });
      if (!u || !u.password || !(await compare(String(c.password), u.password)))
        return null;
      return { id: u.id + ":" + u.version, email: u.email, name: u.name };
    },
  }),
  ...(googleEnabled
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID!,
          clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 28800 },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;
      const existing = await db.user.findUnique({ where: { email } });
      if (existing) {
        if (existing.deletedAt) return false;
        user.id = existing.id + ":" + existing.version;
        user.name = existing.name;
        return true;
      }
      const created = await db.user.create({
        data: {
          email,
          name: user.name?.trim() || email.split("@")[0],
          role: Role.CUSTOMER,
          provider: "google",
        },
      });
      user.id = created.id + ":" + created.version;
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      return session;
    },
  },
});

export async function current() {
  const s = await auth();
  if (!s?.user?.id) return null;
  const [id, v] = s.user.id.split(":");
  if (!id || !Number.isFinite(Number(v))) return null;
  return db.user.findFirst({
    where: { id, version: Number(v), deletedAt: null },
    select: {
      id: true,
      name: true,
      role: true,
      email: true,
      phone: true,
      customerId: true,
      pendingPhone: true,
      provider: true,
    },
  });
}

export async function guard(owner = false) {
  const u = await current();
  if (!u) redirect("/login");
  if (u.role === Role.CUSTOMER) redirect("/my-account");
  if (owner && u.role !== Role.OWNER) notFound();
  return u;
}

export async function guardCustomer() {
  const u = await current();
  if (!u) redirect("/login");
  if (u.role !== Role.CUSTOMER) redirect("/admin");
  return u;
}
