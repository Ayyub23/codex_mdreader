import type MarkdownIt from "markdown-it";
import { prepare } from "./science";
import katex from "katex";

function closing(s: string, delimiter: string, start: number) {
  let i = s.indexOf(delimiter, start);
  while (i >= 0) {
    let n = i;
    while (n > start && s[n - 1] === "\\") n--;
    if ((i - n) % 2 === 0) return i;
    i = s.indexOf(delimiter, i + 1);
  }
  return -1;
}

export function formula(md: InstanceType<typeof MarkdownIt>) {
  function render(src: string, displayMode: boolean, raw: string) {
    try {
      const item = prepare(src);
      if (item.html) return item.html;
      return katex.renderToString(item.src, {
        macros: item.macros,
        maxExpand: 500,
        displayMode,
        trust: false,
        throwOnError: true,
        strict: "ignore",
        maxSize: 30,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "语法不支持";
      return (
        '<code class="math-source" title="' +
        md.utils.escapeHtml(reason) +
        '">' +
        md.utils.escapeHtml(raw) +
        "</code>"
      );
    }
  }
  // Keep the dollar tokenizer for prose. Only a paired terminator can own a block.
  md.block.ruler.disable("math_block");
  md.block.ruler.before(
    "fence",
    "display_formula",
    (s, line, end, silent) => {
      if (s.sCount[line] - s.blkIndent >= 4) return false;
      const first = s.src.slice(s.bMarks[line] + s.tShift[line], s.eMarks[line]).trimEnd();
      const bare = first.match(/^\\begin\{([a-zA-Z]+\*?)\}/);
      const open = bare?.[0] ?? first.slice(0, 2);
      const close = bare ? "\\end{" + bare[1] + "}" : open === "\\[" ? "\\]" : open === "$$" ? "$$" : "";
      if (!close) return false;
      for (let j = line; j < end; j++) {
        if (s.isEmpty(j) || s.sCount[j] < s.blkIndent) return false;
        const part = j === line ? first : s.src.slice(s.bMarks[j] + s.tShift[j], s.eMarks[j]).trimEnd();
        const at = closing(part, close, j === line ? open.length : 0);
        if (at < 0) continue;
        if (at + close.length !== part.length) return false;
        if (silent) return true;
        const raw = s.getLines(line, j + 1, s.blkIndent, false).trim();
        const token = s.push("display_formula", "math", 0);
        token.map = [line, j + 1];
        token.markup = raw;
        token.content = bare ? raw : raw.slice(open.length, -close.length).trim();
        s.line = j + 1;
        return true;
      }
      return false;
    },
    { alt: ["paragraph", "reference", "blockquote", "list"] },
  );
  md.inline.ruler.before("escape", "slash_formula", (s, silent) => {
    const start = s.pos;
    if (s.src[start] !== "\\" || !["(", "["].includes(s.src[start + 1])) return false;
    const display = s.src[start + 1] === "[";
    const end = closing(s.src, display ? "\\]" : "\\)", start + 2);
    if (end <= start + 2 || end + 2 > s.posMax) return false;
    if (!silent) {
      const t = s.push(display ? "display_formula" : "slash_formula", "math", 0);
      t.content = s.src.slice(start + 2, end);
      t.markup = s.src.slice(start, end + 2);
    }
    s.pos = end + 2;
    return true;
  });
  md.renderer.rules.display_formula = (ts, i) => render(ts[i].content, true, ts[i].markup);
  md.renderer.rules.slash_formula = (ts, i) => render(ts[i].content, false, ts[i].markup);
  md.renderer.rules.math_inline = (ts, i) => render(ts[i].content, false, "$" + ts[i].content + "$");
  md.renderer.rules.math_inline_block = (ts, i) =>
    render(ts[i].content, true, "$$" + ts[i].content + "$$");
  const fence = md.renderer.rules.fence!;
  md.renderer.rules.fence = (ts, i, opts, env, self) =>
    ["math", "tikz", "chemfig"].includes(ts[i].info.trim())
      ? render(wrapFence(ts[i].info.trim(), ts[i].content), true, ts[i].content)
      : fence(ts, i, opts, env, self);
}
export function wrapFence(lang: string, src: string) {
  if (lang === "tikz" && !src.includes("\\begin{tikzpicture}"))
    return "\\begin{tikzpicture}" + src + "\\end{tikzpicture}";
  if (lang === "chemfig" && !src.includes("\\chemfig")) return "\\chemfig{" + src.trim() + "}";
  return src;
}
