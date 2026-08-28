import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path: string) {
  return readFileSync(path, "utf8");
}

test("Domain has no framework or Infrastructure project dependency", () => {
  const project = read("backend/src/QRFlow.Domain/QRFlow.Domain.csproj");
  assert.equal(/ProjectReference|PackageReference/.test(project), false);
});

test("Application depends inward on Domain only", () => {
  const project = read("backend/src/QRFlow.Application/QRFlow.Application.csproj");
  assert.match(project, /QRFlow\.Domain/);
  assert.equal(/QRFlow\.Infrastructure|QRFlow\.Api/.test(project), false);
});

test("Infrastructure implements Application abstractions and never references API", () => {
  const project = read("backend/src/QRFlow.Infrastructure/QRFlow.Infrastructure.csproj");
  assert.match(project, /QRFlow\.Application/);
  assert.equal(/QRFlow\.Api/.test(project), false);
});

test("API remains the composition root", () => {
  const project = read("backend/src/QRFlow.Api/QRFlow.Api.csproj");
  assert.match(project, /QRFlow\.Application/);
  assert.match(project, /QRFlow\.Infrastructure/);
});
