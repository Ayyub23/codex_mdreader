import { createHash } from "node:crypto";
import catalog from "../shared/catalog.json";
import type { Pack } from "../shared/math";
export const available = Object.keys(catalog);
export function verifyPack(bytes: Buffer, expected?: string): Pack {
  if (bytes.length > 65536) throw Error("扩展包过大");
  const hash = createHash("sha256").update(bytes).digest("hex");
  const id = available.find((n) => catalog[n as keyof typeof catalog] === hash);
  if (!id || (expected && id !== expected))
    throw Error("扩展校验失败，请选择 MDReader 0.3.0 官方扩展包");
  const pack = JSON.parse(bytes.toString("utf8"));
  if (pack.id !== id || pack.version !== "0.3.0") throw Error("版本不兼容");
  return pack;
}
export async function download(name: string, get: typeof fetch = fetch) {
  if (!available.includes(name)) throw Error("未知组件");
  const url = "https://github.com/Ayyub23/codex_mdreader/releases/download/v0.3.0/" + name + ".mdrpkg";
  const res = await get(url, { signal: AbortSignal.timeout(25000) });
  if (!res.ok || !res.body) throw Error(name + " 暂时无法下载，请改用本地安装");
  const reader = res.body.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > 65536) {
      await reader.cancel();
      throw Error("扩展包过大");
    }
    chunks.push(Buffer.from(value));
  }
  return verifyPack(Buffer.concat(chunks), name);
}
