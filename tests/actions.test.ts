import test from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";
import { Prisma } from "@prisma/client";

type LoadFn = (request: string, parent: unknown, isMain: boolean) => unknown;
const mod = Module as unknown as { _load: LoadFn };
const origLoad = mod._load;
mod._load = function (
  request: string,
  parent: unknown,
  isMain: boolean,
) {
  if (request === "next/headers") {
    return {
      headers: async () => new Headers({ "x-forwarded-for": "127.0.0.1" }),
      cookies: async () => ({ getAll: () => [], get: () => undefined }),
    };
  }
  if (request === "next/cache") {
    return { revalidatePath: () => {} };
  }
  return origLoad.call(this, request, parent, isMain);
};

const mockDb = {
  $transaction: async () => {
    throw new Prisma.PrismaClientKnownRequestError(
      "Can't reach database at postgresql://user:secret@host:5432/db with Bearer tok123",
      { code: "P2028", clientVersion: "6.19.3" },
    );
  },
  rate: {
    async upsert() {
      return { key: "k", hits: 1 };
    },
  },
  user: {
    async findFirst() {
      return null;
    },
  },
};

(globalThis as unknown as { db: typeof mockDb }).db = mockDb;
process.env.AUTH_SECRET = "test-auth-secret";

const { submit } = require("../lib/actions") as typeof import("../lib/actions");

test("submit logs unexpected errors safely with name, code, and redacted message without PII", async () => {
  const logged: unknown[][] = [];
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    logged.push(args);
  };

  try {
    const form = new FormData();
    form.set("action", "booking");
    form.set("key", "11111111-1111-4111-8111-111111111111");
    form.set("name", "Secret Customer Name");
    form.set("phone", "9876543210");
    form.set("address", "123 Secret Street");

    const res = await submit(form);
    assert.deepEqual(res, {
      error: "Could not save. Check your details and try again.",
    });

    assert.equal(logged.length, 1);
    const [label, payload] = logged[0] as [
      string,
      { action: string; name: string; code?: string; message: string },
    ];
    assert.equal(label, "submit unexpected error");
    assert.equal(payload.action, "booking");
    assert.equal(payload.name, "PrismaClientKnownRequestError");
    assert.equal(payload.code, "P2028");
    assert.ok(!payload.message.includes("secret@host"));
    assert.ok(!payload.message.includes("tok123"));
    assert.ok(payload.message.includes("postgresql://[redacted]"));
    assert.ok(payload.message.includes("Bearer [redacted]"));

    const serialized = JSON.stringify(payload);
    assert.ok(!serialized.includes("Secret Customer Name"));
    assert.ok(!serialized.includes("9876543210"));
    assert.ok(!serialized.includes("123 Secret Street"));
  } finally {
    console.error = origError;
  }
});

test("submit preserves ZodError and InputError responses without triggering unexpected error log", async () => {
  const logged: unknown[][] = [];
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    logged.push(args);
  };

  try {
    const form = new FormData();
    form.set("action", "booking");
    form.set("key", "not-a-uuid");

    const res = await submit(form);
    assert.ok(res.error);
    assert.notEqual(res.error, "Could not save. Check your details and try again.");
    assert.equal(logged.length, 0);
  } finally {
    console.error = origError;
  }
});
