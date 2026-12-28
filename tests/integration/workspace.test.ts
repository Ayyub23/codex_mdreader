import { expect, it } from "vitest";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  bookmark,
  key,
  readDrafts,
  documentFor,
  removeDoc,
  writeDrafts,
} from "../../src/services/workspace";
const dir = mkdtempSync(path.join(os.tmpdir(), "mdr-tabs-"));
it("TEST-204 drafts migrate and stay independent", () => {
  const f = path.join(dir, "draft.json");
  writeFileSync(f, JSON.stringify({ text: "原草稿", path: "", dirty: true }));
  expect(readDrafts(f)[0].text).toBe("原草稿");
  const docs = ["甲", "乙"].map((t) => ({ ...documentFor("", t), dirty: true }));
  expect(docs[0].id).not.toBe(docs[1].id);
  writeDrafts(f, docs);
  expect(readDrafts(f).map((d) => d.text)).toEqual(["甲", "乙"]);
  docs[0].dirty = false;
  writeDrafts(f, docs);
  expect(readDrafts(f)[0].text).toBe("乙");
  writeDrafts(f, []);
  expect(existsSync(f)).toBe(false);
});
it("TEST-205 windows paths, selection and safe bookmarks", () => {
  const a = documentFor(path.join(dir, "a.md"), "secret text");
  const b = documentFor(path.join(dir, "sub", "a.md"), "b");
  expect(key(a.path)).toBe(key(a.path.toUpperCase()));
  expect(key(a.path)).not.toBe(key(b.path));
  const w = { docs: [a, b], active: a.id };
  removeDoc(w, a);
  expect(w.active).toBe(b.id);
  expect(JSON.stringify(bookmark(a, true))).not.toContain("secret text");
});
