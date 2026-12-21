import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const read = (f) => JSON.parse(fs.readFileSync("reports/" + f + ".json", "utf8"));
const unit = read("unit"),
  ui = read("e2e");
assert.ok(unit.success && ui.records.includes("TEST-012"));
const cases = unit.testResults.flatMap((s) =>
  s.assertionResults.map((a) => ({ id: a.title.split(" ")[0], status: a.status })),
);
for (const id of ui.records) cases.push({ id, status: "passed" });
fs.mkdirSync("docs/machine", { recursive: true });
for (const [name, data] of Object.entries({
  environment: { ...read("environment"), ...ui.versions },
  "test-results": {
    revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    date: new Date().toISOString(),
    cases,
  },
}))
  fs.writeFileSync("docs/machine/" + name + ".json", JSON.stringify(data, null, 2) + "\n");
