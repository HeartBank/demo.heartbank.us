#!/usr/bin/env node
// The six boards: heartbank.us exactly as it was served on 2026-12-23, held still. page/*.gz are the bytes the live site sent (packed, so search never lists them).
// Its scripts, visit counter and links are taken out, its theme is fixed, and nothing else changes.   node freeze.mjs -> *.html + canvas.json
// A dated record: the live page is the source, and it is not redrawn when that page moves on.
import { createRequire } from "node:module"; import fs from "node:fs"; import { gunzipSync } from "node:zlib"; import os from "node:os"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), LH = path.join(os.homedir(), ".local/lib/node_modules/lighthouse"), puppeteer = createRequire(path.join(LH, "package.json"))("puppeteer-core");
const css = fs.readFileSync(path.join(HERE, "page/site.css"), "utf8");
if (/url\((?!["']?(data:|#))/.test(css)) throw new Error("site.css asks for a file this repo does not hold");
const HIDE = ["googlebot", "bingbot", "slurp", "yandex"].map((c) => `<meta name="${c}" content="noindex,nofollow">`).join("");
const boards = [["Phone", "en", "light", 390, "On a phone"], ["PhoneKm", "km", "light", 390, "On a phone, Khmer"], ["PhoneDark", "en", "dark", 390, "On a phone, dark"], ["Wide", "en", "light", 1280, "On a computer"], ["WideKm", "km", "light", 1280, "On a computer, Khmer"], ["WideDark", "en", "dark", 1280, "On a computer, dark"]];
const once = (s, a, b) => { if (!a.test(s)) throw new Error("the live page no longer has " + a); return s.replace(a, b); };
const out = []; let x = 0; const br = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
try {
  for (const [name, lang, theme, w, title] of boards) {
    let s = gunzipSync(fs.readFileSync(path.join(HERE, `page/live-${lang}.html.gz`))).toString("utf8");
    s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<link rel="(canonical|alternate|manifest|modulepreload)"[^>]*>/g, "").replace(/<meta (property|name)="(og|twitter):[^>]*>/g, "");
    s = once(s, /<link rel="stylesheet"[^>]*href="\/assets\/site-[^>]*>/, '<link rel="stylesheet" href="page/site.css">');
    s = once(s, /<html lang="(\w+)"/, `<html lang="$1" data-theme="${theme}"`); s = once(s, /width=device-width/, `width=${w}`); s = once(s, /<title>/, HIDE + "<title>");
    s = s.replaceAll("/assets/sample-code.svg", "page/sample-code.svg").replace(/href="\/assets\/(favicon|apple)/g, 'href="$1').replace(/(<a\b[^>]*?) href="[^"]*"/g, "$1").replace(/[ \t]+$/gm, "").replace(/\n\s*\n+/g, "\n");
    if (/analytics|\/assets\/|<script/.test(s)) throw new Error(name + ": something live is left in");
    fs.writeFileSync(path.join(HERE, name + ".html"), s);
    const pg = await br.newPage(); await pg.setViewport({ width: w, height: 900 }); await pg.goto(pathToFileURL(path.join(HERE, name + ".html")).href, { waitUntil: "networkidle0" }); await pg.evaluate(() => document.fonts.ready.then(() => 0));
    const h = await pg.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height)); await pg.close();
    out.push({ file: name + ".html", title, x, y: 0, w, h, page: "us" }); x += w + 90;
  }
} finally { await br.close(); }
fs.writeFileSync(path.join(HERE, "canvas.json"), JSON.stringify({ pages: [{ id: "us", name: "heartbank.us" }], artboards: out }, null, 1) + "\n"); console.log(out.map((b) => `${b.file} ${b.w}x${b.h}`).join("\n"));
