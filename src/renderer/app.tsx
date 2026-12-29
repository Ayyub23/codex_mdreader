import { Manager } from "./manager";
import { applyMath } from "../markdown/science";
import { detect } from "../markdown/parser";
import { refreshMath } from "../editor/live";
import { group, initial, effective } from "../shared/math";
import { Tree } from "./tree";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  X,
  AppWindow,
  ArrowUpRight,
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
import { capture, create, configure } from "../editor/create";
import { headings } from "../markdown/parser";
import { interact, scope, page } from "../preview/render";
import type { Doc, Session, Action } from "../shared/types";
import "../styles/article.css";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github.css";
import "../styles/app.css";
const api = window.reader;
const name = (p: string) => p.split(/[\\/]/).pop() || "未命名.md";
const isHTML = (p: string) => /\.html?$/i.test(p);
const modes = ["即时", "源码", "分栏"];
import { Themes } from "./themes";
import { initialLibrary, preset, variables, light, presets, type Scheme } from "../shared/themes";
const media = matchMedia("(prefers-color-scheme: dark)");
function App() {
  const host = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null),
    view = useRef<EditorView | null>(null);
  const [doc, setDoc] = useState<Doc>({
      text: "",
      path: "",
      id: "",
      title: "MDReader",
      dirty: false,
      baseline: "",
      revision: 0,
      mode: 0,
      last: 0,
      top: 0,
      ratio: 50,
    }),
    [mode, setMode] = useState(0),
    [side, setSide] = useState(true),
    [focus, setFocus] = useState(false),
    [menu, setMenu] = useState(false);
  const [tree, setTree] = useState(false),
    [marker, setMarker] = useState<number | null>(null);
  const pointer = useRef<{ x: number; y: number; drag: boolean; id: string } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = strip.current!;
    function measure() {
      const { top, bottom } = el.getBoundingClientRect();
      api.strip({
        top,
        bottom,
        edges: Array.from(el.querySelectorAll(".tab"), (t) => {
          const { left, right } = t.getBoundingClientRect();
          return [left, right];
        }),
      });
    }
    measure();
    window.addEventListener("resize", measure);
    el.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      el.removeEventListener("scroll", measure, true);
    };
  });
  function cancelDrag() {
    if (pointer.current) api.hover(null);
    pointer.current = null;
  }
  const [tabs, setTabs] = useState<Doc[]>([]),
    [context, setContext] = useState<{ id: string; x: number; y: number } | null>(null),
    [moving, setMoving] = useState(false);
  const cache = useRef(new Map<string, { state: unknown; top: number }>());
  const busy = useRef(false),
    last = useRef(0),
    current = useRef(doc);
  const [lib, setLib] = useState(initialLibrary),
    [panel, open] = useState(""),
    [draft, preview] = useState<Scheme>(),
    [system, setSystem] = useState(media.matches),
    [recent, setRecent] = useState<string[]>([]),
    [ratio, setRatio] = useState(50);
  const [notice, setNotice] = useState(""),
    [outline, setOutline] = useState<ReturnType<typeof headings>>([]),
    [zoom, setZoom] = useState(100);
  const active = lib.palettes.find((x) => x.id === lib.theme) ?? preset(lib.theme, system);
  const scheme = draft ?? active,
    vars = variables(scheme);
  const dark = light(scheme.colors.bg!) < 0.179,
    web = isHTML(doc.path);
  const plainCode = !!scheme.colors.syntax || light(vars["--code"]) < 0.45;
  const timer = useRef(0);
  const [manager, setManager] = useState(false),
    [math, setMath] = useState(initial),
    [missing, setMissing] = useState<string[]>([]),
    [warning, setWarning] = useState(""),
    [ignored, ignore] = useState(""),
    [installing, setInstalling] = useState(false);
  const token = doc.id + missing.join() + warning;
  async function install() {
    setInstalling(true);
    try {
      await api.math(doc.id, { op: "install", names: missing });
    } catch (e) {
      tell(String(e));
    } finally {
      setInstalling(false);
    }
  }
  function tell(message: string) {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 3600);
  }

  function remember(flush = false) {
    const v = view.current,
      d = current.current;
    if (!v || !d.id) return;
    d.top = v.scrollDOM.scrollTop;
    api.position(d.id, { mode: d.mode, last: d.last, top: d.top, ratio: d.ratio, zoom: d.zoom }, flush);
  }
  function adjust(step: number) {
    const d = current.current;
    d.zoom = step ? Math.min(300, Math.max(50, (d.zoom ?? 100) + step)) : 100;
    setZoom(d.zoom);
    remember();
    view.current?.requestMeasure();
  }
  function wheel(e: WheelEvent) {
    if (!e.ctrlKey || e.altKey || !e.deltaY) return;
    e.preventDefault();
    adjust(e.deltaY < 0 ? 10 : -10);
  }
  useEffect(() => {
    const el = host.current!;
    el.addEventListener("wheel", wheel, { passive: false, capture: true });
    return () => el.removeEventListener("wheel", wheel, true);
  }, []);
  function changed(text: string) {
    const d = current.current;
    const next = { ...d, text, revision: d.revision + 1, dirty: text !== d.baseline };
    current.current = next;
    setDoc(next);
    setTabs((old) => old.map((t) => (t.id === d.id ? next : t)));
    api.edit(d.id, text, next.revision);
  }
  function accept(s: Session) {
    s = { ...s, docs: s.docs.map((d) => ({ ...d })) };
    const prev = current.current;
    const d = s.docs.find((t) => t.id === s.active)!;
    const old = view.current;
    const switching = prev.id !== d.id;
    applyMath(s.math);
    setMath(s.math);
    if (switching) {
      setMissing([]);
      setWarning("");
      setManager(false);
    } else old?.dispatch({ effects: refreshMath.of(null) });
    if (old && switching) {
      if (s.docs.some((t) => t.id === prev.id)) {
        remember(true);
        cache.current.set(prev.id, { state: capture(old), top: prev.top });
      }
      old.destroy();
      view.current = null;
    }
    for (const id of cache.current.keys())
      if (!s.docs.some((t) => t.id === id)) cache.current.delete(id);
    if (!switching && prev.revision > d.revision) {
      d.text = prev.text;
      d.revision = prev.revision;
      d.dirty = d.text !== d.baseline;
    }
    current.current = d;
    setDoc(d);
    setTabs(s.docs);
    setRecent(s.recent);
    setLib({ theme: s.theme, palettes: s.palettes, generation: s.generation });
    setMode(d.mode);
    last.current = d.last;
    setRatio(d.ratio);
    setZoom(d.zoom ?? 100);
    if (s.message) tell(s.message);
    if (busy.current && !switching) view.current?.focus();
    busy.current = false;
    setMoving(false);
    if (switching) {
      scope(d.id);
      setOutline([]);
      const saved = cache.current.get(d.id);
      const v = create(
        host.current!,
        d.text,
        isHTML(d.path),
        d.mode === 0,
        changed,
        s.transfer === true ? undefined : (s.transfer ?? saved?.state),
      );
      cache.current.delete(d.id);
      view.current = v;
      v.focus();
      if (s.transfer && s.nonce) api.ready(d.id, s.nonce);
      const top = saved?.top ?? d.top;
      v.scrollDOM.addEventListener("scroll", () => {
        if (view.current === v) remember();
      });
      requestAnimationFrame(() => {
        if (view.current !== v) return;
        v.scrollDOM.scrollTop = top;
        v.requestMeasure({
          read: () => top,
          write: (value) => {
            if (view.current === v) v.scrollDOM.scrollTop = value;
          },
        });
      });
    }
  }
  async function file(action: Action, arg?: unknown, id = current.current.id) {
    if (!id || busy.current) return;
    setMenu(false);
    setContext(null);
    try {
      remember(true);
      if (action === "move" || action === "drag") {
        const state =
          id === current.current.id ? capture(view.current!) : (cache.current.get(id)?.state ?? true);
        arg = action === "drag" ? { point: arg, state } : state;
        busy.current = true;
        setMoving(true);
        view.current?.contentDOM.blur();
      }
      await api.file(action, id, arg);
    } catch (err) {
      setMoving(false);
      busy.current = false;
      tell(String(err));
    }
  }
  function select(id: string) {
    if (id !== current.current.id) void file("select", undefined, id);
  }
  function cycle(step: number) {
    const i = tabs.findIndex((t) => t.id === current.current.id);
    if (i >= 0) select(tabs[(i + step + tabs.length) % tabs.length].id);
  }
  function change(n: number) {
    if (web && n === 0) n = 2;
    if (n !== 1) last.current = n;
    current.current.mode = n;
    current.current.last = last.current;
    remember();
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
      if (await api.export(doc.id, kind, await page(doc.text, web, false, doc.id))) tell("导出成功");
    } catch (err) {
      tell(String(err));
    }
  }
  useEffect(() => {
    api.marker(setMarker);
    api.session(accept);
    api.colors(setLib);
    api
      .init()
      .then((s) => accept(s))
      .catch((err) => tell(String(err)));
    media.onchange = () => setSystem(media.matches);
  }, []);
  useEffect(() => {
    document.title = (doc.dirty ? "* " : "") + doc.title + " · MDReader";
  }, [doc]);
  useEffect(() => {
    if (view.current) configure(view.current, web, mode === 0);
  }, [mode, web, doc.id]);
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
        } else {
          setOutline(headings(doc.text));
          const { names, ambiguous } = detect(doc.text),
            cfg = effective(math);
          const disabled = names.filter((n) => !cfg.enabled[n]);
          setMissing(names.filter((n) => cfg.enabled[n] && !math.installed[group(n)]));
          setWarning(
            ambiguous
              ? "无法判断 \\qty，请检查单位或括号"
              : disabled.length
                ? "已禁用 " + disabled.join("、")
                : "",
          );
        }
        if (web) {
          setWarning("");
          setMissing([]);
        }
        if (mode === 2) {
          const src = await page(doc.text, web, false, doc.id);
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
  }, [doc.id, doc.text, doc.path, mode, math]);
  function paint() {
    const body = frame.current?.contentDocument?.body;
    if (web || !body?.classList.contains("article")) return;
    body.classList.add("painted");
    body.classList.toggle("plain-code", plainCode);
    for (const [key, value] of Object.entries(vars)) body.style.setProperty(key, value);
  }
  useLayoutEffect(paint, [scheme, web]);
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  function loaded() {
    const el = frame.current,
      editor = view.current?.scrollDOM,
      p = el?.contentDocument;
    if (!el || !p || !editor || !p.body) return;
    paint();
    interact(p.body);
    p.addEventListener("wheel", wheel, { passive: false, capture: true });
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
      if (e.target instanceof Element && e.target.closest("input,textarea,dialog")) return;
      if (busy.current) {
        e.preventDefault();
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "escape") {
        cancelDrag();
        setContext(null);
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
        n: () => file(e.shiftKey ? "window" : "new"),
        t: () => file("new"),
        w: () => file("close"),
        tab: () => cycle(e.shiftKey ? -1 : 1),
        q: () => file("quit"),
        o: () => file("open"),
        s: () => file(e.shiftKey ? "as" : "save"),
        f: () => (e.shiftKey ? setFocus(!focus) : find()),
        h: find,
        l: () => setSide(!side),
        "=": () => adjust(10),
        "+": () => adjust(10),
        "-": () => adjust(-10),
        "0": () => adjust(0),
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
  const Icon = [Monitor, Sun, Moon][presets.indexOf(lib.theme)] || Monitor;
  return (
    <div
      style={vars}
      className={
        "shell painted " +
        (plainCode ? "plain-code " : "") +
        (dark ? "dark " : "") +
        (focus ? "focus" : "")
      }
      onDragOver={(e) => e.preventDefault()}
      onDropCapture={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (e.dataTransfer.files.length) file("drop", Array.from(e.dataTransfer.files));
      }}
      onClick={() => {
        if (panel === "menu") open("");
        setMenu(false);
        setContext(null);
      }}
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
          {doc.title}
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
          title={"主题 · " + active.name}
          disabled={panel === "edit"}
          onClick={(e) => {
            e.stopPropagation();
            setMenu(false);
            open(panel === "menu" ? "" : "menu");
          }}
        >
          <Icon />
        </button>
        <button
          title="更多"
          onClick={(e) => {
            e.stopPropagation();
            if (panel === "menu") open("");
            setMenu(!menu);
          }}
        >
          <Ellipsis />
        </button>
      </header>
      <div className="tabbar" ref={strip}>
        {marker !== null && <div className="insert-line" style={{ left: marker }} />}
        <div
          className="tabs"
          role="tablist"
          aria-label="打开的文档"
          onWheel={(e) => {
            if (e.deltaY) e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          {tabs.map((t) => (
            <div
              key={t.id}
              className={"tab " + (doc.id === t.id ? "selected" : "")}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu(false);
                setContext({ id: t.id, x: Math.min(e.clientX, innerWidth - 250), y: e.clientY });
              }}
            >
              <button
                ref={(el) => {
                  if (el && t.id === doc.id) el.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}
                role="tab"
                aria-selected={doc.id === t.id}
                title={t.path || t.title}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  pointer.current = { x: e.clientX, y: e.clientY, id: t.id, drag: false };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const p = pointer.current;
                  if (!p || p.id !== t.id || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  if (!p.drag && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 7) return;
                  p.drag = true;
                  api.hover({ x: e.clientX, y: e.clientY });
                }}
                onPointerCancel={cancelDrag}
                onLostPointerCapture={cancelDrag}
                onPointerUp={(e) => {
                  const p = pointer.current;
                  cancelDrag();
                  if (p?.drag) void file("drag", { x: e.clientX, y: e.clientY }, p.id);
                  else if (p) select(p.id);
                }}
                onClick={(e) => {
                  if (!e.detail) select(t.id);
                }}
              >
                {isHTML(t.path) ? <CodeXml /> : <FileText />}
                <span>
                  {t.title}
                  {t.path && tabs.some((other) => other.id !== t.id && other.title === t.title)
                    ? " · " + t.path.split(/[\\/]/).at(-2)
                    : ""}
                </span>
                {t.dirty && <i aria-label="未保存" />}
              </button>
              <button title="关闭标签 Ctrl+W" onClick={() => file("close", undefined, t.id)}>
                <X />
              </button>
            </div>
          ))}
        </div>
        <button title="新建标签 Ctrl+T" onClick={() => file("new")}>
          <Plus />
        </button>
        <button className="detach" title="移到新窗口" onClick={() => file("move")}>
          <ArrowUpRight />
        </button>
      </div>
      {moving && <div className="moving">正在移动文档…</div>}
      {context && (
        <section style={{ left: context.x, top: context.y, right: "auto" }}>
          <button onClick={() => file("move", undefined, context.id)}>
            <AppWindow />
            移到新窗口
          </button>
          <button onClick={() => file("close", undefined, context.id)}>关闭标签</button>
        </section>
      )}
      {menu && (
        <section>
          <button onClick={() => setManager(true)}>LaTeX 扩展与宏</button>
          <button onClick={() => file("window")}>
            新建窗口 <small>Ctrl+Shift+N</small>
          </button>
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
          <button onClick={() => file("quit")}>
            退出全部窗口 <small>Ctrl+Q</small>
          </button>
        </section>
      )}
      {manager && <Manager id={doc.id} state={math} close={() => setManager(false)} />}
      {!web && (missing.length > 0 || warning) && ignored !== token && (
        <div className="missing">
          <span>
            {missing.length ? "缺少 " + missing.join("、") + "  " : ""}
            {warning}
          </span>
          {!!missing.length && (
            <button disabled={installing} onClick={install}>
              {installing ? "安装中…" : "一键安装"}
            </button>
          )}
          <button onClick={() => setManager(true)}>管理扩展</button>
          <button onClick={() => ignore(token)}>忽略</button>
        </div>
      )}
      <Themes mode={panel} open={open} lib={lib} active={active} preview={preview} />
      <main>
        {side && (
          <aside>
            <div className="switches">
              <button className={tree ? "chosen" : ""} onClick={() => setTree(true)}>
                文件
              </button>
              <button className={!tree ? "chosen" : ""} onClick={() => setTree(false)}>
                大纲
              </button>
            </div>
            {tree ? (
              <Tree key={doc.id + doc.path} doc={doc} />
            ) : (
              <>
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
              </>
            )}
            <b>
              <History />
              最近打开
            </b>
            <div className="recent">
              {recent.length ? (
                recent.map((p) => (
                  <button key={p} title={p} onClick={() => file("recent", p)}>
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
                    current.current.ratio = Math.min(
                      78,
                      Math.max(22, (100 * (e.clientX - r.left)) / r.width),
                    );
                    setRatio(current.current.ratio);
                    remember();
                  }
                }}
              />
              <iframe
                key={doc.id}
                title="实时预览"
                sandbox="allow-same-origin"
                ref={frame}
                onLoad={loaded}
              />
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
        <div className="zoom-controls">
          <button title="缩小 Ctrl+-" disabled={zoom === 50} onClick={() => adjust(-10)}>
            −
          </button>
          <button title="恢复 100% Ctrl+0" onClick={() => adjust(0)}>
            {zoom}%
          </button>
          <button title="放大 Ctrl++" disabled={zoom === 300} onClick={() => adjust(10)}>
            ＋
          </button>
        </div>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
