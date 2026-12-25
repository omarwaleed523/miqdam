// Draws one label per perfume into tools/labels/<boldness>.png, for bottle.py. Usage: node tools/labels.mjs [path to chrome]
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FULL, PRODUCTS } from "../lib/catalog.ts";
const chrome = process.argv[2] ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", at = (p) => fileURLToPath(new URL(p, import.meta.url));
mkdirSync(at("labels"), { recursive: true });
const draw = (p) => promisify(execFile)(chrome, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1000,1720", "--virtual-time-budget=8000",
  `--user-data-dir=${at(`labels/.chrome${p.bold}`)}`, `--screenshot=${at(`labels/${p.bold}.png`)}`, `${new URL("label.html", import.meta.url)}?${new URLSearchParams({ name: p.name.en, size: FULL, ...(p.like && { like: p.like }) })}`]);
for (let i = 0; i < PRODUCTS.length; i += 5) await Promise.all(PRODUCTS.slice(i, i + 5).map(draw));
