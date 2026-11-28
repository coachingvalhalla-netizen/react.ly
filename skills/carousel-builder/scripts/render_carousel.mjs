#!/usr/bin/env node
// react.ly - render_carousel.mjs
// Renders a carousel described in JSON to 1080x1350 PNG slides using the
// Chrome or Edge already installed on the machine (headless). No npm deps.
//
// Usage:
//   node render_carousel.mjs <carousel.json> [--out folder]

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const argv = process.argv.slice(2);
const outIdx = argv.indexOf("--out");
const jsonPath = argv.find((a, i) => !a.startsWith("--") && i !== outIdx + 1);
if (!jsonPath) {
  console.log("Usage: node render_carousel.mjs <carousel.json> [--out folder]");
  process.exit(1);
}
const data = JSON.parse(readFileSync(resolve(jsonPath), "utf8"));
const outDir = resolve(outIdx >= 0 ? argv[outIdx + 1] : join(dirname(resolve(jsonPath)), "slides"));
mkdirSync(outDir, { recursive: true });

const brand = {
  name: "", handle: "", bg: "#0E0E10", fg: "#F5F5F2", accent: "#FF5A47",
  font: "Inter", ...data.brand,
};

function findBrowser() {
  const env = process.env.CHROME_PATH;
  const candidates = [
    env,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("Chrome or Edge not found. Set CHROME_PATH to the browser executable.");
  return found;
}

const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// **word** highlights a word in the accent colour
const rich = (s = "") => esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="hl">$1</span>').replace(/\n/g, "<br>");

function slideHtml(slide, i, total) {
  const isCover = i === 0;
  const isLast = i === total - 1;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(brand.font)}:wght@400;600;800&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:${brand.bg};color:${brand.fg};font-family:'${brand.font}',system-ui,sans-serif;
 padding:110px 96px;display:flex;flex-direction:column;justify-content:${isCover ? "center" : "flex-start"}}
.kicker{color:${brand.accent};font-weight:600;font-size:34px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:36px}
h1{font-weight:800;font-size:${isCover ? 104 : 76}px;line-height:1.05;letter-spacing:-.02em}
p{font-size:42px;line-height:1.4;margin-top:48px;opacity:.88}
.hl{color:${brand.accent}}
.cta{margin-top:64px;display:inline-block;background:${brand.accent};color:${brand.bg};font-weight:800;font-size:40px;padding:26px 44px;border-radius:999px;align-self:flex-start}
footer{position:absolute;left:96px;right:96px;bottom:72px;display:flex;justify-content:space-between;font-size:28px;opacity:.6}
.bar{position:absolute;left:0;top:0;height:10px;background:${brand.accent};width:${((i + 1) / total) * 100}%}
</style></head><body>
<div class="bar"></div>
${slide.kicker ? `<div class="kicker">${esc(slide.kicker)}</div>` : ""}
<h1>${rich(slide.title)}</h1>
${slide.body ? `<p>${rich(slide.body)}</p>` : ""}
${isLast && slide.cta ? `<div class="cta">${esc(slide.cta)}</div>` : ""}
<footer><span>${esc(brand.handle || brand.name)}</span><span>${i + 1}/${total}${isLast ? "" : " →"}</span></footer>
</body></html>`;
}

const browser = findBrowser();
const slides = data.slides ?? [];
if (slides.length === 0) throw new Error("carousel.json has no slides.");

slides.forEach((slide, i) => {
  const htmlFile = join(outDir, `slide-${String(i + 1).padStart(2, "0")}.html`);
  const pngFile = htmlFile.replace(/\.html$/, ".png");
  writeFileSync(htmlFile, slideHtml(slide, i, slides.length));
  const r = spawnSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=4000", `--window-size=1080,1350`, `--screenshot=${pngFile}`,
    pathToFileURL(htmlFile).href,
  ], { encoding: "utf8" });
  if (!existsSync(pngFile)) {
    console.error(r.stderr?.slice(-1500));
    throw new Error(`Failed to render ${htmlFile}`);
  }
  console.log(`Rendered ${pngFile}`);
});
console.log(`Done: ${slides.length} slides in ${outDir}`);
