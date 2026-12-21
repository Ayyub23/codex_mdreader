import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import os from "node:os";
import fs from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const pkg = require("../package.json");
const pnpm = process.env.npm_config_user_agent?.split(" ")[0].split("/")[1];
const info = {
  platform: os.platform(),
  release: os.release(),
  arch: os.arch(),
  node: process.versions.node,
  pnpm,
  git: execFileSync("git", ["--version"], { encoding: "utf8" }).trim(),
  electron: require("electron/package.json").version,
};
console.log(info);
assert.equal(info.platform, "win32");
assert.equal(info.arch, "x64");
assert.equal(info.node, "24.24.0");
assert.equal("pnpm@" + pnpm, pkg.packageManager);
assert.ok(fs.existsSync(require("electron")));
fs.mkdirSync("reports", { recursive: true });
fs.writeFileSync("reports/environment.json", JSON.stringify(info));
