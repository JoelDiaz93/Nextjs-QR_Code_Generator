import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

function read(path: string) {
  return readFileSync(path, "utf8");
}

test("production does not ship a fallback JWT signing secret", () => {
  const appSettings = read("backend/src/QRFlow.Api/appsettings.json");
  assert.equal(/\"Secret\"\s*:/.test(appSettings), false);
});

test("public API URL uses a statically analyzable Next.js environment reference", () => {
  const envConfig = read("src/shared/config/env.ts");

  assert.match(
    envConfig,
    /process\.env\.NEXT_PUBLIC_API_URL/,
  );

  assert.doesNotMatch(
    envConfig,
    /process\.env\s*\[\s*name\s*\]/,
  );
});

test("database bootstrap is development-only and cloud supports migrations", () => {
  const program = read("backend/src/QRFlow.Api/Program.cs");
  assert.match(program, /Database:Initialization/);
  assert.match(program, /EnsureCreated/);
  assert.match(program, /MigrateAsync/);
  assert.match(program, /restricted to Development/);
});

test("API container drops root privileges", () => {
  const dockerfile = read("backend/src/QRFlow.Api/Dockerfile");
  assert.match(dockerfile, /USER \$APP_UID/);
});

test("production frontend requires an explicit public API URL", () => {
  const envConfig = read("src/shared/config/env.ts");
  assert.match(envConfig, /NODE_ENV === \"production\"/);
  assert.match(envConfig, /NEXT_PUBLIC_API_URL/);
});

test("frontend emits baseline security headers", () => {
  const nextConfig = read("next.config.mjs");
  assert.match(nextConfig, /X-Content-Type-Options/);
  assert.match(nextConfig, /X-Frame-Options/);
  assert.match(nextConfig, /Referrer-Policy/);
});

test("free-tier deployment automation is present", () => {
  for (const file of [
    ".github/workflows/frontend-ci.yml",
    ".github/workflows/backend-ci.yml",
    ".github/workflows/container-publish.yml",
    ".github/workflows/azure-deploy.yml",
    "scripts/azure-bootstrap.ps1",
    "scripts/create-initial-migration.ps1",
  ]) {
    assert.equal(existsSync(file), true, `${file} is missing`);
  }
});

test("EF migration scripts clean stale build metadata, restore explicitly, and fail on Docker errors", () => {
  for (const file of [
    "scripts/create-initial-migration.ps1",
    "scripts/create-migration.ps1",
  ]) {
    const script = read(file);
    assert.match(script, /find src tests -type d/);
    assert.match(script, /dotnet restore QRFlow\.slnx --force --no-cache/);
    assert.match(script, /--tool-path \/tmp\/qrflow-tools/);
    assert.match(script, /\/tmp\/qrflow-tools\/dotnet-ef/);
    assert.match(script, /dotnet build src\/QRFlow\.Api\/QRFlow\.Api\.csproj/);
    assert.match(script, /--no-build/);
    assert.match(script, /\$LASTEXITCODE/);
  }
});
