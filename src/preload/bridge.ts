import { contextBridge, ipcRenderer as ipc, webUtils } from "electron";
import type { Bridge } from "../shared/types";
const api: Bridge = {
  math: (id, r) => ipc.invoke("math", id, r),
  tree: (...args) => ipc.invoke("tree", ...args),
  strip: (value) => ipc.send("strip", value),
  hover: (point) => ipc.send("hover", point),
  marker: (fn) => ipc.on("marker", (_, x) => fn(x)),
  init: () => ipc.invoke("init"),
  file: (action, id, arg) =>
    ipc.invoke(
      "file",
      action,
      id,
      action === "drop" && Array.isArray(arg) ? arg.map((f) => webUtils.getPathForFile(f)) : arg,
    ),
  edit: (...args) => ipc.send("edit", ...args),
  position: (...args) => ipc.send("position", ...args),
  session: (fn) => ipc.on("session", (_, s) => fn(s)),
  ready: (id, nonce) => ipc.send("ready", id, nonce),
  theme: (v) => ipc.invoke("theme", v),
  colors: (fn) => ipc.on("colors", (_, v) => fn(v)),
  fullscreen: () => ipc.send("fullscreen"),
  export: (...args) => ipc.invoke("export", ...args),
  link: (url) => ipc.send("link", url),
};
contextBridge.exposeInMainWorld("reader", api);
