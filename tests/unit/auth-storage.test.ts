import assert from "node:assert/strict";
import test from "node:test";
import { parseSession, serializeSession } from "../../src/features/auth/services/auth-storage.ts";
import type { AuthSession } from "../../src/features/auth/types/auth.ts";

const session: AuthSession = {
  accessToken: "jwt-token",
  email: "user@qrflow.dev",
  expiresAt: "2030-01-01T00:00:00.000Z",
};

test("session serialization round-trips valid authentication data", () => {
  const serialized = serializeSession(session);
  assert.deepEqual(parseSession(serialized, Date.parse("2029-01-01T00:00:00.000Z")), session);
});

test("expired authentication sessions are rejected", () => {
  const serialized = serializeSession(session);
  assert.equal(parseSession(serialized, Date.parse("2031-01-01T00:00:00.000Z")), null);
});

test("malformed authentication storage is rejected safely", () => {
  assert.equal(parseSession("not-json"), null);
  assert.equal(parseSession(JSON.stringify({ accessToken: "token" })), null);
});
