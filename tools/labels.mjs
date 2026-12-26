// Draws one label per perfume into tools/labels/<boldness>.png, and the star pattern, for bottle.py. Usage: node tools/labels.mjs [path to chrome]
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FULL, PRODUCTS } from "../lib/catalog.ts";
const chrome = process.argv[2] ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", at = (p) => fileURLToPath(new URL(p, import.meta.url));
mkdirSync(at("labels"), { recursive: true });
writeFileSync(at("labels/girih.html"), `<body style="margin:0;background:#000"><img src="../../public/girih.svg" width="2048" height="2048" style="display:block">`);
const draw = (name, page, size) => promisify(execFile)(chrome, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", `--window-size=${size}`, "--virtual-time-budget=8000",
  `--user-data-dir=${at(`labels/.chrome-${name}`)}`, `--screenshot=${at(`labels/${name}.png`)}`, String(page)]);
const jobs = [["girih", new URL("labels/girih.html", import.meta.url), "2048,2048"], ...PRODUCTS.map((p) =>
  [p.bold, `${new URL("label.html", import.meta.url)}?${new URLSearchParams({ name: p.name.en, size: FULL, ...(p.like && { like: p.like }) })}`, "1000,1720"])];
for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map((j) => draw(...j)));
