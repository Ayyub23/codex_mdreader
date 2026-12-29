import type { Pack } from "../shared/math";
// Deliberately accept a closed grammar. No TeX execution, file input or network.
function svg(w: number, h: number, body: string) {
  return (
    '<svg class="science" xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" style="max-width:100%;height:auto;color:inherit" fill="currentColor">' +
    body +
    "</svg>"
  );
}
export function molecule(source: string, pack: Pack) {
  const src = source.match(/^\\chemfig\s*\{(.+)\}$/)?.[1].replace(/\s/g, "");
  if (!src || src.length > 256) throw Error("结构式无效");
  const parts = src.split(/([=~-])/);
  let x = 6,
    body = "";
  for (const [i, s] of parts.entries()) {
    if (i % 2) {
      const bonds = pack.bonds[s];
      for (let j = 0; j < bonds; j++) {
        const y = 21 + (j - (bonds - 1) / 2) * 4;
        body += '<path d="M' + (x + 3) + " " + y + 'h26" stroke="currentColor" stroke-width="1.6"/>';
      }
      x += 32;
    } else {
      if (!/^(?:[A-Z][a-z]?(?:_?(?:\d+|\{\d+\}))?)+$/.test(s)) throw Error("仅支持直链结构");
      const label = s.replace(/[_{}]/g, "");
      const width = label.length * 12;
      body +=
        '<text x="' +
        x +
        '" y="27" font-family="monospace" font-size="20">' +
        label.replace(/\d/g, (n) => "₀₁₂₃₄₅₆₇₈₉"[+n]) +
        "</text>";
      x += width;
    }
  }
  return svg(x + 6, 42, body);
}
export function plot(source: string, pack: Pack) {
  if (source.length > 12000) throw Error("图形过大");
  const src = source
    .trim()
    .replace(/^\\begin\{tikzpicture\}/, "")
    .replace(/\\end\{tikzpicture\}$/, "")
    .trim();
  const xs: number[] = [],
    ys: number[] = [];
  function point(raw: string) {
    const m = raw.trim().match(/^\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)$/);
    if (!m || Math.max(Math.abs(+m[1]), Math.abs(+m[2])) > 100) throw Error("坐标无效");
    const x = +m[1] * pack.scale,
      y = -m[2] * pack.scale;
    xs.push(x);
    ys.push(y);
    return [x, y];
  }
  let body = "";
  for (const line of src
    .split(";")
    .map((x) => x.trim())
    .filter(Boolean)) {
    const node = line.match(/^\\node\s+at\s*(\([^()]+\))\s*\{([\p{L}\p{N} .,+-]{1,30})\}$/u);
    if (node) {
      const [x, y] = point(node[1]);
      xs.push(x - node[2].length * 8, x + node[2].length * 8);
      body += '<text text-anchor="middle" x="' + x + '" y="' + y + '">' + node[2] + "</text>";
      continue;
    }
    const m = line.match(/^\\draw\s*(?:\[([^\]]*)\])?\s*([\s\S]+)$/);
    if (!m) throw Error("仅支持 draw 和 node");
    const opts = m[1]?.split(",").map((x) => x.trim()) ?? [];
    if (opts.some((o) => !["->", "thick", "dashed", ...pack.colors].includes(o)))
      throw Error("选项不支持");
    const color = opts.find((o) => pack.colors.includes(o)) ?? "currentColor";
    const pts = m[2].split("--").map(point);
    if (pts.length < 2) throw Error("需要两个坐标");
    body +=
      '<polyline points="' +
      pts.join(" ") +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      (opts.includes("thick") ? 2.5 : 1.5) +
      '" ' +
      (opts.includes("dashed") ? 'stroke-dasharray="5,4"' : "") +
      "/>";
    if (opts.includes("->")) {
      const [x, y] = pts.at(-1)!,
        [a, b] = pts.at(-2)!;
      body +=
        '<path fill="' +
        color +
        '" transform="translate(' +
        x +
        " " +
        y +
        ") rotate(" +
        (Math.atan2(y - b, x - a) * 180) / Math.PI +
        ')" d="M0 0L-9 -4L-9 4Z"/>';
    }
  }
  if (!body) throw Error("空图");
  const left = Math.min(...xs) - 18,
    top = Math.min(...ys) - 22;
  return svg(
    Math.max(...xs) - left + 18,
    Math.max(...ys) - top + 18,
    '<g transform="translate(' + -left + " " + -top + ')">' + body + "</g>",
  );
}
