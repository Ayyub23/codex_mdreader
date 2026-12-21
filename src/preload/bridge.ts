import { contextBridge, ipcRenderer as ipc, webUtils } from "electron";
import type { Bridge } from "../shared/types";
const api: Bridge = {
  init: () => ipc.invoke("init"),
  file: (action, doc, arg) =>
    ipc.invoke("file", action, doc, typeof arg === "object" ? webUtils.getPathForFile(arg) : arg),
  draft: (doc) => ipc.send("draft", doc),
  theme: (value) => ipc.send("theme", value),
  fullscreen: () => ipc.send("fullscreen"),
  export: (kind, html) => ipc.invoke("export", kind, html),
  link: (url) => ipc.send("link", url),
  closing: (fn) => ipc.on("closing", () => fn()),
  close: (doc) => ipc.send("close", doc),
};
contextBridge.exposeInMainWorld("reader", api);
