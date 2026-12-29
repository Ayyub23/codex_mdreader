import { expect, test } from "vitest";
import {
  palette,
  preset,
  parseThemes,
  validateLibrary,
  unique,
  contrast,
  initialLibrary,
} from "../../src/shared/themes";
test("TEST-406 自动派生和手动覆盖", () => {
  const s = preset("纸黄色", false);
  expect(contrast(palette(s).bg, palette(s).ink)).toBeGreaterThan(4.5);
  const side = palette(s).side;
  s.colors.side = "#aaaaaa";
  s.colors.bg = "#ffdddd";
  expect(palette(s).side).toBe("#aaaaaa");
  delete s.colors.side;
  expect(palette(s).side).not.toBe(side);
  expect(unique("纸黄色", ["纸黄色", "纸黄色 (2)"])).toBe("纸黄色 (3)");
});
test("TEST-407 主题文件校验及旧偏好", () => {
  expect(validateLibrary({ ...initialLibrary, theme: "深色" }).theme).toBe("深色");
  expect(validateLibrary({ ...initialLibrary, theme: "已删除" }).theme).toBe("系统");
  const theme = preset("浅色", false);
  for (const v of [
    null,
    {},
    { version: 2, themes: [theme] },
    { version: 1, themes: [theme, { ...theme, colors: { ...theme.colors, bar: "url(x)" } }] },
    { version: 1, themes: [{ ...theme, colors: { ...theme.colors, other: "#123456" } }] },
  ])
    expect(() => parseThemes(v)).toThrow();
  expect(parseThemes({ version: 1, themes: [{ ...theme, id: "ignore" }] })).toEqual([theme]);
});
