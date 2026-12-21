import { expect, it } from "vitest";
import { blocks, headings, md } from "../../src/markdown/parser";
it("TEST-101 heading source positions exclude fenced text", () => {
  expect(headings("# 甲\n\n~~~\n# code\n~~~\n## 乙").map((h) => h.line)).toEqual([1, 6]);
});
it("TEST-102 renders tables, math, tasks, code and references", () => {
  const result = md.render(
    "|a|b|\n|-|-|\n|1|2|\n\n- [ ] item\n\n$x$ [^n]\n\n[^n]: note\n\n~~~js\nconst a=1\n~~~",
  );
  for (const s of ["table", "checkbox", "katex", "footnote", "hljs"]) expect(result).toContain(s);
});
it("TEST-103 preserves raw markup and top level block ranges", () => {
  const parts = blocks("# A\n\n<div>原文</div>\n\n- a\n- b");
  expect(parts.map((p) => [p.start, p.end])).toEqual([
    [1, 1],
    [3, 3],
    [5, 6],
  ]);
  expect(parts[1].html).toContain("<div>原文</div>");
});
it("TEST-104 long outline", () => {
  const start = performance.now();
  expect(headings("# 章节\n\n内容\n\n".repeat(1000))).toHaveLength(1000);
  console.log("1000 headings ms", Math.round(performance.now() - start));
});
