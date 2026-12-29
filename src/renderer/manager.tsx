import { useRef, useEffect, useState } from "react";
import katex from "katex";
import { X } from "lucide-react";
import {
  group,
  packages,
  parseSource,
  validate,
  effective,
  type Request,
  type MathState,
  type Config,
  type Source,
} from "../shared/math";

type Choice = {
  previous: string;
  name: string;
  value: string;
  source: string;
  rename: string;
  keep: boolean;
};
type Pending = { config: Config; choices: Choice[]; inherited: Record<string, string> };
function preview(node: HTMLSpanElement | null, value: string) {
  if (!node) return;
  try {
    katex.render(value.replace(/#\d/g, "x"), node, { trust: false, maxExpand: 200, maxSize: 12 });
  } catch {
    node.textContent = "请核对语法";
  }
}
function resolve(p: Pending) {
  const next = structuredClone(p.config);
  const taken = new Set(Object.keys({ ...p.inherited, ...next.macros }));
  for (const row of p.choices) {
    if (!row.keep) continue;
    const name = row.rename.trim();
    if (name !== row.name && taken.has(name)) throw Error("重命名后仍有冲突 " + name);
    if (p.choices.some((x) => x !== row && x.keep && x.rename.trim() === name))
      throw Error("请为同名定义选择不同名称");
    taken.add(name);
    next.macros[name] = row.value;
  }
  return validate(next);
}
export function Manager({ id, state, close }: { id: string; state: MathState; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [global, setGlobal] = useState(false),
    [text, setText] = useState(""),
    [pending, setPending] = useState<Pending>(),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const current = global ? state.base : state.local;
  const actual = global ? state.base : effective(state);
  const labels = ["化学式与反应", "单位与计量", "微分与括号", "直链分子", "坐标绘图"];
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  async function run(request: Request) {
    setBusy(true);
    setMsg("");
    try {
      const sources = await window.reader.math(id, request);
      if (sources) await stage(sources);
      if (request.op === "save") {
        setPending(undefined);
        setText("");
        setMsg("设置已保存");
      }
    } catch (e) {
      setMsg(String(e));
    } finally {
      setBusy(false);
    }
  }
  function save(value: Config) {
    return run({ op: "save", global, value });
  }
  function stage(sources: Source[]) {
    const config = structuredClone(current),
      choices: Choice[] = [];
    const inherited = global ? {} : state.base.macros;
    const known = { ...inherited, ...config.macros };
    const origins: Record<string, string> = {};
    for (const source of sources) {
      let parsed: Config;
      try {
        parsed = parseSource(source);
      } catch (e) {
        throw Error(source.name + " · " + String(e));
      }
      Object.assign(config.enabled, parsed.enabled);
      for (const [name, value] of Object.entries(parsed.macros)) {
        if (known[name] === value) {
          config.macros[name] = value;
          continue;
        }
        if (known[name] !== undefined)
          choices.push({
            previous: origins[name] ?? (current.macros[name] ? "当前配置" : "继承自全局"),
            name,
            value,
            source: source.name,
            rename: name,
            keep: false,
          });
        else {
          origins[name] = source.name;
          known[name] = value;
          config.macros[name] = value;
        }
      }
    }
    if (choices.length) setPending({ config, choices, inherited });
    else return save(config);
  }
  function commit() {
    try {
      if (pending) void save(resolve(pending));
    } catch (e) {
      setMsg(String(e));
    }
  }
  const missing = packages.filter((n) => !state.installed[group(n)] && actual.enabled[n] !== false);
  return (
    <dialog className="manager" ref={ref} onCancel={close}>
      <div className="bar">
        <h2>{pending ? "解决同名宏冲突" : "LaTeX 扩展与宏"}</h2>
        <button title="关闭设置" onClick={close}>
          <X />
        </button>
      </div>
      {msg && <p role="status">{msg}</p>}
      <fieldset disabled={busy}>
        {pending ? (
          <>
            <p>左侧为已有或先导入的定义。勾选新定义可替换，修改名称可同时保留。</p>
            <div className="bar">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  onClick={() =>
                    setPending({ ...pending, choices: pending.choices.map((x) => ({ ...x, keep: v })) })
                  }
                >
                  {v ? "全部采用新定义" : "全部保留原定义"}
                </button>
              ))}
            </div>
            {pending.choices.map((row, i) => {
              const old = pending.config.macros[row.name] ?? pending.inherited[row.name];
              const update = (v: Partial<Choice>) =>
                setPending({
                  ...pending,
                  choices: pending.choices.map((x, j) => (j === i ? { ...x, ...v } : x)),
                });
              return (
                <div key={i} className="conflict">
                  <div>
                    <b>{row.name}</b> · {row.previous}
                    <pre>{old}</pre>
                    <span ref={(el) => preview(el, old)} />
                  </div>
                  <div>
                    <label>
                      <input
                        type="checkbox"
                        checked={row.keep}
                        onChange={(e) => update({ keep: e.target.checked })}
                      />
                      {row.source}
                    </label>
                    <pre>{row.value}</pre>
                    <span ref={(el) => preview(el, row.value)} />
                    <input
                      aria-label="新命令名"
                      value={row.rename}
                      onChange={(e) => update({ rename: e.target.value, keep: true })}
                    />
                  </div>
                </div>
              );
            })}
            <div className="bar">
              <button
                onClick={() => {
                  setPending(undefined);
                  setMsg("");
                }}
              >
                取消导入
              </button>
              <button className="primary" onClick={commit}>
                确认导入
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="bar">
              <div className="switches">
                {[false, true].map((v) => (
                  <button
                    key={String(v)}
                    className={global === v ? "chosen" : ""}
                    onClick={() => {
                      setGlobal(v);
                      setMsg("");
                    }}
                  >
                    {v ? "全局默认" : "当前文档"}
                  </button>
                ))}
              </div>
              <button onClick={() => run({ op: "offline" })}>本地安装</button>
              <button
                className="primary"
                disabled={!missing.length}
                onClick={() => run({ op: "install", names: missing })}
              >
                安装全部启用项
              </button>
            </div>
            <p>内置数学支持 · amsmath、amssymb、bm、mathtools、cancel、braket 常用写法</p>
            {packages.map((name, i) => {
              const key = group(name),
                installed = state.installed[key];
              return (
                <div className="pack" key={name}>
                  <strong>{name}</strong>
                  <span>{labels[i]}</span>
                  <select
                    aria-label={name + " 状态"}
                    value={String(current.enabled[name] ?? (global ? true : "inherit"))}
                    onChange={(e) => {
                      const enabled = { ...current.enabled };
                      if (e.target.value === "inherit") delete enabled[name];
                      else enabled[name] = e.target.value === "true";
                      void save({ ...current, enabled });
                    }}
                  >
                    {!global && (
                      <option value="inherit">
                        继承 · {state.base.enabled[name] === false ? "关" : "开"}
                      </option>
                    )}
                    <option value="true">启用</option>
                    <option value="false">禁用</option>
                  </select>
                  <button
                    onClick={() =>
                      installed
                        ? run({ op: "remove", name: key })
                        : run({ op: "install", names: [name] })
                    }
                  >
                    {installed ? "卸载 " + installed.version : "下载"}
                  </button>
                </div>
              );
            })}
            <p>chemfig 和 TikZ 共用绘图包，分别启用，卸载会同时移除。</p>
            <div className="bar">
              <h3>自定义宏</h3>
              <button onClick={() => run({ op: "import" })}>导入 .tex / JSON</button>
            </div>
            {Object.entries(actual.macros).map(([name, value]) => (
              <div key={name} className="macro">
                <code>{name}</code>
                <span title={value}>{value}</span>
                <button
                  onClick={() =>
                    setText(
                      "\\newcommand{" +
                        name +
                        "}" +
                        (value.match(/#\d/g)?.length
                          ? "[" +
                            Math.max(...Array.from(value.matchAll(/#(\d)/g), (m) => Number(m[1]))) +
                            "]"
                          : "") +
                        "{" +
                        value +
                        "}",
                    )
                  }
                >
                  编辑
                </button>
                {current.macros[name] ? (
                  <button
                    onClick={() => {
                      const macros = { ...current.macros };
                      delete macros[name];
                      void save({ ...current, macros });
                    }}
                  >
                    移除
                  </button>
                ) : (
                  <small>继承</small>
                )}
              </div>
            ))}
            <textarea
              aria-label="宏定义"
              rows={3}
              placeholder={"\\newcommand{\\Gibbs}{\\Delta G}\n每行一条，支持固定参数"}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="bar">
              <button
                disabled={!text.trim()}
                className="primary"
                onClick={() => {
                  setMsg("");
                  try {
                    stage([{ name: "手动输入", text }]);
                  } catch (e) {
                    setMsg(String(e));
                  }
                }}
              >
                应用宏定义
              </button>
              {!global && (
                <>
                  <button onClick={() => run({ op: "export", full: false })}>导出差异</button>
                  <button onClick={() => run({ op: "export", full: true })}>导出完整 JSON</button>
                </>
              )}
            </div>
          </>
        )}
      </fieldset>
    </dialog>
  );
}
