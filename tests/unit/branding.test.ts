import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const rootFiles = ["README.md", "compose.yml", "package.json"];

test("project-facing files use the QRFlow identity", () => {
  for (const file of rootFiles) {
    const content = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
    assert.equal(/Nextjs-QR_Code_Generator|create-next-app/i.test(content), false, `${file} contains legacy branding`);
  }
});
