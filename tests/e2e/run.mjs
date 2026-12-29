import { tabTests } from "./tabs.mjs";
import { _electron } from "playwright";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const dir = mkdtempSync(path.join(tmpdir(), "mdreader-"));
const exe = process.argv[2];
const records = [];
const pass = (id) => {
  records.push(id);
  console.log(id, "PASS");
};
mkdirSync("reports", { recursive: true });
async function launch(file, recover = false) {
  const app = await _electron.launch({
    executablePath: exe,
    args: [...(exe ? ["--user-data-dir=" + dir] : ["."]), ...(file ? [path.resolve(file)] : [])],
    env: { ...process.env, MDR_TEST_DIR: dir, MDR_RECOVER: recover ? "1" : "0" },
    timeout: 30000,
  });
  const p = await app.firstWindow();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (err) => console.log("pageerror", err.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") console.log("console", msg.text().slice(0, 220));
  });
  return { app, p };
}
const { app, p } = await launch();
try {
  await p.locator(".cm-editor").waitFor();
  await p.locator(".block table").waitFor();
  await p.locator(".list button").first().waitFor();
  await p.screenshot({ path: "reports/start.png", scale: "css" });
  pass("TEST-001");
  await p.locator(".block h2").first().click();
  await p.getByText("## 从一份笔记开始", { exact: false }).first().waitFor();
  pass("TEST-002");
  await p.keyboard.press("Control+2");
  await p.locator(".cm-lineNumbers").waitFor();
  await p.keyboard.insertText("撤销测试");
  await p.keyboard.press("Control+3");
  await p.keyboard.press("Control+z");
  await p.keyboard.press("Control+1");
  await p.keyboard.press("Control+2");
  assert.equal(await p.locator("footer .changed").count(), 0);
  await p.keyboard.press("Control+/");
  await p.locator(".instant").waitFor();
  pass("TEST-003");
  await p.keyboard.press("Control+3");
  const f = p.frameLocator("iframe");
  await f.locator("h1").waitFor();
  await f.locator(".katex").first().waitFor();
  await f.locator(".diagram svg").first().waitFor();
  await p.screenshot({ path: "reports/split.png", scale: "css" });
  pass("TEST-021");
  await p.keyboard.press("Control+n");
  await p.locator(".tab.selected").filter({ hasText: "未命名" }).waitFor();
  await p.keyboard.insertText("# 中文标题\n\n测试 **文本**");
  await p.keyboard.press("Control+3");
  await f.getByText("中文标题").waitFor();
  pass("TEST-022");
  const target = path.join(dir, "笔记.md");
  const saveTo = async (file) =>
    app.evaluate(({ dialog }, file) => {
      dialog.showSaveDialogSync = () => file;
    }, file);
  await saveTo(target);
  await p.keyboard.press("Control+s");
  await p.locator("footer").filter({ hasText: "已保存" }).waitFor();
  assert.equal(readFileSync(target, "utf8"), "# 中文标题\n\n测试 **文本**");
  pass("TEST-006");
  await (await import("./colors.mjs")).colors(p, app, path.join(dir, "colors.json"), pass);
  await p.keyboard.press("Control+f");
  await p.locator(".cm-search").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("[title^=主题]").click();
  await p.getByRole("button", { name: "深色", exact: true }).click();
  await p.locator(".dark").waitFor();
  await p.locator(".list button").first().click();
  pass("TEST-010");
  for (const ext of ["html", "pdf"]) {
    const out = path.join(dir, "导出." + ext);
    await saveTo(out);
    await p.locator("[title=更多]").click();
    await p.getByText("导出 " + ext.toUpperCase()).click();
    for (let i = 0; i < 80 && !existsSync(out); i++) await new Promise((r) => setTimeout(r, 150));
    assert.ok(readFileSync(out).length > 500);
  }
  pass("TEST-011");
  const open = async (file) => {
    await app.evaluate(({ dialog }, file) => {
      dialog.showOpenDialogSync = () => [file];
    }, path.resolve(file));
    await p.keyboard.press("Control+o");
  };
  await open("examples/网页.html");
  await f.getByText("窗边的绿意").waitFor();
  await p.waitForFunction(
    () => document.querySelector("iframe").contentDocument.querySelector("img")?.naturalWidth > 0,
  );
  assert.equal(
    await f.locator("body").evaluate((b) => getComputedStyle(b).backgroundColor),
    "rgb(237, 244, 239)",
  );
  pass("TEST-023");
  await p.keyboard.press("Control+a");
  await p.keyboard.insertText(
    '<h1>安全测试</h1><script>document.body.remove()</script><img src=x onerror="alert(1)">',
  );
  await f.getByText("安全测试").waitFor();
  assert.equal(await f.locator("script,[onerror]").count(), 0);
  await p.waitForTimeout(700);
  assert.ok(readFileSync(path.join(dir, "draft.json"), "utf8").includes("安全测试"));
  pass("TEST-007");
  await p.locator("[title^=主题]").click();
  await p.getByRole("button", { name: "暖色阅读", exact: true }).click();
  await p.getByTitle("主题 · 暖色阅读").waitFor();
  await p.keyboard.press("Control+=");
  await p.getByText("110%", { exact: true }).waitFor();
  await app.evaluate(({ dialog }) => {
    dialog.showMessageBoxSync = () => 1;
  });
  const versions = await app.evaluate(() => ({
    electron: process.versions.electron,
    chromium: process.versions.chrome,
  }));
  writeFileSync(exe ? "reports/packed.json" : "reports/e2e.json", JSON.stringify({ records, versions }));
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 500));
  await p.screenshot({ path: "reports/error.png" });
  throw e;
} finally {
  await app.evaluate(({ app }) => app.exit(0)).catch(() => {});
  await app.close().catch(() => {});
}
if (!exe) {
  const next = await launch(undefined, true);
  try {
    await next.p.locator("footer .changed").waitFor();
    await next.p.frameLocator("iframe").getByText("安全测试").waitFor();
    await next.p.getByTitle("主题 · 暖色阅读").waitFor();
    await next.p.getByText("100%", { exact: true }).waitFor();
    pass("TEST-405");
    pass("TEST-012");
    const result = JSON.parse(readFileSync("reports/e2e.json", "utf8"));
    writeFileSync("reports/e2e.json", JSON.stringify({ ...result, records }));
  } finally {
    await next.app.evaluate(({ app }) => app.exit(0)).catch(() => {});
    await next.app.close().catch(() => {});
  }
}
await tabTests(exe, pass);
const { updates } = await import("./updates.mjs");
await updates(exe, pass);
const summary = exe ? "reports/packed.json" : "reports/e2e.json";
writeFileSync(summary, JSON.stringify({ ...JSON.parse(readFileSync(summary, "utf8")), records }));
