import { app, dialog, net, type BrowserWindow } from "electron";
import fs from "node:fs";
import path from "node:path";
import {
  empty,
  group,
  validate,
  effective,
  type Config,
  type Pack,
  type Request,
  type Source,
} from "../shared/math";
import { key } from "../services/workspace";
import { available, download, verifyPack } from "../services/extensions";
import { write } from "../services/files";
import type { Doc } from "../shared/types";

type Store = { base: Config; docs: Record<string, Config>; installed: Record<string, Pack> };
let data: Store = { base: empty(), docs: {}, installed: {} };
const file = () => path.join(app.getPath("userData"), "latex-v1.json");
function persist(next: Store) {
  write(file(), JSON.stringify(next));
  data = next;
}
export function initMath() {
  if (!fs.existsSync(file())) return;
  const raw: Store = JSON.parse(fs.readFileSync(file(), "utf8"));
  const installed: Record<string, Pack> = {};
  for (const [n, pack] of Object.entries(raw.installed))
    installed[n] = verifyPack(Buffer.from(JSON.stringify(pack) + "\n"), n);
  const docs = Object.fromEntries(Object.entries(raw.docs).map(([k, v]) => [k, validate(v)]));
  data = { base: validate(raw.base), docs, installed };
}
export function stateFor(doc: Doc) {
  return {
    base: data.base,
    installed: data.installed,
    local: (doc.path ? data.docs[key(doc.path)] : doc.custom) ?? empty(),
  };
}
export function migrate(doc: Doc, target: string) {
  const previous = doc.path ? data.docs[key(doc.path)] : doc.custom;
  if (previous && (!doc.path || key(doc.path) !== key(target)))
    persist({ ...data, docs: { ...data.docs, [key(target)]: previous } });
}
export async function mathAction(
  win: BrowserWindow,
  d: Doc,
  r: Request,
  refresh: () => void,
): Promise<Source[] | undefined> {
  switch (r.op) {
    case "save": {
      const value = validate(r.value);
      if (r.global) persist({ ...data, base: value });
      else if (d.path) persist({ ...data, docs: { ...data.docs, [key(d.path)]: value } });
      else d.custom = value;
      break;
    }
    case "export": {
      const target = dialog.showSaveDialogSync(win, {
        defaultPath: d.title + (r.full ? ".full" : ".local") + ".json",
        filters: [{ name: "公式配置", extensions: ["json"] }],
      });
      if (target) {
        if (!/\.json$/i.test(target)) throw Error("仅可保存 JSON");
        const settings = stateFor(d);
        write(
          target,
          JSON.stringify(
            {
              version: 1,
              scope: r.full ? "full" : "local",
              ...(r.full ? effective(settings) : settings.local),
            },
            null,
            2,
          ),
        );
      }
      return;
    }
    case "offline":
    case "import": {
      const files = dialog.showOpenDialogSync(win, {
        properties: ["openFile", "multiSelections"],
        filters: [
          r.op === "offline"
            ? { name: "MDReader 离线扩展", extensions: ["mdrpkg"] }
            : { name: "自定义宏", extensions: ["tex", "json"] },
        ],
      });
      if (!files?.length) return;
      if (files.length > 32) throw Error("一次最多导入 32 个文件");
      const loaded = files.map((f) => {
        if (
          !(r.op === "offline" ? /\.mdrpkg$/i : /\.(tex|json)$/i).test(f) ||
          fs.statSync(f).size > 524288
        )
          throw Error("文件类型不支持或超过 512 KB");
        const bytes = fs.readFileSync(f);
        return { name: path.basename(f), bytes };
      });
      if (r.op === "import")
        return loaded.map(({ name, bytes }) => ({
          name,
          text: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
        }));
      const installed = { ...data.installed };
      for (const { bytes } of loaded) {
        const pack = verifyPack(bytes);
        installed[pack.id] = pack;
      }
      persist({ ...data, installed });
      break;
    }
    case "install": {
      const names = [...new Set(r.names.map(group))];
      const packs = await Promise.all(
        names.map((n) =>
          download(n, (url, opts) => net.fetch(String(url), { ...opts, credentials: "omit" })),
        ),
      );
      const installed = { ...data.installed };
      for (const pack of packs) installed[pack.id] = pack;
      persist({ ...data, installed });
      break;
    }
    case "remove": {
      if (!available.includes(r.name)) throw Error("未知组件");
      const installed = { ...data.installed };
      delete installed[r.name];
      persist({ ...data, installed });
      break;
    }
  }
  refresh();
}
