import { it, expect } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { load, resource, write } from "../../src/services/files";
const dir = mkdtempSync(path.join(os.tmpdir(), "mdreader-test-"));
it("TEST-105 utf8 BOM and CRLF survive disk writes", () => {
  const file = path.join(dir, "测试.md"),
    text = "\ufeff## 你好\r\n\r\n<style>h1{}</style>";
  write(file, text);
  write(file, load(file));
  expect(readFileSync(file, "utf8")).toBe(text);
  expect(() => load("foo.exe")).toThrow();
});
it("TEST-106 enforces canonical local asset boundary", () => {
  const child = path.join(dir, "sub");
  mkdirSync(child);
  write(path.join(child, "a.css"), "body{}");
  write(path.join(dir, "b.css"), "");
  expect(resource(child, "mdasset://doc/a.css")).toBe(path.join(child, "a.css"));
  expect(resource(child, "mdasset://doc/..%2fb.css")).toBeUndefined();
  expect(resource(child, "mdasset://doc/a.md")).toBeUndefined();
});
