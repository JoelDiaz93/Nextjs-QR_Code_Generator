import assert from "node:assert/strict";
import test from "node:test";
import { normalizeEmail, validateRegistration } from "../../src/features/auth/domain/auth-validation.ts";

test("email normalization is deterministic", () => {
  assert.equal(normalizeEmail("  User@QRFlow.DEV "), "user@qrflow.dev");
});

test("registration rejects mismatched passwords", () => {
  assert.equal(
    validateRegistration({ email: "user@qrflow.dev", password: "password1", confirmPassword: "password2" }),
    "PASSWORD_MISMATCH",
  );
});

test("registration accepts a valid form", () => {
  assert.equal(
    validateRegistration({ email: "user@qrflow.dev", password: "password1", confirmPassword: "password1" }),
    null,
  );
});
