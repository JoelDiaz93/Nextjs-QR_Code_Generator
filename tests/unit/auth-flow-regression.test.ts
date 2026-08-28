import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const authCard = readFileSync("src/features/auth/components/AuthCard.tsx", "utf8");
const loginPage = readFileSync("src/app/login/page.tsx", "utf8");
const registerPage = readFileSync("src/app/register/page.tsx", "utf8");

test("login and registration remain separate routes", () => {
  assert.match(loginPage, /mode="login"/);
  assert.match(registerPage, /mode="register"/);
});

test("successful authentication redirects to dashboard", () => {
  assert.match(authCard, /router\.replace\("\/dashboard"\)/);
  assert.match(authCard, /await signIn\(credentials\)/);
  assert.match(authCard, /await signUp\(credentials\)/);
});

test("registration requires password confirmation while login does not", () => {
  assert.match(authCard, /registering && \(/);
  assert.match(authCard, /auth-confirm-password/);
  assert.match(authCard, /validateRegistration/);
});
