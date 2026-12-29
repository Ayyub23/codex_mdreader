import "katex/contrib/mhchem";
import { effective, initial, group, type MathState, type Pack } from "../shared/math";
import { molecule, plot } from "./drawing";
let state = initial();
export function applyMath(next: MathState) {
  state = next;
}
const unitPattern = /\\(?:qty\s*(?:\[.*?\])?\s*\{[^{}]*\}\s*\{|SI\b|unit\b|si\b|num\b)/;
const physicsPattern = /\\(?:qty\s*[([]|dv\b|pdv\b|abs\b|norm\b|bra\b|ket\b)/;
export function needs(s: string) {
  const names = [];
  if (/\\(?:ce|pu)\b/.test(s)) names.push("mhchem");
  if (unitPattern.test(s)) names.push("siunitx");
  if (physicsPattern.test(s)) names.push("physics");
  if (/\\chemfig\b/.test(s)) names.push("chemfig");
  if (/\\begin\{tikzpicture\}/.test(s)) names.push("tikz");
  return names;
}
function units(raw: string, p: Pack) {
  if (!raw || !/^[a-zA-Z0-9\\ .^{}%/-]+$/.test(raw)) throw Error("单位无效");
  let per = false;
  const result = raw.replace(/\\([A-Za-z]+)/g, (_, name) => {
    if (name === "per") {
      per = true;
      return "";
    }
    if (name === "squared" || name === "cubed") return "^{" + (name === "squared" ? 2 : 3) + "}";
    if (!Object.hasOwn(p.units, name)) throw Error("未知单位 " + name);
    if (["milli", "micro", "nano", "kilo", "centi", "mega"].includes(name)) return p.units[name];
    const value = p.units[name] + (per ? "^{-1}" : "");
    per = false;
    return value;
  });
  if (per) throw Error("缺少分母单位");
  return "\\mathrm{" + result + "}";
}
function number(raw: string) {
  const n = raw.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:[eE]([+-]?\d+))?$/);
  if (!n) throw Error("数值格式不支持");
  return n[1] + (n[2] ? "\\times 10^{" + n[2] + "}" : "");
}
export function prepare(source: string, settings = state) {
  const cfg = effective(settings);
  const pack = (name: string) => {
    const p = settings.installed[group(name)];
    if (!cfg.enabled[name] || !p) throw Error("请安装或启用 " + name);
    return p;
  };
  let src = source.trim();
  const macros = { ...cfg.macros };
  for (const n of needs(src)) pack(n);
  if (/^\\chemfig\b/.test(src)) return { html: molecule(src, pack("chemfig")), src, macros };
  if (/^\\begin\{tikzpicture\}/.test(src)) return { html: plot(src, pack("tikz")), src, macros };
  if (cfg.enabled.physics && settings.installed.physics)
    Object.assign(macros, { ...settings.installed.physics.macros, ...cfg.macros });
  if (unitPattern.test(src)) {
    const p = pack("siunitx");
    src = src
      .replace(
        /\\(?:qty|SI)\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,
        (_, n, u) => number(n) + "\\," + units(u, p),
      )
      .replace(/\\(?:unit|si)\s*\{([^{}]+)\}/g, (_, u) => units(u, p))
      .replace(/\\num\s*\{([^{}]+)\}/g, (_, n) => number(n));
  }
  if (physicsPattern.test(src)) {
    pack("physics");
    src = src
      .replace(/\\qty\s*\(([^()]*)\)/g, "\\left($1\\right)")
      .replace(/\\qty\s*\[([^\]]*)\]/g, "\\left[$1\\right]")
      .replace(/\\(p?dv)(?:\[(\d{1,2})\])?\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, (_, cmd, n, f, x) => {
        const op = cmd === "dv" ? "\\mathrm{d}" : "\\partial ",
          power = n ? "^{" + n + "}" : "";
        return "\\frac{" + op + power + f + "}{" + op + x + power + "}";
      });
  }
  if (/\\qty\b/.test(src) && !macros["\\qty"])
    throw Error("无法判断 qty 用法，请使用明确的单位或括号写法");
  return { src, macros };
}
