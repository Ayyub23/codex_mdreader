import { _electron } from "playwright";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
export async function updates(exe, pass) {
  const root = mkdtempSync(path.join(tmpdir(), "md3-")),
    profile = path.join(root, "profile");
  mkdirSync(profile);
  mkdirSync(path.join(root, "子目录"));
  const a = path.join(root, "笔记.md"),
    b = path.join(root, "子目录", "乙.MARKDOWN");
  writeFileSync(a, "# 入口\n\n正文");
  writeFileSync(b, "# 子文档\n\n内容");
  const app = await _electron.launch({
    executablePath: exe,
    args: [...(exe ? ["--user-data-dir=" + profile] : ["."]), a],
    env: { ...process.env, MDR_TEST_DIR: profile },
  });
  const p = await app.firstWindow();
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => console.log(String(e)));
  async function drag(page, x, y, esc = false) {
    const tab = await page.locator(".selected [role=tab]").boundingBox();
    await page.mouse.move(tab.x + 20, tab.y + 10);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 5 });
    if (esc) await page.keyboard.press("Escape");
    await page.mouse.up().catch(() => {});
  }
  try {
    await p.locator(".cm-editor").waitFor();
    await p.getByRole("button", { name: "文件", exact: true }).click();
    await p.locator(".tree button").filter({ hasText: "子目录" }).click();
    await p.locator(".tree button").filter({ hasText: "乙.MARKDOWN" }).waitFor();
    await p.getByPlaceholder("搜索文件名").fill("乙");
    await p.locator(".tree button").filter({ hasText: "子目录\\乙" }).click();
    await p.locator(".selected").filter({ hasText: "乙." }).waitFor();
    pass("TEST-301");
    await p.getByTitle("上级目录").click();
    await p.locator(".tree button").filter({ hasText: "笔记.md" }).click();
    await p.locator(".selected").filter({ hasText: "笔记.md" }).waitFor();
    assert.equal(await p.getByRole("tab").count(), 2);
    await p.keyboard.press("Control+2");
    await p.keyboard.insertText("未保存");
    await p.locator("footer .changed").waitFor();
    await p.screenshot({ path: "reports/tree.png" });
    await p.keyboard.press("Control+=");
    await p.getByText("110%", { exact: true }).waitFor();
    const opened = app.waitForEvent("window");
    await drag(p, -25, 180);
    const q = await opened;
    q.setDefaultTimeout(12000);
    await q.locator("footer .changed").waitFor();
    await q.getByText("110%", { exact: true }).waitFor();
    await p.getByText("100%", { exact: true }).waitFor();
    await q.locator("[title^=主题]").click();
    await q.getByText("绿豆沙色", { exact: true }).click();
    await p.getByTitle("主题 · 绿豆沙色").waitFor();
    await app.evaluate(({ BrowserWindow }) => {
      const wins = BrowserWindow.getAllWindows().sort((a, b) => a.id - b.id);
      wins[0].setBounds({ x: 0, y: 0, width: 800, height: 590 });
      wins[1].setBounds({ x: 350, y: 110, width: 800, height: 590 });
    });
    await q.bringToFront();
    await drag(q, 300, 260);
    await q.locator(".moving").waitFor({ state: "hidden" });
    await drag(q, -120, 120, true);
    assert.equal(await q.getByRole("tab").count(), 1);
    pass("TEST-304");
    const point = await app.evaluate(({ BrowserWindow }) => {
      const [f, t] = BrowserWindow.getAllWindows()
        .sort((a, b) => a.id - b.id)
        .map((w) => w.getContentBounds());
      return { x: f.x - t.x + 20, y: f.y - t.y + 74 };
    });
    const closed = q.waitForEvent("close", { timeout: 10000 });
    await drag(q, point.x, point.y);
    await closed;
    await p.getByText("110%", { exact: true }).waitFor();
    await p.keyboard.press("Control+0");
    pass("TEST-404");
    await p.locator("footer .changed").waitFor();
    assert.equal(await p.getByRole("tab").count(), 2);
    await p.keyboard.press("Control+z");
    await p.locator("footer .changed").waitFor({ state: "hidden" });
    assert.equal(readFileSync(a, "utf8"), "# 入口\n\n正文");
    pass("TEST-303");
    await p.locator(".cm-content").focus();
    await p.keyboard.press("Control+a");
    await p.keyboard.insertText(
      "# 实验\n\n$\\ce{H2O}$ 和 $\\myenergy$\n\n$$\\chemfig{CH_3-CH_2-OH}$$\n\n$$\\qty{300}{\\kelvin}+\\dv{f}{x}$$",
    );
    await p.locator(".missing").waitFor();
    const open = async () => {
      await p.getByTitle("更多", { exact: true }).click();
      await p.getByText("LaTeX 扩展与宏", { exact: true }).click();
    };
    const choose = (files) =>
      app.evaluate(({ dialog }, names) => {
        dialog.showOpenDialogSync = () => names;
      }, files);
    await choose(
      ["mhchem", "physics", "siunitx", "drawing"].map((x) =>
        path.resolve("release/v0.4.0/extensions/" + x + ".mdrpkg"),
      ),
    );
    await p.getByText("管理扩展").click();
    await p.getByText("本地安装").click();
    await p.getByText("卸载 0.3.0").first().waitFor();
    await p.locator(".missing").waitFor({ state: "hidden" });
    pass("TEST-306");
    const tex = path.join(root, "a.tex"),
      json = path.join(root, "b.json");
    writeFileSync(tex, "\\newcommand{\\myenergy}{E}");
    writeFileSync(json, JSON.stringify({ "\\myenergy": "\\Delta G" }));
    await choose([tex, json]);
    await p.getByText("导入 .tex / JSON").click();
    await p.getByText("全部采用新定义").click();
    await p.getByText("确认导入").click();
    await p.getByText("设置已保存").waitFor();
    await p.screenshot({ path: "reports/extensions.png" });
    const exported = path.join(root, "config.json");
    await app.evaluate(({ dialog }, target) => {
      dialog.showSaveDialogSync = () => target;
    }, exported);
    await p.getByText("导出完整 JSON").click();
    await p.getByTitle("关闭设置").click();
    await p.keyboard.press("Control+3");
    const f = p.frameLocator("iframe");
    await f.locator("svg.science").waitFor();
    await f.locator(".katex").nth(2).waitFor();
    assert.equal(await f.locator(".math-source").count(), 0);
    assert.equal(JSON.parse(readFileSync(exported, "utf8")).macros["\\myenergy"], "\\Delta G");
    pass("TEST-309");
    await open();
    await p.getByLabel("chemfig 状态").selectOption("false");
    await p.getByText("设置已保存").waitFor();
    await p.getByTitle("关闭设置").click();
    await f.locator(".math-source").waitFor();
    await open();
    await p.getByLabel("chemfig 状态").selectOption("inherit");
    await p.getByText("设置已保存").waitFor();
    await p.getByTitle("关闭设置").click();
    await f.locator("svg.science").waitFor();
    assert.equal(readFileSync(a, "utf8"), "# 入口\n\n正文");
    await p.locator(".cm-content").focus();
    await p.keyboard.press("Control+a");
    await p.keyboard.insertText(readFileSync(path.resolve("examples/科研扩展.md"), "utf8"));
    await f.locator(".science").nth(1).waitFor();
    assert.equal(await f.locator(".math-source").count(), 0);
    for (const ext of ["html", "pdf"]) {
      const target = path.join(root, "export." + ext);
      await app.evaluate(({ dialog }, destination) => {
        dialog.showSaveDialogSync = () => destination;
      }, target);
      await p.getByTitle("更多", { exact: true }).click();
      await p.getByText("导出 " + ext.toUpperCase(), { exact: true }).click();
      for (let n = 0; n < 80 && !existsSync(target); n++) await p.waitForTimeout(150);
      const bytes = readFileSync(target);
      if (ext === "html") {
        assert.ok(bytes.toString().includes("polyline"));
        assert.ok(bytes.toString().includes("CH₃"));
      } else assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
    }
    pass("TEST-313");
  } finally {
    await app.evaluate(({ app }) => app.exit(0)).catch(() => {});
    await app.close().catch(() => {});
  }
}
