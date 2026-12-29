import { it, expect, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { listMarkdown, member } from "../../src/services/tree";
import { available, verifyPack, download } from "../../src/services/extensions";
import { parseSource, initial, effective } from "../../src/shared/math";
import { applyMath } from "../../src/markdown/science";
import { md, detect } from "../../src/markdown/parser";
const bytes = (id: string) => readFileSync("release/v0.3.0/extensions/" + id + ".mdrpkg");
function configured() {
  const s = initial();
  for (const id of available) s.installed[id] = verifyPack(bytes(id));
  applyMath(s);
  return s;
}
afterEach(() => applyMath(initial()));
it("TEST-302 nested search and path validation", async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "mdr-tree-"));
  mkdirSync(path.join(root, "深处"));
  writeFileSync(path.join(root, "深处", "笔记.MD"), "");
  writeFileSync(path.join(root, "ignore.txt"), "");
  expect((await listMarkdown(root, [], "笔", () => false)).rows).toHaveLength(1);
  await expect(member(root, "../other.md")).rejects.toThrow();
  expect((await listMarkdown(root, [], "", () => true)).rows).toHaveLength(0);
});
it("TEST-307 pinned release integrity and failed downloads", async () => {
  const b = bytes("physics");
  expect(() => verifyPack(Buffer.concat([b, Buffer.from(" ")]))).toThrow();
  expect(() => verifyPack(b, "mhchem")).toThrow();
  expect((await download("physics", async () => new Response(b.toString()))).id).toBe("physics");
  await expect(download("physics", async () => new Response("", { status: 404 }))).rejects.toThrow();
});
it("TEST-308 macro validation and isolation", () => {
  const local = parseSource({ name: "a.tex", text: "\\newcommand{\\foo}[1]{\\sqrt{#1}}" });
  expect(local.macros["\\foo"]).toBe("\\sqrt{#1}");
  for (const text of ["\\input{a}", "\\newcommand{\\x}{\\x}", "\\newcommand{\\f}[2]{#1}"])
    expect(() => parseSource({ name: "x.tex", text })).toThrow();
  expect(() => parseSource({ name: "a.json", text: '{"x":"2","x":"1"}' })).toThrow();
  const s = configured();
  s.local = local;
  s.base.macros["\\foo"] = "x";
  expect(effective(s).macros["\\foo"]).toBe("\\sqrt{#1}");
  expect(md.render("$\\foo{y}$")).toContain("sqrt");
  applyMath(initial());
  expect(md.render("$\\foo{y}$")).toContain("math-source");
});
it("TEST-310 built-in commands", () => {
  for (const src of [
    "\\begin{align}a&=b\\end{align}",
    "\\mathbb{R}",
    "\\bm{x}",
    "\\coloneqq",
    "\\cancel{x}",
    "\\braket{a}",
  ])
    expect(md.render("$$" + src + "$$")).toContain("katex-display");
});
it("TEST-311 detect only math and disambiguate quantities", () => {
  const src = "$\\qty{300}{\\kelvin}+\\qty(x+y)+\\pdv{G}{T}+\\dv{f}{x}$\n\n$\\ce{2H2 + O2 -> 2H2O}$";
  expect(detect(src).names.sort()).toEqual(["mhchem", "physics", "siunitx"]);
  expect(detect("~~~js\n$\\ce{H2O}$\n~~~").names).toEqual([]);
  const cfg = configured();
  const out = md.render(src);
  expect(out).not.toContain("math-source");
  expect(out).toContain("mfrac");
  cfg.local.enabled.mhchem = false;
  expect(md.render(src)).toContain("math-source");
  expect(detect("$\\qty{x}$").ambiguous).toBe(true);
});
it("TEST-312 restricted drawing syntax and fallback", () => {
  configured();
  const out = md.render("~~~tikz\n\\draw[->] (0,0) -- (2,3);\\node at (1,1) {中文};\n~~~");
  expect(out).toContain("polyline");
  expect(out).toContain("中文");
  expect(md.render("$\\chemfig{CH_3-CH_2-OH}$")).toContain("CH₃");
  expect(md.render("$\\chemfig{*6(------)}$")).toContain("math-source");
  expect(md.render("~~~tikz\n\\input{x}\n~~~")).toContain("math-source");
});
