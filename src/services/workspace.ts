import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { write } from "./files";
import type { Doc, Position } from "../shared/types";
export type Saved = Position & { path: string; active?: boolean };
export const key = (file: string) => {
  try {
    return fs.realpathSync.native(file).toLowerCase();
  } catch {
    return path.resolve(file).toLowerCase();
  }
};
let serial = 0;
export const isWeb = (file: string) => /\.html?$/i.test(file);
export function documentFor(file: string, text: string, saved?: Partial<Saved>): Doc {
  const mode = saved?.mode ?? (isWeb(file) ? 2 : 0);
  return {
    id: randomUUID(),
    path: file,
    text,
    baseline: text,
    title: file ? path.basename(file) : "未命名 " + ++serial + ".md",
    dirty: false,
    revision: 0,
    top: saved?.top ?? 0,
    ratio: saved?.ratio ?? 50,
    mode,
    last: saved?.last ?? (isWeb(file) ? 2 : 0),
  };
}
export function bookmark(d: Doc, active = false): Saved {
  const { path, mode, last, top, ratio } = d;
  return { path, mode, last, top, ratio, active };
}
export function readDrafts(file: string): Pick<Doc, "path" | "text" | "title" | "custom">[] {
  if (!fs.existsSync(file)) return [];
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const list = raw.version === 2 ? raw.docs : [raw];
  if (
    !Array.isArray(list) ||
    list.some((d) => !d || typeof d.path !== "string" || typeof d.text !== "string")
  )
    throw Error("无法识别草稿");
  return list;
}
export function writeDrafts(file: string, docs: Doc[]) {
  const dirty = docs
    .filter((d) => d.dirty)
    .map(({ path, text, title, custom }) => ({ path, text, title, custom }));
  if (dirty.length) write(file, JSON.stringify({ version: 2, docs: dirty }));
  else fs.rmSync(file, { force: true });
}
export function removeDoc<T extends { docs: Doc[]; active: string }>(w: T, d: Doc) {
  const index = w.docs.indexOf(d);
  if (index < 0) return;
  w.docs.splice(index, 1);
  if (w.active === d.id) w.active = (w.docs[index] ?? w.docs.at(-1))?.id ?? "";
}
