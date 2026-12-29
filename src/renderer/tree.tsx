import { useEffect, useState } from "react";
import { ArrowUp, RefreshCw, Folder, FolderOpen, FileText } from "lucide-react";
import type { Doc, TreeResult } from "../shared/types";
export function Tree({ doc }: { doc: Doc }) {
  const [up, setUp] = useState(0),
    [expanded, setExpanded] = useState<string[]>([]),
    [query, setQuery] = useState(""),
    [tick, refresh] = useState(0);
  const [result, setResult] = useState<TreeResult>(),
    [error, setError] = useState("");
  useEffect(() => {
    if (!doc.path) return;
    let stale = false;
    const timer = setTimeout(
      () => {
        setError("");
        window.reader
          .tree(doc.id, up, expanded, query)
          .then((r) => {
            if (!stale) setResult(r);
          })
          .catch((e) => {
            if (!stale) {
              setError(String(e));
              setResult(undefined);
            }
          });
      },
      query ? 180 : 0,
    );
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [doc.id, doc.path, up, query, tick, expanded]);
  if (!doc.path)
    return (
      <div className="list">
        <p>打开或保存文件后查看目录</p>
      </div>
    );
  return (
    <div className="tree list">
      <div className="pathrow">
        <button
          title="上级目录"
          onClick={() => {
            setResult(undefined);
            setExpanded([]);
            setUp(up + 1);
          }}
        >
          <ArrowUp />
        </button>
        <span title={result?.root}>{result?.root.split(/[\\/]/).at(-1) || result?.root}</span>
        <button title="刷新目录" onClick={() => refresh(tick + 1)}>
          <RefreshCw />
        </button>
      </div>
      <input
        type="search"
        placeholder="搜索文件名"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {error && <p>{error}</p>}
      {result?.rows.map(({ relative, folder, depth }) => {
        const open = expanded.includes(relative),
          Icon = folder ? (open ? FolderOpen : Folder) : FileText;
        const path = result.root.replace(/[\\/]$/, "") + "\\" + relative;
        return (
          <button
            key={relative}
            title={path}
            className={doc.path.toLowerCase() === path.toLowerCase() ? "chosen" : ""}
            style={{ paddingLeft: query ? 6 : 6 + depth * 13 }}
            onClick={() => {
              if (folder)
                setExpanded(open ? expanded.filter((x) => x !== relative) : [...expanded, relative]);
              else
                window.reader.file("tree", doc.id, { relative, up }).catch((e) => setError(String(e)));
            }}
          >
            <Icon />
            <span>{query ? relative : relative.split(/[\\/]/).at(-1)}</span>
          </button>
        );
      })}
      {result && !result.rows.length && <p>没有匹配的 Markdown 文件</p>}
      {!!result?.skipped && <p>已跳过 {result.skipped} 个不可读目录</p>}
    </div>
  );
}
