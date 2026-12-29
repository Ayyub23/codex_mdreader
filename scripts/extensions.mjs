import fs from "node:fs";
import { createHash } from "node:crypto";
const units = {
  kelvin: "K",
  metre: "m",
  meter: "m",
  second: "s",
  joule: "J",
  mole: "mol",
  kilogram: "kg",
  gram: "g",
  litre: "L",
  liter: "L",
  pascal: "Pa",
  ampere: "A",
  volt: "V",
  watt: "W",
  hertz: "Hz",
  newton: "N",
  coulomb: "C",
  ohm: "\\Omega",
  degreeCelsius: "{}^\\circ C",
  percent: "\\%",
  bar: "bar",
  minute: "min",
  hour: "h",
  milli: "m",
  micro: "\\mu ",
  nano: "n",
  kilo: "k",
  centi: "c",
  mega: "M",
};
const packs = [
  { id: "mhchem", commands: ["ce", "pu"] },
  { id: "siunitx", commands: ["qty", "unit", "SI", "si", "num"], units },
  {
    id: "physics",
    commands: ["qty", "dv", "pdv", "abs", "norm", "bra", "ket"],
    macros: {
      "\\abs": "\\left\\lvert #1\\right\\rvert",
      "\\norm": "\\left\\lVert #1\\right\\rVert",
      "\\bra": "\\langle #1\\rvert",
      "\\ket": "\\lvert #1\\rangle",
    },
  },
  {
    id: "drawing",
    commands: ["chemfig", "tikzpicture"],
    bonds: { "-": 1, "=": 2, "~": 3 },
    scale: 38,
    colors: ["red", "blue", "green", "black", "gray", "orange", "purple"],
  },
];
const catalog = {};
const dir = "release/v0.4.0/extensions/";
fs.mkdirSync(dir, { recursive: true });
for (const pack of packs) {
  const bytes = JSON.stringify({ ...pack, version: "0.3.0" }) + "\n";
  catalog[pack.id] = createHash("sha256").update(bytes).digest("hex");
  fs.writeFileSync(dir + pack.id + ".mdrpkg", bytes);
}
const file = "src/shared/catalog.json",
  text = JSON.stringify(catalog, null, 2) + "\n";
if (process.argv.includes("--update")) fs.writeFileSync(file, text);
else if (fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text)
  throw Error("扩展校验清单过期");
