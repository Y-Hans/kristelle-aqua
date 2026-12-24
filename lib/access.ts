import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "./db";
import { Role } from "./common";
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
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 28800 },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(c) {
        await throttle("login", 10);
        const email = String(c.email).trim().toLowerCase();
        const u = await db.user.findFirst({
          where: { email, deletedAt: null },
        });
        if (!u || !(await compare(String(c.password), u.password))) return null;
        return { id: u.id + ":" + u.version, email: u.email, name: u.name };
      },
    }),
  ],
  callbacks: {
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
  return db.user.findFirst({
    where: { id, version: Number(v), deletedAt: null },
    select: { id: true, name: true, role: true, email: true },
  });
}
export async function guard(owner = false) {
  const u = await current();
  if (!u) redirect("/admin/login");
  if (owner && u.role !== Role.OWNER) notFound();
  return u;
}
