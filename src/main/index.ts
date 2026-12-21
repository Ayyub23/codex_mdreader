import { app, BrowserWindow, dialog, ipcMain, net, protocol, shell, session } from "electron";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { load, resource, write } from "../services/files";
import type { Doc } from "../shared/types";
protocol.registerSchemesAsPrivileged([
  {
    scheme: "mdasset",
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);
if (process.env.MDR_TEST_DIR && !app.isPackaged) app.setPath("userData", process.env.MDR_TEST_DIR);
const local = (name: string) => path.join(app.getPath("userData"), name + ".json");
const prefs = local("prefs"),
  draft = local("draft");
let win: BrowserWindow,
  current = "",
  canClose = false,
  busy = false;
let lastSource: string | null = null;
let settings: { recent: string[]; theme: string } = { recent: [], theme: "系统" };
function snapshot(doc: Doc) {
  return { doc, ...settings };
}
function remember(file: string) {
  current = file;
  if (file) {
    settings.recent = [file, ...settings.recent.filter((x) => x !== file)].slice(0, 10);
    write(prefs, JSON.stringify(settings));
  }
}
function discard(doc: Doc) {
  return (
    !doc.dirty ||
    dialog.showMessageBoxSync(win, {
      type: "warning",
      message: "放弃尚未保存的修改？",
      buttons: ["返回编辑", "放弃修改"],
      cancelId: 0,
      defaultId: 0,
    }) === 1
  );
}
function retain(doc: Doc) {
  if (doc.dirty) write(draft, JSON.stringify({ ...doc, path: current }));
  else fs.rmSync(draft, { force: true });
}
function lock(w: BrowserWindow) {
  w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  w.webContents.on("will-frame-navigate", (e) => e.preventDefault());
}
app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  protocol.handle("mdasset", async (req) => {
    try {
      const file = resource(current ? path.dirname(current) : "", req.url);
      if (file) return await net.fetch(pathToFileURL(file).href);
    } catch {}
    return new Response("不可访问", { status: 404 });
  });
  win = new BrowserWindow({
    width: 1220,
    height: 840,
    minWidth: 790,
    minHeight: 520,
    backgroundColor: "#faf9f6",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "../preload/bridge.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.removeMenu();
  lock(win);
  win.on("close", (e) => {
    if (!canClose && !win.webContents.isCrashed()) {
      e.preventDefault();
      win.webContents.send("closing");
    }
  });
  ipcMain.on("close", (_, doc) => {
    if (!busy && discard(doc)) {
      retain({ ...doc, dirty: false });
      canClose = true;
      win.close();
    }
  });
  ipcMain.handle("init", () => {
    if (fs.existsSync(prefs))
      try {
        settings = JSON.parse(fs.readFileSync(prefs, "utf8"));
      } catch {}
    if (fs.existsSync(draft)) {
      try {
        const d: Doc = JSON.parse(fs.readFileSync(draft, "utf8"));
        if (
          (!app.isPackaged && process.env.MDR_TEST_DIR && process.env.MDR_RECOVER === "1") ||
          !dialog.showMessageBoxSync(win, {
            message: "发现上次未保存的草稿",
            buttons: ["恢复", "放弃草稿"],
            cancelId: 0,
          })
        ) {
          current = d.path;
          lastSource = d.text;
          return snapshot(d);
        }
        fs.rmSync(draft);
      } catch {
        dialog.showErrorBox("草稿读取失败", "请检查 " + draft);
      }
    }
    const arg = process.argv
      .slice(app.isPackaged ? 1 : 2)
      .find((s) => /\.(md|markdown|html?|txt)$/i.test(s));
    if (arg)
      try {
        const text = load(path.resolve(arg));
        lastSource = text;
        remember(path.resolve(arg));
        return snapshot({ path: current, text });
      } catch (err) {
        dialog.showErrorBox("打开失败", String(err));
      }
    return snapshot({
      path: "",
      text: fs.readFileSync(
        path.join(app.isPackaged ? process.resourcesPath : app.getAppPath(), "examples", "欢迎.md"),
        "utf8",
      ),
    });
  });
  ipcMain.on("theme", (_, theme) => {
    settings.theme = theme;
    write(prefs, JSON.stringify(settings));
  });
  ipcMain.on("fullscreen", () => win.setFullScreen(!win.isFullScreen()));
  ipcMain.on("draft", (_, doc) => {
    if (doc.path === current)
      try {
        retain(doc);
      } catch (err) {
        dialog.showErrorBox("草稿写入失败", String(err));
      }
  });
  ipcMain.on("link", (_, url) => {
    if (
      /^https?:\/\//i.test(url) &&
      !dialog.showMessageBoxSync(win, {
        message: "用浏览器打开链接？",
        detail: url,
        buttons: ["打开", "取消"],
        defaultId: 1,
        cancelId: 1,
      })
    )
      void shell.openExternal(url);
  });
  const filters = [
    { name: "Markdown", extensions: ["md", "markdown"] },
    { name: "HTML", extensions: ["html", "htm"] },
    { name: "纯文本", extensions: ["txt"] },
  ];
  ipcMain.handle("file", (_, action, doc: Doc, arg) => {
    if (busy) return null;
    busy = true;
    try {
      let file = current,
        text = doc.text;
      if (action === "save" || action === "as") {
        if (!file || action === "as")
          file = dialog.showSaveDialogSync(win, { defaultPath: current || "未命名.md", filters }) || "";
        if (!file) return null;
        if (
          file === current &&
          fs.existsSync(file) &&
          doc.dirty &&
          lastSource !== null &&
          load(file) !== lastSource
        ) {
          if (
            dialog.showMessageBoxSync(win, {
              message: "磁盘文件已更改。覆盖外部修改？",
              buttons: ["取消", "覆盖"],
              cancelId: 0,
              defaultId: 0,
            }) !== 1
          )
            return null;
        }
        write(file, text);
      } else {
        if (action === "new") {
          file = "";
          text = "";
        } else {
          file =
            action === "open"
              ? dialog.showOpenDialogSync(win, { filters, properties: ["openFile"] })?.[0]
              : action === "recent"
                ? settings.recent[arg]
                : arg;
          if (!file) return null;
          text = load(file);
        }
        if (!discard(doc)) return null;
      }
      lastSource = text;
      remember(file);
      retain({ path: file, text });
      return snapshot({ path: file, text });
    } finally {
      busy = false;
    }
  });
  ipcMain.handle("export", async (_, kind, html: string) => {
    if (!["pdf", "html"].includes(kind)) return false;
    const target = dialog.showSaveDialogSync(win, {
      defaultPath: (current ? path.parse(current).name : "文档") + "-导出." + kind,
      filters: [{ name: kind, extensions: [kind] }],
    });
    if (!target) return false;
    if (kind === "html") {
      const rel = current ? path.relative(path.dirname(target), path.dirname(current)) : "";
      const base = path.isAbsolute(rel)
        ? pathToFileURL(rel).href
        : rel.split(path.sep).map(encodeURIComponent).join("/") || ".";
      write(
        target,
        html
          .replace('<base href="mdasset://doc/">', "")
          .replaceAll("mdasset://doc/", base + "/")
          .replaceAll("mdasset: &apos;self&apos;", "&apos;self&apos;"),
      );
    } else {
      const print = new BrowserWindow({
        show: false,
        webPreferences: { sandbox: true, javascript: false, nodeIntegration: false },
      });
      lock(print);
      const temp = local("print-" + Date.now()) + ".html";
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
  await win.loadFile(path.join(__dirname, "../index.html"));
});
app.on("window-all-closed", () => app.quit());
