import { _electron } from "playwright";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
export async function tabTests(exe, pass) {
  const dir = mkdtempSync(path.join(tmpdir(), "mdr-windows-"));
  const profile = path.join(dir, "profile");
  mkdirSync(profile);
  const sample = path.resolve("examples/公式.md");
  const files = ["甲", "乙"].map((folder, index) => {
    const root = path.join(dir, folder);
    mkdirSync(root);
    const file = path.join(root, "笔记.md");
    writeFileSync(file, "# " + folder + "\n\n![图](图.svg)\n\n" + "测试内容\n\n".repeat(80));
    writeFileSync(
      path.join(root, "图.svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + (50 + index) + '" height="30"></svg>',
    );
    return file;
  });
  async function start(args = []) {
    const app = await _electron.launch({
      executablePath: exe,
      args: [...(exe ? ["--user-data-dir=" + profile] : ["."]), ...args],
      env: { ...process.env, MDR_TEST_DIR: profile, MDR_RECOVER: "1" },
    });
    const p = await app.firstWindow();
    watch(p);
    await p.locator(".cm-editor").waitFor();
    return { app, p };
  }
  function watch(p) {
    p.setDefaultTimeout(12000);
    p.on("pageerror", (err) => console.log("pageerror", err.message));
  }
  const tab = (p, f) => p.locator("[role=tab]").filter({ hasText: path.basename(f) });
  const active = (p, file) =>
    p.locator('.selected [role=tab][title="' + file.replaceAll("\\", "\\\\") + '"]');
  const press = (p, key) => p.keyboard.press("Control+" + key);
  const showImage = async (p, width) => {
    await press(p, "3");
    await p.waitForFunction(
      (n) => document.querySelector("iframe")?.contentDocument?.querySelector("img")?.naturalWidth === n,
      width,
      { timeout: 12000 },
    );
  };
  const kill = async (app) => {
    await app.evaluate(({ app }) => app.exit(0)).catch(() => {});
    await app.close().catch(() => {});
  };
  let { app, p } = await start([...files, sample]);
  try {
    await p.locator(".block .mfrac").first().waitFor();
    assert.equal(await p.getByRole("tab").count(), 3);
    await press(p, "3");
    await p.frameLocator("iframe").locator(".katex-display .mfrac").first().waitFor();
    await p.screenshot({ path: "reports/formulas.png", scale: "css" });
    for (const ext of ["html", "pdf"]) {
      const file = path.join(dir, "公式." + ext);
      await app.evaluate(({ dialog }, f) => {
        dialog.showSaveDialogSync = () => f;
      }, file);
      await p.locator('[title="更多"]').click();
      await p.getByText("导出 " + ext.toUpperCase()).click();
      for (let i = 0; i < 100 && !existsSync(file); i++) await p.waitForTimeout(120);
      const bytes = readFileSync(file);
      if (ext === "html") assert.ok(bytes.toString().includes("mfrac"));
      else assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
    }
    pass("TEST-206");
    await press(p, "Tab");
    await active(p, files[0]).waitFor();
    await showImage(p, 50);
    await press(p, "Tab");
    await active(p, files[1]).waitFor();
    await showImage(p, 51);
    await press(p, "Shift+Tab");
    await active(p, files[0]).waitFor();
    await p.keyboard.press("Control+Home");
    await p.keyboard.insertText("移动前");
    await p.locator("footer .changed").waitFor();
    pass("TEST-207");
    const target = app.waitForEvent("window", { timeout: 15000 });
    await p.locator(".detach").click();
    const q = await target;
    watch(q);
    await active(q, files[0]).waitFor();
    await active(p, files[1]).waitFor();
    await q.locator("footer .changed").waitFor();
    await q.bringToFront();
    await press(q, "z");
    await q.locator("footer .changed").waitFor({ state: "hidden" });
    await showImage(q, 50);
    await q.locator(".cm-scroller").evaluate((el) => {
      el.scrollTop = 500;
    });
    await q.waitForTimeout(200);
    await p.bringToFront();
    await app.evaluate(({ dialog }, f) => {
      dialog.showOpenDialogSync = () => [f];
    }, files[0]);
    await press(p, "o");
    await q.waitForFunction(() => document.hasFocus(), null, { timeout: 8000 });
    assert.equal(await tab(p, files[0]).count(), 1);
    assert.equal(await q.getByRole("tab").count(), 1);
    pass("TEST-208");
    await press(q, "t");
    await q.locator(".selected").filter({ hasText: "未命名" }).waitFor();
    await q.keyboard.insertText("甲草稿");
    await press(q, "t");
    await q.locator("[role=tab]").nth(2).waitFor();
    await q.keyboard.insertText("乙草稿");
    await q.waitForTimeout(600);
    const draft = JSON.parse(readFileSync(path.join(profile, "draft.json"), "utf8"));
    assert.deepEqual(
      draft.docs.map((d) => d.text),
      ["甲草稿", "乙草稿"],
    );
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBoxSync = () => 0;
      dialog.showSaveDialogSync = () => undefined;
    });
    await press(q, "q");
    await q.waitForTimeout(200);
    assert.equal(await q.getByRole("tab").count(), 3);
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBoxSync = () => 2;
    });
    await press(q, "w");
    await q.waitForTimeout(200);
    assert.equal(await q.getByRole("tab").count(), 3);
    pass("TEST-209");
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBoxSync = () => 1;
    });
    const closed = app.waitForEvent("close", { timeout: 14000 });
    await press(q, "q").catch(() => {});
    await closed;
    assert.ok(!existsSync(path.join(profile, "draft.json")));
    const saved = JSON.parse(readFileSync(path.join(profile, "session.json"), "utf8"));
    assert.equal(saved.length, 3);
    assert.ok(saved.find((d) => d.path === files[0]).top > 100);
    ({ app, p } = await start());
    assert.equal(app.windows().length, 1);
    assert.equal(await p.getByRole("tab").count(), 3);
    await tab(p, files[0]).last().click();
    await active(p, files[0]).waitFor();
    await p.waitForFunction(() => document.querySelector(".cm-scroller").scrollTop > 100, null, {
      timeout: 4000,
    });
    pass("TEST-210");
    // Deliver the same argv event used by Explorer without changing file associations.
    const another = path.join(dir, "追加.md");
    writeFileSync(another, "# 来自资源管理器");
    const spawned = app.waitForEvent("window", { timeout: 15000 });
    await press(p, "Shift+n");
    const extra = await spawned;
    watch(extra);
    await extra.locator(".cm-editor").waitFor();
    await extra.bringToFront();
    await extra.waitForFunction(() => document.hasFocus(), null, { timeout: 5000 });
    await app.evaluate(({ app }, file) => {
      app.emit("second-instance", {}, ["MDReader.exe", file], process.cwd());
    }, another);
    await active(extra, another).waitFor();
    await press(extra, "2");
    await extra.keyboard.insertText("不应丢失");
    await extra.locator("footer .changed").waitFor();
    await app.evaluate(({ BrowserWindow }) => {
      const original = BrowserWindow.prototype.loadFile;
      BrowserWindow.prototype.loadFile = function () {
        BrowserWindow.prototype.loadFile = original;
        return Promise.reject(new Error("simulated failure"));
      };
    });
    await extra.locator(".detach").click();
    await extra.locator("output").filter({ hasText: "文档已保留" }).waitFor();
    await extra.locator("footer .changed").waitFor();
    assert.ok((await extra.locator(".cm-content").innerText()).includes("不应丢失"));
    pass("TEST-211");
    await press(extra, "t");
    await extra.locator("[role=tab]").nth(2).waitFor();
    await extra.keyboard.insertText("尚未保存");
    await extra.locator("footer .changed").waitFor();
    await app.evaluate(
      ({ dialog }, file) => {
        dialog.showMessageBoxSync = () => 0;
        dialog.showSaveDialogSync = () => file;
      },
      path.join(dir, "不存在的目录", "无法保存.md"),
    );
    await press(extra, "q");
    await extra.locator("output").filter({ hasText: "ENOENT" }).waitFor();
    assert.ok(readFileSync(another, "utf8").includes("不应丢失"));
    assert.equal(await extra.locator(".tab i").count(), 1);
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBoxSync = () => 1;
    });
    const done = extra.waitForEvent("close");
    await extra.close({ runBeforeUnload: true });
    await done;
    assert.equal(await p.getByRole("tab").count(), 3);
    pass("TEST-212");
  } catch (err) {
    for (const [i, w] of app.windows().entries())
      await w
        .screenshot({ path: "reports/tabs-error" + i + ".png", scale: "css", timeout: 3000 })
        .catch(() => {});
    throw err;
  } finally {
    await kill(app);
  }
}
