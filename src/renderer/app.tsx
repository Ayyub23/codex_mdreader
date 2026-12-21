import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  CodeXml,
  Columns2,
  PanelLeft,
  FilePlus2,
  FolderOpen,
  Save,
  Search,
  Ellipsis,
  Sun,
  Moon,
  Monitor,
  Scan,
  FileText,
  History,
  ChevronDown,
} from "lucide-react";
import type { EditorView } from "@codemirror/view";
import { openSearchPanel } from "@codemirror/search";
import { create, configure } from "../editor/create";
import { headings } from "../markdown/parser";
import { interact, page } from "../preview/render";
import type { Doc, Session, Bridge } from "../shared/types";
import "../styles/article.css";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github.css";
import "../styles/app.css";
const api = window.reader;
const name = (p: string) => p.split(/[\\/]/).pop() || "未命名.md";
const isHTML = (p: string) => /\.html?$/i.test(p);
const modes = ["即时", "源码", "分栏"];
const themes = ["系统", "浅色", "深色"];
const media = matchMedia("(prefers-color-scheme: dark)");
function App() {
  const host = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null),
    view = useRef<EditorView | null>(null);
  const [doc, setDoc] = useState<Doc>({ text: "", path: "" }),
    [mode, setMode] = useState(0),
    [side, setSide] = useState(true),
    [focus, setFocus] = useState(false),
    [menu, setMenu] = useState(false);
  const baseline = useRef<string | null>(""),
    last = useRef(0),
    current = useRef(doc);
  const [theme, setTheme] = useState("系统"),
    [system, setSystem] = useState(media.matches),
    [recent, setRecent] = useState<string[]>([]),
    [ratio, setRatio] = useState(50);
  const [notice, setNotice] = useState(""),
    [outline, setOutline] = useState<ReturnType<typeof headings>>([]),
    [zoom, setZoom] = useState(100);
  const dark = theme === "深色" || (theme === "系统" && system),
    web = isHTML(doc.path);
  const timer = useRef(0);
  function tell(message: string) {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 3600);
  }
  function update(d: Doc) {
    current.current = d;
    setDoc(d);
  }
  function accept(s: Session, save = false) {
    const d = s.doc,
      h = isHTML(d.path);
    setRecent(s.recent);
    setTheme(s.theme);
    baseline.current = d.dirty ? null : d.text;
    const switched = h !== isHTML(current.current.path);
    update(d);
    if (!save) {
      view.current?.destroy();
      setMode(h ? 2 : 0);
      last.current = h ? 2 : 0;
      view.current = create(host.current!, d.text, h, !h, (text) =>
        update({ ...current.current, text, dirty: text !== baseline.current }),
      );
      view.current.focus();
    } else {
      if (switched) setMode(h ? 2 : 0);
      tell("已保存 " + name(d.path));
    }
  }
  async function file(action: Parameters<Bridge["file"]>[0], arg?: number | File) {
    setMenu(false);
    try {
      const s = await api.file(action, current.current, arg);
      if (s) accept(s, action === "save" || action === "as");
    } catch (err) {
      tell(String(err));
    }
  }
  function change(n: number) {
    if (web && n === 0) n = 2;
    if (n !== 1) last.current = n;
    setMode(n);
    view.current?.focus();
  }
  function find() {
    change(1);
    if (view.current) openSearchPanel(view.current);
  }
  async function output(kind: "html" | "pdf") {
    setMenu(false);
    try {
      if (await api.export(kind, await page(doc.text, web, false))) tell("导出成功");
    } catch (err) {
      tell(String(err));
    }
  }
  useEffect(() => {
    api.closing(() => api.close(current.current));
    api
      .init()
      .then((s) => accept(s))
      .catch((err) => tell(String(err)));
    media.onchange = () => setSystem(media.matches);
  }, []);
  useEffect(() => {
    document.title = (doc.dirty ? "* " : "") + name(doc.path) + " · MDReader";
    if (!view.current || doc !== current.current) return;
    const t = setTimeout(() => api.draft(doc), 350);
    return () => clearTimeout(t);
  }, [doc]);
  useEffect(() => {
    if (view.current) configure(view.current, web, mode === 0);
  }, [mode, web]);
  useEffect(() => {
    let stale = false;
    const t = setTimeout(async () => {
      try {
        if (web) {
          const html = new DOMParser().parseFromString(doc.text, "text/html");
          let pos = 0;
          setOutline(
            [...html.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => {
              const index = doc.text.toLowerCase().indexOf("<" + h.localName, pos);
              pos = index + 1;
              return {
                label: h.textContent || "",
                level: +h.localName[1],
                line: doc.text.slice(0, Math.max(0, index)).split("\n").length,
              };
            }),
          );
        } else setOutline(headings(doc.text));
        if (mode === 2) {
          const src = await page(doc.text, web, dark);
          if (!stale && frame.current) frame.current.srcdoc = src;
        }
      } catch (err) {
        tell(String(err));
      }
    }, 150);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [doc.text, doc.path, mode, dark]);
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  function loaded() {
    const el = frame.current,
      editor = view.current?.scrollDOM,
      p = el?.contentDocument;
    if (!el || !p || !editor || !p.body) return;
    interact(p.body);
    p.onkeydown = (e) => keyHandler.current(e);
    const scroll = p.scrollingElement!;
    let source: Element | null = null,
      reset = 0;
    function sync(a: Element, b: Element) {
      if (source === b) return;
      source = a;
      b.scrollTop =
        (a.scrollTop / Math.max(1, a.scrollHeight - a.clientHeight)) * (b.scrollHeight - b.clientHeight);
      clearTimeout(reset);
      reset = window.setTimeout(() => {
        source = null;
      }, 60);
    }
    editor.onscroll = () => sync(editor, scroll);
    p.onscroll = () => sync(scroll, editor);
    sync(editor, scroll);
  }
  function jump(line: number) {
    const v = view.current!;
    v.dispatch({
      selection: { anchor: v.state.doc.line(Math.min(line, v.state.doc.lines)).from },
      scrollIntoView: true,
    });
    v.focus();
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      const k = e.key.toLowerCase();
      if (k === "escape") {
        setFocus(false);
        setMenu(false);
        return;
      }
      if (k === "f11") {
        e.preventDefault();
        api.fullscreen();
        return;
      }
      if (!e.ctrlKey || e.altKey) return;
      if (!web && ["b", "i", "k"].includes(k) && view.current) {
        e.preventDefault();
        e.stopPropagation();
        const v = view.current,
          { from, to } = v.state.selection.main;
        const a = k === "b" ? "**" : k === "i" ? "*" : "[",
          b = k === "k" ? "](https://)" : a;
        v.dispatch({
          changes: { from, to, insert: a + v.state.sliceDoc(from, to) + b },
          selection: { anchor: from + a.length, head: to + a.length },
        });
        v.focus();
        return;
      }
      const actions: Record<string, () => void> = {
        "1": () => change(0),
        "2": () => change(1),
        "3": () => change(2),
        "/": () => change(mode === 1 ? last.current : 1),
        n: () => file("new"),
        o: () => file("open"),
        s: () => file(e.shiftKey ? "as" : "save"),
        f: () => (e.shiftKey ? setFocus(!focus) : find()),
        h: find,
        l: () => setSide(!side),
        "=": () => setZoom(Math.min(160, zoom + 10)),
        "+": () => setZoom(Math.min(160, zoom + 10)),
        "-": () => setZoom(Math.max(70, zoom - 10)),
        "0": () => setZoom(100),
      };
      if (Object.hasOwn(actions, k)) {
        e.preventDefault();
        e.stopPropagation();
        actions[k]();
      }
    }
    window.addEventListener("keydown", press, true);
    keyHandler.current = press;
    return () => {
      window.removeEventListener("keydown", press, true);
    };
  });
  const Icon = [Monitor, Sun, Moon][themes.indexOf(theme)] || Monitor;
  return (
    <div
      className={"shell " + (dark ? "dark " : "") + (focus ? "focus" : "")}
      onDragOver={(e) => e.preventDefault()}
      onDropCapture={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (e.dataTransfer.files.length) file("drop", e.dataTransfer.files[0]);
      }}
      onClick={() => setMenu(false)}
    >
      <header>
        <button title="切换大纲 Ctrl+Shift+L" onClick={() => setSide(!side)}>
          <PanelLeft />
        </button>
        <button title="打开 Ctrl+O" onClick={() => file("open")}>
          <FolderOpen />
        </button>
        <button title="新建 Ctrl+N" onClick={() => file("new")}>
          <FilePlus2 />
        </button>
        <button title="保存 Ctrl+S" onClick={() => file("save")}>
          <Save />
        </button>
        <span className="filename" title={doc.path}>
          {doc.dirty ? "● " : ""}
          {name(doc.path)}
        </span>
        <nav>
          {modes.map((s, i) => {
            const M = [BookOpen, CodeXml, Columns2][i];
            return (
              <button
                key={s}
                disabled={web && i === 0}
                title={"Ctrl+" + (i + 1)}
                className={mode === i ? "active" : ""}
                onClick={() => change(i)}
              >
                <M />
                {s}
              </button>
            );
          })}
        </nav>
        <span style={{ flex: 1 }} />
        <button title="查找与替换 Ctrl+F" onClick={find}>
          <Search />
        </button>
        <button
          title={"主题 · " + theme}
          onClick={() => {
            const next = themes[(themes.indexOf(theme) + 1) % 3];
            setTheme(next);
            api.theme(next);
          }}
        >
          <Icon />
        </button>
        <button
          title="更多"
          onClick={(e) => {
            e.stopPropagation();
            setMenu(!menu);
          }}
        >
          <Ellipsis />
        </button>
      </header>
      {menu && (
        <section>
          <button onClick={() => file("as")}>
            另存为 <small>Ctrl+Shift+S</small>
          </button>
          <button onClick={() => output("html")}>导出 HTML</button>
          <button onClick={() => output("pdf")}>导出 PDF</button>
          <button onClick={() => setFocus(true)}>
            专注模式 <small>Ctrl+Shift+F</small>
          </button>
          <button onClick={() => api.fullscreen()}>
            全屏 <small>F11</small>
          </button>
        </section>
      )}
      <main>
        {side && (
          <aside>
            <b>
              <ChevronDown />
              文档大纲
            </b>
            <div className="list">
              {outline.length ? (
                outline.map((h) => (
                  <button
                    key={h.line + h.label}
                    style={{ paddingLeft: 10 + Math.min(h.level - 1, 4) * 13 }}
                    onClick={() => jump(h.line)}
                  >
                    <span>{h.label}</span>
                  </button>
                ))
              ) : (
                <p>添加标题后在这里导航</p>
              )}
            </div>
            <b>
              <History />
              最近打开
            </b>
            <div className="recent">
              {recent.length ? (
                recent.map((p, i) => (
                  <button key={p} title={p} onClick={() => file("recent", i)}>
                    <FileText />
                    <span>{name(p)}</span>
                  </button>
                ))
              ) : (
                <p>尚未打开本地文件</p>
              )}
            </div>
            <strong>
              <BookOpen /> MDReader
            </strong>
          </aside>
        )}
        <div className="work" style={{ zoom: zoom / 100 }}>
          <div ref={host} className="editor" style={{ width: mode === 2 ? ratio + "%" : "100%" }} />
          {mode === 2 && (
            <>
              <div
                className="handle"
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    const r = e.currentTarget.parentElement!.getBoundingClientRect();
                    setRatio(Math.min(78, Math.max(22, (100 * (e.clientX - r.left)) / r.width)));
                  }
                }}
              />
              <iframe title="实时预览" sandbox="allow-same-origin" ref={frame} onLoad={loaded} />
            </>
          )}
        </div>
      </main>
      {notice && <output>{notice}</output>}
      {focus && (
        <button className="back" title="退出专注 Esc" onClick={() => setFocus(false)}>
          <Scan />
        </button>
      )}
      <footer>
        <i className={doc.dirty ? "changed" : ""} />
        {doc.dirty ? "未保存" : doc.path ? "已保存" : "本地编辑"}
        <span style={{ flex: 1 }} />
        {doc.text.replace(/\s/g, "").length} 字<span>UTF-8</span>
        <span>{web ? "HTML" : "Markdown"}</span>
        <button onClick={() => setZoom(100)}>{zoom}%</button>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
