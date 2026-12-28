import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { md, blocks } from "../../src/markdown/parser";
it("TEST-201 ChatGPT multiline fractions keep source positions", () => {
  const source = readFileSync("examples/公式.md", "utf8").trim();
  for (const sep of ["\r\n", "\n"]) {
    const text = source.split(/\r?\n/).join(sep);
    const p = blocks(text).find((b) => b.start === 5)!;
    expect(p.end).toBe(9);
    expect(p.html).toContain("mfrac");
    expect(md.render(text).match(/class="katex"/g)).toHaveLength(7);
  }
});
it("TEST-202 explicit delimiters and environments", () => {
  for (const env of [
    "equation",
    "equation*",
    "align",
    "align*",
    "gather",
    "matrix",
    "pmatrix",
    "bmatrix",
    "cases",
  ]) {
    expect(md.render("\\begin{" + env + "}\nx+y\n\\end{" + env + "}")).toContain("katex-display");
  }
  for (const src of ["\\(x\\)", "\\[x\\]", "$$x$$", "$x$", "~~~math\nx\n~~~", "前文\n\\[x\\]\n后文"])
    expect(md.render(src)).toContain('class="katex"');
});
it("TEST-203 markup, prices, broken syntax and source examples remain readable", () => {
  for (const s of [
    "[a+b]",
    "[x](url)",
    "价格 $5 和 $10",
    "~~~latex\n\\[x\\]\n~~~",
    "~~~tex\n$x$\n~~~",
    "\x60\\(x\\)\x60",
    "\\\\(x\\\\)",
  ])
    expect(md.render(s)).not.toContain('class="katex"');
  for (const s of ["\\[\nx", "$$\nx", "\\[\\badcommand{a}\\]"])
    expect(md.render(s + "\n\n# 后文")).toContain("<h1>后文</h1>");
  expect(md.render("\\[\\badcommand{a}\\]")).toContain("\\badcommand");
});
