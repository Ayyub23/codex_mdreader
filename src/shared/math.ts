export const packages = ["mhchem", "siunitx", "physics", "chemfig", "tikz"];
export const group = (name: string) => (["chemfig", "tikz"].includes(name) ? "drawing" : name);
export type Pack = {
  id: string;
  commands: string[];
  version: string;
  units: Record<string, string>;
  macros: Record<string, string>;
  bonds: Record<string, number>;
  scale: number;
  colors: string[];
};
export type Config = { enabled: Record<string, boolean>; macros: Record<string, string> };
export type MathState = { base: Config; local: Config; installed: Record<string, Pack> };
export const empty = (): Config => ({ enabled: {}, macros: {} });
export const initial = (): MathState => ({ base: empty(), local: empty(), installed: {} });
export function effective({ base, local }: MathState) {
  return {
    enabled: {
      ...Object.fromEntries(packages.map((p) => [p, true])),
      ...base.enabled,
      ...local.enabled,
    },
    macros: { ...base.macros, ...local.macros },
  };
}
export type Request =
  | { op: "install"; names: string[] }
  | { op: "offline" | "import" }
  | { op: "remove"; name: string }
  | { op: "save"; global: boolean; value: Config }
  | { op: "export"; full: boolean };
export type Source = { name: string; text: string };
export function check(name: string, value: unknown) {
  if (
    !/^\\[a-zA-Z]{1,64}$/.test(name) ||
    typeof value !== "string" ||
    !value.trim() ||
    value.length > 4096 ||
    /\\(?:input|include|write|def|gdef|let|href|html\w*|usepackage|newcommand|renewcommand|require)\b/.test(
      value,
    )
  )
    throw Error("无效或不支持的宏定义 " + name);
  if (value.match(/\\[a-zA-Z]+/g)?.includes(name)) throw Error("宏不能引用自身 " + name);
  return value;
}
export function validate(data: Config): Config {
  if (
    !data ||
    !data.enabled ||
    !data.macros ||
    [data.enabled, data.macros].some((x) => typeof x !== "object" || Array.isArray(x))
  )
    throw Error("配置格式错误");
  const result = empty();
  for (const [n, v] of Object.entries(data.enabled)) {
    if (!packages.includes(n) || typeof v !== "boolean") throw Error("无效扩展 " + n);
    result.enabled[n] = v;
  }
  for (const [n, v] of Object.entries(data.macros)) result.macros[n] = check(n, v);
  if (Object.keys(result.macros).length > 500 || JSON.stringify(result).length > 262144)
    throw Error("宏配置过大");
  return result;
}
export function parseSource({ name, text }: Source): Config {
  if (/\.json$/i.test(name)) {
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw Error("需要 JSON 对象");
    const names = [...text.matchAll(/"(?:\\.|[^"\\])*"(?=\s*:)/g)].map((m) => JSON.parse(m[0]));
    if (new Set(names).size !== names.length) throw Error("JSON 含重复键");
    return validate(
      "macros" in obj
        ? { enabled: obj.enabled ?? {}, macros: obj.macros }
        : { enabled: {}, macros: obj },
    );
  }
  const cfg = empty();
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    const src = line.replace(/(?<!\\)%.*/, "").trim();
    if (!src) continue;
    try {
      const m = src.match(/^\\(?:re)?newcommand\s*\{(\\[A-Za-z]+)\}\s*(?:\[([1-9])\])?\s*\{(.+)\}$/);
      if (!m || cfg.macros[m[1]]) throw Error("仅支持每行一条不同的 newcommand 或 renewcommand");
      let depth = 0;
      for (const token of m[3].match(/\\.|[{}]/g) ?? []) {
        if (token === "{") depth++;
        if (token === "}" && --depth < 0) break;
      }
      if (
        depth !== 0 ||
        Number(m[2] ?? 0) !== Math.max(0, ...Array.from(m[3].matchAll(/#(\d)/g), (a) => Number(a[1])))
      )
        throw Error("括号或参数个数不匹配");
      cfg.macros[m[1]] = check(m[1], m[3]);
    } catch (e) {
      throw Error(name + " 第 " + (i + 1) + " 行 · " + String(e));
    }
  }
  return validate(cfg);
}
