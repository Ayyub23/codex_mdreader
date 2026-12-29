import { _electron } from "playwright";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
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
    const opened = app.waitForEvent("window");
    await drag(p, -25, 180);
    const q = await opened;
    q.setDefaultTimeout(12000);
    await q.locator("footer .changed").waitFor();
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
    await p.locator("footer .changed").waitFor();
    assert.equal(await p.getByRole("tab").count(), 2);
    await p.keyboard.press("Control+z");
    await p.locator("footer .changed").waitFor({ state: "hidden" });
    assert.equal(readFileSync(a, "utf8"), "# 入口\n\n正文");
    pass("TEST-303");
  } finally {
    await app.evaluate(({ app }) => app.exit(0)).catch(() => {});
    await app.close().catch(() => {});
  }
}
