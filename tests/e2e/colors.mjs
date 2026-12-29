import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
export async function colors(p, app, file, pass) {
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const menu = async (name) => {
    await p.locator("[title^=主题]").click();
    await btn(name).click();
  };
  const percent = async (n) =>
    p
      .locator(".zoom-controls")
      .getByText(n + "%", { exact: true })
      .waitFor();
  await p.keyboard.press("Control+=");
  await percent(110);
  await p.locator(".cm-content").dispatchEvent("wheel", { ctrlKey: true, deltaY: -120 });
  await percent(120);
  await p.frameLocator("iframe").locator("body").dispatchEvent("wheel", { ctrlKey: true, deltaY: 120 });
  await percent(110);
  await p.getByTitle("放大 Ctrl++").click();
  await percent(120);
  await p.getByTitle("缩小 Ctrl+-").click();
  await percent(110);
  for (let i = 0; i < 21; i++) await p.keyboard.press("Control+=");
  await percent(300);
  assert.ok(await p.getByTitle("放大 Ctrl++").isDisabled());
  await p.keyboard.press("Control+0");
  await percent(100);
  for (let i = 0; i < 7; i++) await p.keyboard.press("Control+-");
  await percent(50);
  await p.getByTitle("恢复 100% Ctrl+0").click();
  await percent(100);
  pass("TEST-401");
  for (const [name, rgb] of [
    ["绿豆沙色", "rgb(199, 237, 204)"],
    ["纸黄色", "rgb(250, 243, 221)"],
  ]) {
    await menu(name);
    await p.waitForFunction(
      (rgb) =>
        getComputedStyle(document.querySelector("iframe").contentDocument.body).backgroundColor === rgb,
      rgb,
    );
    assert.equal(await p.locator(".shell").evaluate((x) => getComputedStyle(x).backgroundColor), rgb);
  }
  await menu("自定义配色");
  await p.getByLabel("背景色值", { exact: true }).fill("#ffddff");
  await p.getByLabel("正文色值").fill("#ffddff");
  await p
    .locator(".safe-palette")
    .getByText(/对比度偏低/)
    .waitFor();
  await btn("取消").click();
  assert.equal(
    await p.locator(".shell").evaluate((x) => getComputedStyle(x).backgroundColor),
    "rgb(250, 243, 221)",
  );
  await menu("自定义配色");
  await p.getByLabel("主题名称").fill("暖色阅读");
  await p.locator(".customize summary").click();
  await p.getByLabel("目录背景色值").fill("#dddddd");
  await p.getByLabel("背景色值", { exact: true }).fill("#ffeedd");
  assert.equal(
    await p.locator("aside").evaluate((x) => getComputedStyle(x).backgroundColor),
    "rgb(221, 221, 221)",
  );
  await p.screenshot({ path: "reports/colors.png" });
  await btn("保存主题").click();
  await p.getByTitle("主题 · 暖色阅读").waitFor();
  assert.equal(await p.locator("footer .changed").count(), 0);
  pass("TEST-402");
  await app.evaluate(({ dialog }, f) => {
    dialog.showOpenDialogSync = () => [f];
    dialog.showSaveDialogSync = () => f;
  }, file);
  await menu("管理主题");
  await btn("导出全部").click();
  await p.waitForFunction(() => !document.querySelector(".library fieldset").disabled);
  const json = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(json.themes[0].colors.side, "#dddddd");
  assert.equal(json.themes[0].id, undefined);
  await btn("导入 JSON").click();
  await btn("确认导入").click();
  await p.locator(".library").waitFor({ state: "hidden" });
  await menu("管理主题");
  await p.getByText("暖色阅读 (2)", { exact: true }).waitFor();
  await btn("编辑 / 重命名").last().click();
  await p.getByLabel("主题名称").fill("晨光");
  await btn("保存主题").click();
  await p.getByTitle("主题 · 晨光").waitFor();
  await menu("管理主题");
  await btn("复制").last().click();
  await btn("保存主题").click();
  await p.getByTitle("主题 · 晨光 (2)").waitFor();
  await menu("管理主题");
  await p.evaluate(() => {
    window.confirm = () => true;
  });
  await btn("删除").last().click();
  await p.locator(".library").waitFor({ state: "hidden" });
  writeFileSync(file, '{"version":1,"themes":[{"name":"无效","colors":{"bg":"invalid"}}]}');
  await menu("管理主题");
  await btn("导入 JSON").click();
  await p.locator(".library [role=alert]").waitFor();
  assert.equal(await p.locator(".library .entry").count(), 2);
  await p.keyboard.press("Escape");
  pass("TEST-403");
}
