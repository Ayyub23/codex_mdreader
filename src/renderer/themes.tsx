import { useState, useEffect, useRef } from "react";
import { X, RotateCcw, Check, Palette } from "lucide-react";
import {
  palette,
  presets,
  unique,
  validName,
  labels,
  contrast,
  type Scheme,
  type SavedTheme,
  type Library,
  type Key,
} from "../shared/themes";
const keys = Object.keys(labels) as Key[];
function Color({ k, draft, set }: { k: Key; draft: Scheme; set: (s: Scheme) => void }) {
  const value = palette(draft)[k];
  const [text, change] = useState(value);
  useEffect(() => change(value), [value]);
  function update(v?: string) {
    const colors = { ...draft.colors };
    if (v) colors[k] = v;
    else delete colors[k];
    set({ ...draft, colors });
  }
  return (
    <div className="tone">
      <label>
        {labels[k]}
        <input
          type="color"
          aria-label={labels[k] + "取色"}
          value={value}
          onChange={(e) => update(e.target.value)}
        />
      </label>
      <input
        aria-label={labels[k] + "色值"}
        value={text}
        maxLength={7}
        pattern="#[0-9a-fA-F]{6}"
        onBlur={() => change(value)}
        onChange={(e) => {
          const v = e.target.value;
          change(v);
          if (/^#[0-9a-f]{6}$/i.test(v)) update(v);
        }}
      />
      {keys.indexOf(k) > 2 && (
        <button title={labels[k] + "恢复自动"} disabled={!draft.colors[k]} onClick={() => update()}>
          <RotateCcw />
        </button>
      )}
    </div>
  );
}
type Props = {
  lib: Library;
  active: Scheme;
  mode: string;
  open: (m: string) => void;
  preview: (s?: Scheme) => void;
};
export function Themes({ lib, active, mode, open, preview }: Props) {
  const { theme, palettes } = lib;
  const [error, warn] = useState(""),
    [picked, pick] = useState<string[]>([]);
  const [draft, set] = useState<Scheme>(active);
  const [original, start] = useState<SavedTheme>();
  const [pending, load] = useState<Scheme[]>([]);
  const [choices, choose] = useState<string[]>([]);
  const [revision, mark] = useState(0);
  const [dirty, flag] = useState(false);
  const [busy, lock] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const names = [...presets, ...palettes.map((x) => x.name)];
  const current = palettes.find((x) => x.id === theme);
  function close() {
    preview();
    open("");
    warn("");
    load([]);
    flag(false);
    pick([]);
  }
  function dismiss() {
    if (!busy && (!dirty || window.confirm("放弃未保存的配色？选择取消可返回继续编辑并保存。"))) close();
  }
  useEffect(() => {
    if (mode === "manage") modal.current?.showModal();
  }, [mode]);
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape" && mode && mode !== "manage") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dismiss();
      }
    }
    window.addEventListener("keydown", esc, true);
    return () => window.removeEventListener("keydown", esc, true);
  });
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    warn("");
    lock(true);
    try {
      await fn();
    } catch (e) {
      warn(String(e).split("Error: ").at(-1) ?? "操作失败");
    } finally {
      lock(false);
    }
  }
  async function commit(id: string, list = palettes) {
    await window.reader.theme({ op: "save", theme: id, palettes: list, generation: lib.generation });
    close();
  }
  function edit(s: Scheme, source?: SavedTheme) {
    const next = { name: source ? s.name : unique(s.name, names), colors: { ...s.colors } };
    pick([]);
    start(source);
    set(next);
    preview(next);
    open("edit");
    flag(false);
    warn("");
  }
  function update(s: Scheme) {
    set(s);
    preview(s);
    flag(true);
    warn("");
  }
  function save(copy: boolean) {
    const id = copy || !original ? crypto.randomUUID() : original.id;
    const remaining = palettes.filter((x) => x.id !== id);
    const name = copy ? unique(draft.name.trim(), names) : draft.name.trim();
    if (!validName(name) || presets.includes(name) || remaining.some((x) => x.name === name))
      throw Error("请输入未使用的主题名称（1 至 60 字）");
    return commit(id, [...remaining, { id, name, colors: draft.colors }]);
  }
  async function importFile() {
    const data = await window.reader.theme({ op: "import" });
    if (!data) return;
    load(data);
    mark(lib.generation);
    choose(data.map(() => "copy"));
  }
  function applyImport() {
    if (revision !== lib.generation) throw Error("主题列表已变化，请返回重新导入");
    const list = [...palettes];
    pending.forEach((s, i) => {
      if (choices[i] === "skip") return;
      const old = palettes.find((x) => x.name === s.name);
      if (old && choices[i] === "replace")
        list[list.findIndex((x) => x.id === old.id)] = { ...s, id: old.id };
      else
        list.push({
          ...s,
          id: crypto.randomUUID(),
          name: unique(s.name, [...presets, ...list.map((x) => x.name)]),
        });
    });
    return commit(theme, list);
  }
  const safe =
    contrast(active.colors.bg!, active.colors.ink!) < 4.5 ||
    contrast(active.colors.bg!, active.colors.accent!) < 3;
  const status = error && <div role="alert">{error}</div>;
  if (mode === "menu")
    return (
      <section className={safe ? "themes safe-palette" : "themes"} onClick={(e) => e.stopPropagation()}>
        {[...presets.map((name) => ({ name, id: name })), ...palettes].map((x) => (
          <button key={x.id} disabled={busy} onClick={() => run(() => commit(x.id))}>
            <span>{x.name}</span>
            {theme === x.id && <Check />}
          </button>
        ))}
        <hr />
        <button onClick={() => edit(active, current)}>
          自定义配色
          <Palette />
        </button>
        <button
          onClick={() => {
            warn("");
            open("manage");
          }}
        >
          管理主题
        </button>
        {status}
      </section>
    );
  if (mode === "edit") {
    const c = palette(draft);
    const conflict =
      original &&
      JSON.stringify(palettes.find((x) => x.id === original.id)) !== JSON.stringify(original);
    const pairs: [Key, Key][] = [
      ["bg", "ink"],
      ["bg", "accent"],
      ["bg", "heading"],
      ["bg", "link"],
      ["bg", "quote"],
      ["bar", "icons"],
      ["side", "sideText"],
      ["tabs", "tabText"],
      ["foot", "footText"],
      ["code", "syntax"],
      ["selected", "accent"],
      ["chosen", "sideText"],
    ];
    const low = pairs.filter(([a, b]) => contrast(c[a], c[b]) < 4.5).map(([, b]) => labels[b]);
    const field = (k: Key) => <Color key={k} k={k} draft={draft} set={update} />;
    return (
      <div className={low.length ? "customize safe-palette" : "customize"}>
        <div className="theme-row">
          <b>自定义配色</b>
          <input
            aria-label="主题名称"
            maxLength={60}
            value={draft.name}
            onChange={(e) => update({ ...draft, name: e.target.value })}
          />
          <button className="apply" disabled={busy || !!conflict} onClick={() => run(() => save(false))}>
            保存主题
          </button>
          {original && (
            <button disabled={busy} onClick={() => run(() => save(true))}>
              另存副本
            </button>
          )}
          <button disabled={busy} onClick={close}>
            取消
          </button>
          <button title="收起配色工具栏" onClick={dismiss}>
            <X />
          </button>
        </div>
        <div className="theme-row">{keys.slice(0, 3).map(field)}</div>
        <details>
          <summary>高级分区配色</summary>
          <div className="tone-grid">{keys.slice(3).map(field)}</div>
        </details>
        {low.length > 0 && <small>对比度偏低，请检查{low.join("、")}</small>}
        {conflict && <div role="alert">原主题已在其他窗口修改或删除，请另存副本。</div>}
        {status}
      </div>
    );
  }
  if (mode !== "manage") return null;
  return (
    <dialog
      className={safe ? "manager library safe-palette" : "manager library"}
      ref={modal}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <div className="bar">
        <h2>{pending.length ? "导入预览" : "管理主题"}</h2>
        <button title="关闭主题管理" onClick={dismiss}>
          <X />
        </button>
      </div>
      {status}
      <fieldset disabled={busy}>
        {pending.length ? (
          <>
            {pending.map((s, i) => {
              const existing = palettes.some((x) => x.name === s.name);
              const duplicate =
                names.includes(s.name) || pending.slice(0, i).some((x) => x.name === s.name);
              return (
                <div className="theme-row entry" key={i}>
                  <Sample s={s} />
                  <span>{s.name}</span>
                  {duplicate ? (
                    <select
                      aria-label={"处理同名主题 " + s.name}
                      value={choices[i]}
                      onChange={(e) => choose(choices.map((x, j) => (i === j ? e.target.value : x)))}
                    >
                      <option value="copy">另存副本</option>
                      <option value="skip">跳过</option>
                      {existing && <option value="replace">覆盖</option>}
                    </select>
                  ) : (
                    "新增"
                  )}
                </div>
              );
            })}
            <div className="theme-row">
              <button className="apply" onClick={() => run(applyImport)}>
                确认导入
              </button>
              <button
                onClick={() => {
                  load([]);
                  warn("");
                }}
              >
                返回
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="theme-row">
              <button className="apply" onClick={() => edit(active)}>
                新建主题
              </button>
              <button onClick={() => run(importFile)}>导入 JSON</button>
              <button
                disabled={!palettes.length}
                onClick={() =>
                  run(async () => {
                    await window.reader.theme({
                      op: "export",
                      ids: picked.length ? picked : palettes.map((x) => x.id),
                    });
                  })
                }
              >
                {picked.length ? "导出所选 (" + picked.length + ")" : "导出全部"}
              </button>
            </div>
            {!palettes.length && <p>从当前配色新建主题，或导入已有的 JSON 主题文件。</p>}
            {palettes.map((s) => (
              <div className="theme-row entry" key={s.id}>
                <input
                  type="checkbox"
                  aria-label={"选择 " + s.name}
                  checked={picked.includes(s.id)}
                  onChange={(e) =>
                    pick(e.target.checked ? [...picked, s.id] : picked.filter((id) => id !== s.id))
                  }
                />
                <Sample s={s} />
                <span>{s.name}</span>
                <button disabled={s.id === theme} onClick={() => run(() => commit(s.id))}>
                  {s.id === theme ? "当前" : "使用"}
                </button>
                <button onClick={() => edit(s, s)}>编辑 / 重命名</button>
                <button onClick={() => edit(s)}>复制</button>
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        "删除主题「" + s.name + "」？" + (theme === s.id ? "将恢复跟随系统。" : ""),
                      )
                    )
                      run(() =>
                        commit(
                          theme === s.id ? "系统" : theme,
                          palettes.filter((x) => x.id !== s.id),
                        ),
                      );
                  }}
                >
                  删除
                </button>
              </div>
            ))}
          </>
        )}
      </fieldset>
    </dialog>
  );
}
function Sample({ s }: { s: Scheme }) {
  const c = palette(s);
  return (
    <b
      style={{
        background: c.bg,
        color: c.ink,
        borderBottom: "3px solid " + c.accent,
        padding: "6px 12px",
        borderRadius: 5,
      }}
    >
      Aa
    </b>
  );
}
