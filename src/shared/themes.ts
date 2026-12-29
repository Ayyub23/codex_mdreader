export const presets = ["系统", "浅色", "深色", "纸黄色", "绿豆沙色"];
export const labels = {
  bg: "背景",
  ink: "正文",
  accent: "强调色",
  heading: "标题",
  link: "链接",
  quote: "引用",
  bar: "工具栏背景",
  icons: "工具栏图标",
  tabs: "标签栏背景",
  tabText: "标签文字",
  selected: "选中标签",
  side: "目录背景",
  sideText: "目录文字",
  chosen: "选中目录项",
  foot: "底栏背景",
  footText: "底栏文字",
  code: "代码背景",
  syntax: "代码文字",
  line: "边框",
  hover: "悬停背景",
};
export type Key = keyof typeof labels;
export type Scheme = { name: string; colors: Partial<Record<Key, string>> };
export type SavedTheme = Scheme & { id: string };
export type Library = { theme: string; palettes: SavedTheme[]; generation: number };
export type Task = { op: "import" } | { op: "export"; ids: string[] } | ({ op: "save" } & Library);
export const initialLibrary: Library = { theme: "系统", palettes: [], generation: 0 };
export function validName(name: string) {
  return (
    typeof name === "string" &&
    !!name.trim() &&
    name === name.trim() &&
    name.length <= 60 &&
    !/[\u0000-\u001f]/.test(name)
  );
}
export function parseThemes(data: unknown): Scheme[] {
  const d = data as { version: number; themes: Scheme[] };
  if (d?.version !== 1 || !Array.isArray(d.themes) || !d.themes.length || d.themes.length > 500)
    throw Error("主题格式或版本不支持，请使用 MDReader 主题 JSON（1 至 500 套）");
  return d.themes.map((item, i) => {
    const c = item?.colors;
    if (
      !validName(item?.name) ||
      !c ||
      typeof c !== "object" ||
      Array.isArray(c) ||
      !c.bg ||
      !c.ink ||
      !c.accent ||
      Object.entries(c).some(
        ([k, v]) => !Object.hasOwn(labels, k) || typeof v !== "string" || !/^#[0-9a-f]{6}$/i.test(v),
      )
    )
      throw Error("第 " + (i + 1) + " 套主题名称或颜色无效");
    return { name: item.name, colors: { ...c } };
  });
}
export function validateLibrary(data: Library): Library {
  const { theme, palettes = [], generation = 0 } = data;
  const names = new Set(presets),
    ids = new Set(presets);
  const schemes = palettes.length ? parseThemes({ version: 1, themes: palettes }) : [];
  const list = schemes.map((s, i) => {
    const id = palettes[i].id;
    if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id) || ids.has(id) || names.has(s.name))
      throw Error("主题标识或名称冲突");
    names.add(s.name);
    ids.add(id);
    return { ...s, id };
  });
  return {
    theme: ids.has(theme) ? theme : "系统",
    palettes: list,
    generation: Number.isSafeInteger(generation) ? generation : 0,
  };
}
const rgb = (s: string) => [1, 3, 5].map((i) => Number.parseInt(s.slice(i, i + 2), 16));
function mix(a: string, b: string, f: number) {
  const end = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (end[i] - v) * f)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export function light(s: string) {
  const [r, g, b] = rgb(s)
    .map((x) => x / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = light(a) + 0.05,
    y = light(b) + 0.05;
  return Math.max(x / y, y / x);
}
export function preset(name: string, system: boolean): Scheme {
  const [bg, ink, accent] =
    name === "纸黄色"
      ? ["#faf3dd", "#403724", "#855725"]
      : name === "绿豆沙色"
        ? ["#c7edcc", "#213e30", "#246442"]
        : name === "深色" || (name === "系统" && system)
          ? ["#202523", "#ebeeed", "#7dd8b4"]
          : ["#ffffff", "#283731", "#14765e"];
  return { name, colors: { bg, ink, accent } };
}
export function palette({ colors: c }: Scheme) {
  const bg = c.bg!,
    ink = c.ink!,
    accent = c.accent!;
  const panel = mix(bg, ink, 0.06),
    soft = mix(ink, bg, 0.23);
  const readable = (back: string, fg: string) =>
    contrast(back, fg) >= 4.5 ? fg : light(back) > 0.179 ? "#151515" : "#ffffff";
  const colors = {
    bg,
    ink,
    accent,
    panel,
    soft,
    line: mix(bg, ink, 0.19),
    hover: mix(bg, accent, 0.13),
    heading: ink,
    link: accent,
    quote: accent,
    bar: panel,
    icons: readable(c.bar ?? panel, soft),
    tabs: panel,
    tabText: readable(c.tabs ?? panel, soft),
    selected: bg,
    side: panel,
    sideText: readable(c.side ?? panel, soft),
    chosen: mix(bg, accent, 0.17),
    foot: panel,
    footText: readable(c.foot ?? panel, soft),
    code: panel,
    syntax: readable(c.code ?? panel, ink),
    ...c,
  };
  return colors;
}
export function variables(s: Scheme) {
  const c = palette(s);
  const vars: Record<string, string> = Object.fromEntries(
    Object.entries(c).map(([k, v]) => ["--" + k, v]),
  );
  if (contrast(c.bar, c.icons) < 3) vars["--themeIcon"] = light(c.bar) > 0.179 ? "#000000" : "#ffffff";
  return vars;
}
export function unique(name: string, used: string[]) {
  if (!used.includes(name)) return name;
  let i = 2;
  while (used.includes(name.slice(0, 52) + " (" + i + ")")) i++;
  return name.slice(0, 52) + " (" + i + ")";
}
