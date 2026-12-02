// Exporta o cenario.svg de um tema como arte.jpg (941 x 1672, qualidade 90).
// Uso: npm i --no-save playwright-core && node scripts/exportar-arte.mjs templates/<tema>
import { readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const [dir] = process.argv.slice(2);
if (!dir) throw new Error("Informe a pasta do tema, por exemplo templates/sereia");
const svg = readFileSync(path.join(dir, "cenario.svg"), "utf8").replace(/^<\?xml[^>]*>/, "");

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 941, height: 1672 }, deviceScaleFactor: 1 });
await page.setContent(`<style>html,body{margin:0}svg{display:block}</style>${svg}`);
await page.screenshot({
  path: path.join(dir, "arte.jpg"),
  type: "jpeg",
  quality: 90,
  clip: { x: 0, y: 0, width: 941, height: 1672 },
});
await browser.close();
console.log(path.join(dir, "arte.jpg"));
