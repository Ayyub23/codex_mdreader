import purify from "dompurify";
import { md } from "../markdown/parser";
import typography from "../styles/article.css?inline";
import math from "katex/dist/katex.min.css?inline";
import code from "highlight.js/styles/github.css?inline";
export const css = typography + code + math;
export function clean(input: string, whole = false, id = activeId) {
  const doc = purify.sanitize(input, {
    WHOLE_DOCUMENT: true,
    RETURN_DOM: true,
    ADD_TAGS: whole ? ["link", "style"] : [],
    FORBID_TAGS: [
      "meta",
      "base",
      "iframe",
      "object",
      "embed",
      "script",
      "form",
      "video",
      "audio",
      ...(whole ? [] : ["style", "link"]),
    ],
    FORBID_ATTR: ["autofocus", "srcset", "ping", "target", "download", "action", "formaction"],
  });
  if (!doc) throw Error("无法解析 HTML");
  doc.querySelectorAll("link").forEach((el) => {
    if (el.getAttribute("rel") !== "stylesheet") el.remove();
  });
  doc.querySelectorAll("[src],link[href]").forEach((el) => {
    const attr = el.hasAttribute("src") ? "src" : "href";
    const val = el.getAttribute(attr) || "";
    if (!/^(https?:|data:)/i.test(val))
      try {
        const u = new URL(val, `mdasset://${id}/`);
        if (u.protocol === "mdasset:" && u.hostname === id) el.setAttribute(attr, u.href);
        else el.removeAttribute(attr);
      } catch {
        el.removeAttribute(attr);
      }
  });
  return doc;
}
let serial = 0;
let activeId = "doc";
export function scope(id: string) {
  activeId = id;
}
export async function diagrams(root: ParentNode) {
  const nodes = root.querySelectorAll<HTMLElement>("pre.diagram");
  if (!nodes.length) return;
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    htmlLabels: false,
    suppressErrorRendering: true,
  });
  for (const node of nodes) {
    try {
      const { svg } = await mermaid.render("graph" + ++serial, node.textContent || "");
      const box = node.ownerDocument.createElement("div");
      box.className = "diagram";
      box.innerHTML = purify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } });
      node.replaceWith(box);
    } catch {
      node.title = "图表语法有误，显示源码";
    }
  }
}
export async function page(text: string, html: boolean, dark: boolean, id = activeId) {
  const root = clean(html ? text : md.render(text), true, id);
  const body = root.querySelector("body")!;
  if (!html) {
    body.classList.add("article");
    if (dark) body.classList.add("night");
  }
  await diagrams(root);
  return (
    '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; img-src data: https: http: mdasset: &apos;self&apos;; style-src &apos;unsafe-inline&apos; mdasset: &apos;self&apos;; font-src data: mdasset: &apos;self&apos;"><base href="mdasset://' +
    id +
    '/">' +
    (html ? "" : "<style>" + css + "</style>") +
    root.querySelector("head")!.innerHTML +
    "</head>" +
    body.outerHTML +
    "</html>"
  );
}
export function interact(root: HTMLElement, jump?: () => void) {
  root.querySelectorAll("pre>code").forEach((c) => {
    const b = root.ownerDocument.createElement("button");
    b.className = "copy";
    b.textContent = "复制";
    b.onclick = async (e) => {
      e.stopPropagation();
      await navigator.clipboard.writeText(c.textContent || "");
      b.textContent = "已复制";
      setTimeout(() => (b.textContent = "复制"), 1100);
    };
    c.parentElement!.append(b);
  });
  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest("a");
    if (a) {
      e.preventDefault();
      const href = a.getAttribute("href") || "";
      if (href.startsWith("#")) root.ownerDocument.getElementById(href.slice(1))?.scrollIntoView();
      else window.reader.link(href);
    } else jump?.();
  });
}
