import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
fs.mkdirSync("reports", { recursive: true });
const root = process.cwd(),
  dir = fs.mkdtempSync(path.join(root, "reports", "mdr-"));
const revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const steps = [],
  name = "MDReader-Windows-x64.zip";
const report = {
  revision,
  date: new Date().toISOString(),
  platform: os.release(),
  steps,
  success: false,
};
function run(command, cwd = dir) {
  const start = Date.now();
  console.log(">", command);
  const r = spawnSync(command, { cwd, shell: true, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || "");
  const tail = out
    .replaceAll(dir, "<work>")
    .replaceAll(root, "<source>")
    .replaceAll(os.homedir(), "<home>")
    .replace(/\x1B\[[0-9;]*m/g, "")
    .slice(-800);
  steps.push({
    command: command.replaceAll(dir, "<work>").replaceAll(root, "<source>"),
    ms: Date.now() - start,
    code: r.status,
    tail,
  });
  console.log(tail.slice(-220));
  if (r.status !== 0) throw Error(tail);
}
const hash = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
fs.mkdirSync("reports", { recursive: true });
try {
  run('git clone --no-hardlinks --quiet . "' + dir + '"', root);
  run("git checkout --quiet --detach " + revision);
  run("pnpm.cmd install --frozen-lockfile --prefer-offline");
  run("pnpm.cmd run verify");
  report.environment = JSON.parse(fs.readFileSync(path.join(dir, "reports/environment.json")));
  run("pnpm.cmd exec electron-builder --win --x64");
  const zip = path.join(dir, "release/v0.4.0", name);
  report.sha256 = hash(zip);
  if (fs.existsSync("release/v0.4.0/" + name))
    report.identical = report.sha256 === hash("release/v0.4.0/" + name);
  run("tar.exe -xf release/v0.4.0/" + name + " -C release");
  run('node tests/e2e/run.mjs "' + path.join(dir, "release", "MDReader.exe") + '"');
  report.success = true;
  console.log("TEST-008 PASS", report.sha256);
} finally {
  fs.writeFileSync("reports/reproduce.json", JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(
    "reports/reproduce.md",
    "# 独立复现报告\n\n" +
      revision +
      " · " +
      report.date +
      " · " +
      (report.success ? "通过" : "失败") +
      "\n\n" +
      steps
        .map(
          (s) =>
            "## " +
            s.command +
            "\n\n退出码 " +
            s.code +
            " · " +
            s.ms +
            " ms\n\n~~~text\n" +
            s.tail +
            "\n~~~",
        )
        .join("\n\n") +
      "\n\nSHA-256 " +
      (report.sha256 || "未生成") +
      "\n\n字节一致性 " +
      (report.identical ?? "未比较") +
      "\n",
  );
  console.log("复现工作目录", dir);
}
