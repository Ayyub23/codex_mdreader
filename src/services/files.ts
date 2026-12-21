import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
export function write(file: string, data: string | Buffer) {
  const tmp = file + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(tmp, data, { flag: "wx" });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
export function load(file: string) {
  if (!/\.(md|markdown|txt|htm|html)$/i.test(file) || !path.isAbsolute(file) || /^[/\\]{2}/.test(file))
    throw Error("请选择本地 Markdown、TXT 或 HTML 文件");
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(file));
}
export function resource(root: string, url: string) {
  if (!root) return;
  const relative = decodeURIComponent(new URL(url).pathname.slice(1));
  if (
    !/\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|css|woff2?|ttf)$/i.test(relative) ||
    /[:\\]/.test(relative)
  )
    return;
  const base = fs.realpathSync(root);
  const file = fs.realpathSync(path.resolve(base, relative));
  const rel = path.relative(base, file);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) return file;
}
