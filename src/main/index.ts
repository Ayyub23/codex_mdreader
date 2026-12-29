import { mathAction, stateFor, initMath, migrate } from "./math";
import { listMarkdown, member } from "../services/tree";
import type { Strip, Point } from "../shared/types";
import { screen, app, BrowserWindow, dialog, ipcMain, net, protocol, shell, session } from "electron";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { load, resource, write } from "../services/files";
import { randomUUID } from "node:crypto";
import {
  bookmark,
  documentFor,
  isWeb,
  key,
  readDrafts,
  removeDoc,
  writeDrafts,
  type Saved,
} from "../services/workspace";
import type { Action, Position, Session, Doc } from "../shared/types";
protocol.registerSchemesAsPrivileged([
  {
    scheme: "mdasset",
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);
if (process.env.MDR_TEST_DIR && !app.isPackaged) app.setPath("userData", process.env.MDR_TEST_DIR);

const local = (name: string) => path.join(app.getPath("userData"), name + ".json");
const prefs = local("prefs"),
  draft = local("draft"),
  resume = local("session");
import { initialLibrary, validateLibrary, parseThemes, type Task } from "../shared/themes";
let settings = { recent: [] as string[], ...initialLibrary };
type Desk = {
  strip?: Strip;
  scan?: number;
  order?: number;
  win: BrowserWindow;
  docs: Doc[];
  active: string;
  initialized: boolean;
  message?: string;
};
type Move = {
  nonce: string;
  index?: number;
  from: Desk;
  to: Desk;
  doc: Doc;
  state: unknown;
  timer: NodeJS.Timeout;
};
let moving: Move | undefined;
const desks = new Map<number, Desk>();
let last: Desk | undefined,
  quitting = false,
  dirtyTimer: NodeJS.Timeout | undefined;
const windows = () => [...desks.values()].filter((w) => moving?.index !== undefined || w !== moving?.to);
const all = () => windows().flatMap((w) => w.docs);
const owner = (id: number) => {
  const w = desks.get(id);
  if (!w) throw Error("未知窗口");
  return w;
};
const find = (w: Desk, id: string) => w.docs.find((d) => d.id === id);
function locate(file: string) {
  const normalized = key(file);
  for (const w of windows()) {
    const d = w.docs.find((d) => d.path && key(d.path) === normalized);
    if (d) return { w, d };
  }
}
function snapshot(w: Desk): Session {
  const message = w.message;
  w.message = undefined;
  const stage = moving?.to === w && moving.index !== undefined ? moving : undefined;
  const docs = w.docs.slice();
  if (stage) docs.splice(stage.index!, 0, stage.doc);
  return {
    ...settings,
    math: stateFor(stage?.doc ?? find(w, w.active)!),
    docs,
    active: stage?.doc.id ?? w.active,
    nonce: w === moving?.to ? moving.nonce : undefined,
    transfer: w === moving?.to ? moving.state : undefined,
    message,
  };
}
function send(w: Desk) {
  if (moving?.from === w) return;
  if (w.initialized && !w.win.isDestroyed() && !w.win.webContents.isCrashed())
    w.win.webContents.send("session", snapshot(w));
}
function show(w: Desk) {
  if (w.win.isMinimized()) w.win.restore();
  w.win.show();
  w.win.focus();
  last = w;
}
function flush() {
  clearTimeout(dirtyTimer);
  writeDrafts(draft, all());
}
function guard(fn: () => void) {
  try {
    fn();
  } catch (e) {
    dialog.showErrorBox("MDReader", String(e));
  }
}
function remember(file: string) {
  settings.recent = [file, ...settings.recent.filter((x) => x !== file)].slice(0, 10);
  write(prefs, JSON.stringify(settings));
}
function add(w: Desk, d: Doc) {
  w.docs.push(d);
  w.active = d.id;
}
function blank(w: Desk) {
  add(w, documentFor("", ""));
}
function openFiles(w: Desk, files: string[]) {
  let target = w;
  const errors = [];
  for (const file of files) {
    try {
      const existing = locate(file);
      if (existing) {
        target = existing.w;
        target.active = existing.d.id;
      } else {
        const d = documentFor(file, load(file));
        add(w, d);
        target = w;
        remember(file);
      }
    } catch (e) {
      errors.push(String(e));
    }
  }
  if (!w.docs.length) blank(w);
  target.message = errors.join(" · ");
  for (const desk of windows()) send(desk);
  show(target);
}
const filters = [
  { name: "Markdown", extensions: ["md", "markdown"] },
  { name: "HTML", extensions: ["html", "htm"] },
  { name: "纯文本", extensions: ["txt"] },
];
function save(w: Desk, d: Doc, as = false) {
  const file =
    as || !d.path
      ? dialog.showSaveDialogSync(w.win, { defaultPath: d.path || d.title, filters })
      : d.path;
  if (!file) return false;
  const other = locate(file);
  if (other && other.d !== d) {
    show(other.w);
    other.w.active = other.d.id;
    send(other.w);
    throw Error("该文件已在其他标签打开，请选择其他名称");
  }
  if (d.path && key(file) === key(d.path) && fs.existsSync(file) && load(file) !== d.baseline) {
    if (
      dialog.showMessageBoxSync(w.win, {
        message: "磁盘文件已更改或从草稿恢复。确认覆盖？",
        detail: file,
        buttons: ["取消", "覆盖"],
        cancelId: 0,
        defaultId: 0,
      }) !== 1
    )
      return false;
  }
  write(file, d.text);
  guard(() => migrate(d, file));
  if (isWeb(d.path) !== isWeb(file)) d.mode = d.last = isWeb(file) ? 2 : 0;
  d.path = file;
  d.title = path.basename(file);
  d.baseline = d.text;
  d.dirty = false;
  remember(file);
  flush();
  w.message = "已保存 " + d.title;
  send(w);
  return true;
}
function confirmClose(w: Desk, docs: Doc[]) {
  const changes = docs.filter((d) => d.dirty);
  if (!changes.length) return true;
  const answer = dialog.showMessageBoxSync(w.win, {
    type: "warning",
    message: "有 " + changes.length + " 份文档尚未保存",
    detail: changes.map((d) => d.path || d.title).join("\n"),
    buttons: ["全部保存", "放弃修改", "取消退出"],
    defaultId: 0,
    cancelId: 2,
  });
  if (answer !== 0 && answer !== 1) return false;
  if (answer === 0)
    for (const d of changes) {
      const desk = windows().find((x) => x.docs.includes(d))!;
      if (!save(desk, d)) return false;
    }
  return true;
}
function destroy(w: Desk) {
  desks.delete(w.win.webContents.id);
  if (last === w) last = windows().at(-1);
  w.win.destroy();
}
function quit(w: Desk) {
  if (moving || quitting) return;
  const docs = all();
  if (!confirmClose(w, docs)) return;
  write(
    resume,
    JSON.stringify(docs.filter((d) => d.path).map((d) => bookmark(d, d.id === (last ?? w).active))),
  );
  writeDrafts(draft, []);
  clearTimeout(dirtyTimer);
  quitting = true;
  for (const x of windows()) destroy(x);
  app.quit();
}
function closeWindow(w: Desk) {
  if (moving) return;
  if (windows().length === 1) return quit(w);
  if (!confirmClose(w, w.docs)) return;
  writeDrafts(
    draft,
    all().filter((d) => !w.docs.includes(d)),
  );
  destroy(w);
}
function restore(w: Desk) {
  if (fs.existsSync(prefs))
    guard(() => {
      const old = JSON.parse(fs.readFileSync(prefs, "utf8"));
      settings.recent = Array.isArray(old.recent) ? old.recent : [];
      settings = { ...settings, ...validateLibrary(old) };
    });
  const errors: string[] = [];
  let active = "";
  if (fs.existsSync(resume))
    guard(() => {
      const bookmarks: Saved[] = JSON.parse(fs.readFileSync(resume, "utf8"));
      for (const item of bookmarks) {
        try {
          if (locate(item.path)) continue;
          const d = documentFor(item.path, load(item.path), item);
          add(w, d);
          if (item.active) active = d.id;
        } catch {
          errors.push(item.path);
        }
      }
    });
  if (active) w.active = active;
  if (fs.existsSync(draft)) {
    try {
      const drafts = readDrafts(draft);
      for (const item of drafts) {
        const auto = !app.isPackaged && process.env.MDR_TEST_DIR && process.env.MDR_RECOVER === "1";
        if (
          !auto &&
          dialog.showMessageBoxSync(w.win, {
            message: "恢复未保存的草稿？",
            detail: item.path || item.title || "未命名",
            buttons: ["恢复", "放弃草稿"],
            cancelId: 0,
          }) === 1
        )
          continue;
        let d = item.path ? locate(item.path)?.d : undefined;
        if (!d) {
          d = documentFor(item.path, item.text);
          add(w, d);
        }
        d.custom = item.custom;
        d.text = item.text;
        d.baseline = null;
        d.dirty = true;
        w.active = d.id;
      }
      flush();
    } catch (err) {
      const backup = local("unreadable-" + Date.now());
      fs.copyFileSync(draft, backup);
      dialog.showErrorBox("草稿恢复失败", String(err) + "\n原始文件副本：" + backup);
    }
  }
  if (errors.length) w.message = "文件无法恢复：" + errors.join("、");
}
function lock(w: BrowserWindow) {
  w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  w.webContents.on("will-frame-navigate", (e) => e.preventDefault());
}

function desk() {
  const win = new BrowserWindow({
    show: false,
    width: 1220,
    height: 840,
    minWidth: 790,
    minHeight: 520,
    backgroundColor: "#faf9f6",
    webPreferences: {
      preload: path.join(__dirname, "../preload/bridge.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  const w: Desk = { win, docs: [], active: "", initialized: false };
  const id = win.webContents.id;
  desks.set(id, w);
  win.removeMenu();
  lock(win);
  win.on("focus", () => {
    w.order = ++focusOrder;
    if (moving?.to !== w) last = w;
  });
  win.on("close", (e) => {
    e.preventDefault();
    guard(() => closeWindow(w));
  });
  win.on("closed", () => {
    desks.delete(id);
  });
  win.webContents.on("render-process-gone", () => {
    if (quitting || !desks.has(id)) return;
    if (moving) abortMove();
    guard(flush);
    if (!win.isDestroyed()) win.reload();
  });
  return w;
}
function launch(w: Desk) {
  void w.win.loadFile(path.join(__dirname, "../index.html")).catch((e) => {
    if (moving?.to === w) abortMove();
    else if (!w.win.isDestroyed()) dialog.showErrorBox("窗口加载失败", String(e));
  });
  if (moving?.to !== w) show(w);
}
function abortMove() {
  if (!moving) return;
  const { from, to, timer, index } = moving;
  clearTimeout(timer);
  moving = undefined;
  if (index === undefined) destroy(to);
  else send(to);
  from.message = "移到新窗口失败，文档已保留";
  send(from);
  show(from);
  if (queued.length) openFiles(from, queued.splice(0));
}
let focusOrder = 0;
function rootFor(d: Doc, up: number) {
  if (!d.path || !Number.isInteger(up) || up < 0 || up > 1024) throw Error("无效目录");
  let dir = fs.realpathSync.native(path.dirname(d.path));
  while (up-- > 0) dir = path.dirname(dir);
  return dir;
}
function hit(w: Desk, p: Point) {
  const base = w.win.getContentBounds(),
    x = base.x + p.x,
    y = base.y + p.y;
  for (const target of windows().sort((a, b) => (b.order ?? 0) - (a.order ?? 0))) {
    if (!target.win.isVisible() || target.win.isMinimized()) continue;
    const bounds = target.win.getBounds();
    if (x < bounds.x || x >= bounds.x + bounds.width || y < bounds.y || y >= bounds.y + bounds.height)
      continue;
    const r = target.win.getContentBounds(),
      strip = target.strip;
    if (!strip || y - r.y < strip.top || y - r.y >= strip.bottom) return null;
    const i = strip.edges.findIndex(([l, h]) => x - r.x < (l + h) / 2);
    const index = i < 0 ? strip.edges.length : i;
    return { target, index, line: strip.edges[index]?.[0] ?? strip.edges.at(-1)?.[1] ?? 12 };
  }
  return { x, y };
}
function drag(w: Desk, d: Doc, arg: { point: Point; state: unknown }) {
  const dest = hit(w, arg.point);
  if (!dest) {
    send(w);
    return;
  }
  if (dest.x !== undefined) {
    split(w, d, arg.state, dest);
    return;
  }
  const { target, index } = dest;
  if (target === w) {
    const old = w.docs.indexOf(d);
    w.docs.splice(old, 1);
    w.docs.splice(old < index ? index - 1 : index, 0, d);
    send(w);
    return;
  }
  flush();
  moving = {
    nonce: randomUUID(),
    from: w,
    to: target,
    doc: d,
    state: arg.state,
    index,
    timer: setTimeout(abortMove, 15000),
  };
  send(target);
}
function split(w: Desk, d: Doc, state: unknown, point?: Point) {
  flush();
  const to = desk();
  if (point) {
    const area = screen.getDisplayNearestPoint({
      x: Math.round(point.x),
      y: Math.round(point.y),
    }).workArea;
    const width = Math.min(1000, area.width),
      height = Math.min(760, area.height);
    to.win.setBounds({
      width,
      height,
      x: Math.round(Math.max(area.x, Math.min(area.x + area.width - width, point.x - 100))),
      y: Math.round(Math.max(area.y, Math.min(area.y + area.height - height, point.y - 45))),
    });
  }
  add(to, d);
  moving = { nonce: randomUUID(), from: w, to, doc: d, state, timer: setTimeout(abortMove, 15000) };
  launch(to);
}
function argumentsFor(argv: string[], cwd = process.cwd()) {
  return argv
    .slice(1)
    .filter((f) => !f.startsWith("-") && /\.(md|markdown|html?|txt)$/i.test(f))
    .map((f) => path.resolve(cwd, f));
}

const queued: string[] = [];
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", (_, argv, cwd) => {
    const files = argumentsFor(argv, cwd);
    if (!last || moving) {
      queued.push(...files);
      return;
    }
    openFiles(last, files);
  });
  app.on("before-quit", (e) => {
    if (!quitting && last) {
      e.preventDefault();
      guard(() => quit(last!));
    }
  });
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    protocol.handle("mdasset", async (req) => {
      try {
        const d = all().find((x) => x.id === new URL(req.url).hostname);
        const file = resource(d?.path ? path.dirname(d.path) : "", req.url);
        if (file) return await net.fetch(pathToFileURL(file).href);
      } catch {}
      return new Response("不可访问", { status: 404 });
    });
    ipcMain.handle("tree", async (e, id, up, expanded, query) => {
      const w = owner(e.sender.id),
        d = find(w, id);
      if (!d) throw Error("文档已关闭");
      const scan = (w.scan = (w.scan ?? 0) + 1);
      return listMarkdown(
        rootFor(d, up),
        expanded,
        query,
        () => w.scan !== scan || w.active !== id || w.win.isDestroyed(),
      );
    });
    ipcMain.on("strip", (e, strip) => {
      const w = desks.get(e.sender.id);
      if (w) w.strip = strip;
    });
    ipcMain.on("hover", (e, point) => {
      const w = desks.get(e.sender.id);
      const dest = w && point ? hit(w, point) : null;
      for (const t of windows())
        if (t.initialized)
          t.win.webContents.send(
            "marker",
            dest && "target" in dest && dest.target === t ? dest.line : null,
          );
    });
    guard(initMath);
    ipcMain.handle("math", (e, id, r) => {
      const w = owner(e.sender.id),
        d = find(w, id);
      if (!d || moving || quitting || w.active !== id) throw Error("请等待标签切换完成");
      return mathAction(w.win, d, r, () => {
        guard(flush);
        for (const t of windows()) send(t);
      });
    });
    ipcMain.handle("init", (e) => {
      const w = owner(e.sender.id);
      w.initialized = true;
      return snapshot(w);
    });
    ipcMain.on("ready", (e, id, nonce) => {
      if (
        !moving ||
        moving.nonce !== nonce ||
        moving.to.win.webContents !== e.sender ||
        id !== moving.doc.id
      )
        return;
      const { from, to, doc, timer } = moving;
      clearTimeout(timer);
      if (moving.index !== undefined) {
        to.docs.splice(moving.index, 0, doc);
        to.active = doc.id;
      }
      removeDoc(from, doc);
      moving = undefined;
      if (from.docs.length) send(from);
      else destroy(from);
      show(to);
      if (queued.length) openFiles(to, queued.splice(0));
    });
    ipcMain.on("position", (e, id, p: Position, persist: boolean) => {
      const w = desks.get(e.sender.id);
      if (!w || moving?.doc.id === id) return;
      const d = find(w, id);
      if (!d) return;
      d.mode = p.mode;
      d.last = p.last;
      d.top = p.top;
      d.ratio = p.ratio;
      d.zoom = p.zoom;
      if (persist) guard(flush);
    });
    ipcMain.on("edit", (e, id, text, revision) => {
      const w = desks.get(e.sender.id);
      if (!w || moving?.doc.id === id) return;
      const d = find(w, id);
      if (!d || revision <= d.revision) return;
      d.revision = revision;
      d.text = text;
      d.dirty = d.baseline !== text;
      clearTimeout(dirtyTimer);
      dirtyTimer = setTimeout(() => guard(flush), 350);
    });
    ipcMain.handle("theme", (e, t: Task) => {
      const { win } = owner(e.sender.id);
      const filters = [{ name: "MDReader 主题", extensions: ["json"] }];
      if (t.op === "import") {
        const file = dialog.showOpenDialogSync(win, { filters, properties: ["openFile"] })?.[0];
        if (!file) return;
        if (fs.statSync(file).size > 2 * 1024 * 1024) throw Error("主题文件超过 2 MB");
        let data: unknown;
        try {
          data = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
        } catch {
          throw Error("无法读取主题 JSON，请检查文件格式");
        }
        return parseThemes(data);
      }
      if (t.op === "export") {
        const themes = settings.palettes
          .filter((x) => t.ids.includes(x.id))
          .map(({ name, colors }) => ({ name, colors }));
        if (!themes.length) throw Error("请选择要导出的主题");
        const file = dialog.showSaveDialogSync(win, { defaultPath: "MDReader-themes.json", filters });
        if (file) write(file, JSON.stringify({ version: 1, themes }, null, 2));
        return;
      }
      if (t.op !== "save" || settings.generation !== t.generation)
        throw Error("其他窗口已更新主题，请检查最新配色后重试");
      const lib = validateLibrary(t);
      lib.generation++;
      const next = { ...settings, ...lib };
      write(prefs, JSON.stringify(next));
      settings = next;
      for (const w of desks.values()) if (!w.win.isDestroyed()) w.win.webContents.send("colors", lib);
    });
    ipcMain.on("fullscreen", (e) => {
      const { win } = owner(e.sender.id);
      win.setFullScreen(!win.isFullScreen());
    });
    ipcMain.on("link", (e, url) => {
      const { win } = owner(e.sender.id);
      if (
        /^https?:\/\//i.test(url) &&
        !dialog.showMessageBoxSync(win, {
          message: "在浏览器中打开链接？",
          detail: url,
          buttons: ["打开", "取消"],
          defaultId: 1,
          cancelId: 1,
        })
      )
        void shell.openExternal(url);
    });
    ipcMain.handle("file", async (e, action: Action, id: string, arg) => {
      const w = owner(e.sender.id),
        d = find(w, id);
      if (!d || moving || quitting) throw Error("窗口状态已变更，请稍后重试");
      switch (action) {
        case "tree": {
          const file = await member(rootFor(d, arg.up), arg.relative);
          if (!moving && !quitting && w.active === id && /\.(md|markdown)$/i.test(file))
            openFiles(w, [file]);
          return;
        }
        case "drag":
          drag(w, d, arg);
          return;
        case "window": {
          const next = desk();
          blank(next);
          launch(next);
          return;
        }
        case "move":
          split(w, d, arg);
          return;
        case "quit":
          quit(w);
          return;
        case "open": {
          const files = dialog.showOpenDialogSync(w.win, {
            filters,
            properties: ["openFile", "multiSelections"],
          });
          if (files?.length) openFiles(w, files);
          return;
        }
        case "drop":
          if (Array.isArray(arg)) openFiles(w, arg);
          return;
        case "recent":
          if (settings.recent.includes(arg)) openFiles(w, [arg]);
          return;
        case "save":
        case "as":
          save(w, d, action === "as");
          return;
        case "close":
          if (!confirmClose(w, [d])) return;
          removeDoc(w, d);
          flush();
          if (!w.docs.length) {
            if (windows().length > 1) {
              destroy(w);
              return;
            }
            blank(w);
          }
          break;
        case "new":
          blank(w);
          break;
        case "select":
          w.active = d.id;
          break;
      }
      send(w);
    });
    ipcMain.handle("export", async (e, id, kind, html: string) => {
      const w = owner(e.sender.id),
        win = w.win,
        d = find(w, id);
      if (!d) return false;
      const current = d.path;
      if (!["pdf", "html"].includes(kind)) return false;
      const target = dialog.showSaveDialogSync(win, {
        defaultPath: (current ? path.parse(current).name : "文档") + "-导出." + kind,
        filters: [{ name: kind, extensions: [kind] }],
      });
      if (!target) return false;
      if (locate(target)) throw Error("请勿覆盖已打开的文档");
      if (kind === "html") {
        const rel = current ? path.relative(path.dirname(target), path.dirname(current)) : "";
        const base = path.isAbsolute(rel)
          ? pathToFileURL(rel).href
          : rel.split(path.sep).map(encodeURIComponent).join("/") || ".";
        write(
          target,
          html
            .replace(`<base href="mdasset://${id}/">`, "")
            .replaceAll(`mdasset://${id}/`, base + "/")
            .replaceAll("mdasset: &apos;self&apos;", "&apos;self&apos;"),
        );
      } else {
        const print = new BrowserWindow({
          show: false,
          webPreferences: { sandbox: true, javascript: false, nodeIntegration: false },
        });
        lock(print);
        const temp = local("print-" + randomUUID()) + ".html";
        try {
          write(temp, html);
          await print.loadFile(temp);
          write(
            target,
            await print.webContents.printToPDF({
              printBackground: true,
              pageSize: "A4",
              margins: { top: 0.4, left: 0.4, right: 0.4, bottom: 0.4 },
            }),
          );
        } finally {
          print.destroy();
          fs.rmSync(temp, { force: true });
        }
      }
      return true;
    });

    const first = desk();
    restore(first);
    const files = [...argumentsFor(process.argv), ...queued.splice(0)];
    if (files.length) openFiles(first, files);
    if (!first.docs.length) {
      const welcome = fs.readFileSync(
        path.join(app.isPackaged ? process.resourcesPath : app.getAppPath(), "examples", "欢迎.md"),
        "utf8",
      );
      const d = documentFor("", welcome);
      d.title = "欢迎.md";
      add(first, d);
    }
    launch(first);
  });
  app.on("window-all-closed", () => app.quit());
}
