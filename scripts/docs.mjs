import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import Ajv from "ajv";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const write = process.argv[2] === "write";
const read = (f) => fs.readFileSync(f, "utf8").replaceAll("\r\n", "\n");
const json = (f) => JSON.parse(read(f));
const base = "docs/machine/",
  pkg = json("package.json"),
  docs = [],
  ids = new Set(),
  trace = [];
const ajv = new Ajv();
const validate = ajv.compile(json(base + "schemas/document.json"));
const validRow = ajv.compile(json(base + "schemas/trace.json"));
const unique = (id) => {
  assert(!ids.has(id), "重复 " + id);
  ids.add(id);
};
const exists = (f) => assert(fs.existsSync(f), "缺失 " + f);
const save = (file, content) => {
  if (write) fs.writeFileSync(file, content);
  else assert(read(file) === content, "索引过期 " + file);
};
const links = [];
const files = [
  ...fs.readdirSync(".").filter((f) => f.endsWith(".md")),
  ...fs
    .readdirSync("docs", { recursive: true })
    .filter((f) => f.endsWith(".md") && !f.startsWith("machine"))
    .map((f) => "docs/" + f.replaceAll("\\", "/")),
].sort();
for (const file of files) {
  const raw = read(file),
    front = raw.match(/^---\n([\s\S]+?)\n---\n/);
  assert(front, "缺少元数据 " + file);
  const d = parse(front[1]);
  assert(validate(d), file + " " + ajv.errorsText(validate.errors));
  unique(d.id);
  for (const f of [...d.source_paths, ...d.test_paths]) exists(f);
  for (const m of raw.matchAll(/\]\(([^)]+)\)/g)) {
    const url = m[1].split("#")[0];
    if (url && !/^[a-z]+:/i.test(url))
      links.push(path.join(path.dirname(file), decodeURIComponent(url)));
  }
  if (d.type === "module") assert(raw.match(/^## /gm)?.length >= 12, file);
  if (d.type === "requirements")
    for (const r of d.records) {
      assert(validRow(r), ajv.errorsText(validRow.errors));
      unique(r.id);
      unique(r.task);
      trace.push(r);
    }
  if (d.type === "guide" && d.commands)
    for (const cmd of d.commands) assert(pkg.scripts[cmd] && raw.includes("pnpm run " + cmd), cmd);
  if (file !== "docs/INDEX.md")
    docs.push({ ...d, path: file, sha256: createHash("sha256").update(raw).digest("hex") });
}
const tests = json(base + "test-results.json"),
  env = json(base + "environment.json");
if (fs.existsSync(base + "reproduce.json")) {
  const report = json(base + "reproduce.json");
  assert(
    report.success &&
      report.steps.length >= 7 &&
      report.steps.every((s) => s.code === 0) &&
      /^[a-f0-9]{64}$/.test(report.sha256),
  );
  tests.cases.push({ id: "TEST-008", status: "passed", revision: report.revision });
}
for (const t of tests.cases) unique(t.id);
const modules = docs.filter((d) => d.type === "module");
for (const d of docs)
  for (const ref of [...d.related_modules, ...d.related_requirements]) assert(ids.has(ref), ref);
for (const r of trace) {
  const mod = modules.find((m) => m.id === r.module);
  assert(mod?.related_requirements.includes(r.id), r.module);
  assert(ids.has(r.log) && ids.has(r.adr) && ids.has(r.release), r.id);
  if (r.status === "done")
    for (const id of r.tests)
      assert(
        tests.cases.some((t) => t.id === id && t.status === "passed"),
        "缺少通过证据 " + id,
      );
  Object.assign(r, { sources: mod.source_paths, testPaths: mod.test_paths });
}
const lock = parse(read("pnpm-lock.yaml")).importers["."].devDependencies;
const dependencies = {};
for (const [name, range] of Object.entries(pkg.devDependencies)) {
  const version = json("node_modules/" + name + "/package.json").version;
  assert.equal(lock[name].specifier, range);
  assert.equal(lock[name].version.split("(")[0], version);
  dependencies[name] = version;
}
assert.equal(env.electron, dependencies.electron);
const outputs = {
  project: { schemaVersion: "1.0", name: pkg.name, version: pkg.version, commands: pkg.scripts },
  documents: docs,
  dependencies,
  modules,
  requirements: trace.map(({ id, title, status, acceptance }) => ({ id, title, status, acceptance })),
  tasks: trace.map((r) => ({ id: r.task, title: r.title, status: r.status, requirement: r.id })),
  traceability: trace,
};
for (const [key, val] of Object.entries(outputs))
  save(base + key + ".json", JSON.stringify(val, null, 2) + "\n");
const index = "docs/INDEX.md",
  header = read(index).split("<!-- generated -->")[0];
save(
  index,
  header +
    "<!-- generated -->\n\n" +
    docs
      .map((d) => "- [" + d.id + " · " + d.title + "](" + path.posix.relative("docs", d.path) + ")")
      .join("\n") +
    "\n",
);
links.forEach(exists);
console.log(docs.length + 1, "文档", trace.length, "需求", tests.cases.length, "用例");
