import fs from "node:fs/promises";
import path from "node:path";
import type { TreeRow } from "../shared/types";

export async function member(root: string, relative: string) {
  if (path.isAbsolute(relative) || relative.includes(":") || relative.split(/[\\/]/).includes(".."))
    throw Error("目录无效");
  const file = path.resolve(root, relative);
  const real = await fs.realpath(file);
  if (real.toLowerCase() !== file.toLowerCase() || /^[/\\]{2}/.test(real))
    throw Error("无法访问链接目录");
  return real;
}

export async function listMarkdown(
  root: string,
  expanded: string[],
  query: string,
  cancelled: () => boolean,
) {
  const rows: TreeRow[] = [];
  const open = new Set(expanded);
  const needle = query.trim().toLowerCase();
  let skipped = 0;
  async function walk(dir: string, depth: number) {
    const entries = await fs.readdir(await member(root, dir), { withFileTypes: true });
    entries.sort(
      (a, b) =>
        Number(b.isDirectory()) - Number(a.isDirectory()) ||
        a.name.localeCompare(b.name, "zh", { numeric: true }),
    );
    for (const entry of entries) {
      if (cancelled()) return;
      const relative = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (!needle) rows.push({ relative, folder: true, depth });
        if (needle || open.has(relative))
          await walk(relative, depth + 1).catch(() => {
            skipped++;
          });
      } else if (
        entry.isFile() &&
        /\.(md|markdown)$/i.test(entry.name) &&
        entry.name.toLowerCase().includes(needle)
      )
        rows.push({ relative, folder: false, depth });
    }
  }
  await walk("", 0);
  return { root, rows, skipped };
}
