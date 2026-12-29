import { needs } from "./science";
import { formula, wrapFence } from "./formula";
import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";
import tasks from "markdown-it-task-lists";
import math from "@vscode/markdown-it-katex";
import hljs from "highlight.js/lib/common";
export const md = new MarkdownIt({
  html: true,
  linkify: true,
  highlight: (source, language): string => {
    if (language === "mermaid") return '<pre class="diagram">' + md.utils.escapeHtml(source) + "</pre>";
    return hljs.getLanguage(language) ? hljs.highlight(source, { language }).value : "";
  },
})
  .use(footnote)
  .use(tasks)
  .use(typeof math === "function" ? math : (math as { default: typeof math }).default, {
    throwOnError: false,
  })
  .use(formula);
export function detect(text: string) {
  const names = new Set<string>();
  let ambiguous = false;
  for (const t of md.parse(text, {})) {
    for (const item of [t, ...(t.children ?? [])]) {
      const lang = item.info?.trim();
      const src =
        item.type === "fence" && ["math", "tikz", "chemfig"].includes(lang)
          ? wrapFence(lang, item.content)
          : ["math_inline", "math_inline_block", "display_formula", "slash_formula"].includes(item.type)
            ? item.content
            : "";
      if (!src) continue;
      for (const n of needs(src)) names.add(n);
      if (/\\qty\b/.test(src) && !needs(src).some((x) => x === "siunitx" || x === "physics"))
        ambiguous = true;
    }
  }
  return { names: [...names], ambiguous };
}
export function headings(text: string) {
  const tokens = md.parse(text, {});
  return tokens.flatMap((t, i) =>
    t.type === "heading_open" && t.map
      ? [{ line: t.map[0] + 1, level: Number(t.tag[1]), label: tokens[i + 1].content }]
      : [],
  );
}
export function blocks(text: string) {
  const env = {};
  const tokens = md.parse(text, env);
  const result = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.level !== 0 || !t.map || t.nesting === -1) continue;
    let end = i;
    if (t.nesting === 1)
      while (end + 1 < tokens.length) {
        end++;
        if (tokens[end].level === 0 && tokens[end].nesting === -1) break;
      }
    result.push({
      start: t.map[0] + 1,
      end: t.map[1],
      html: md.renderer.render(tokens.slice(i, end + 1), md.options, env),
    });
    i = end;
  }
  return result;
}
