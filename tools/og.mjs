// Renders the social preview of every language into public/assets/og/<code>.jpg at 1200x630, with
// the headline of src/i18n/<code>.json. Needs Playwright with Chromium, which is not a dependency
// of the site. Run it on a Mac, which has the Chinese, Japanese and Korean fonts:
//   npm install --no-save playwright && npx playwright install chromium && node tools/og.mjs
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = resolve(".");
const assets = pathToFileURL(join(root, "public/assets")).href;
const out = join(root, "public/assets/og");
mkdirSync(out, { recursive: true });

const system = { ja: '"Hiragino Sans"', ko: '"Apple SD Gothic Neo"', "zh-hans": '"PingFang SC"', "zh-hant": '"PingFang TC"' };
const faces = ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek"];
// The unicode ranges live in the stylesheet, so the font rules are taken from there.
const fonts = readFileSync(join(root, "public/assets/style.css"), "utf8")
  .split("\n").filter((line) => line.startsWith("@font-face")).join("\n").replaceAll("/assets/", `${assets}/`);
if (fonts.split("\n").length !== faces.length) throw new Error("style.css no longer has the five Roboto Flex rules");

const page = (code, headline) => `<!doctype html>
<html lang="${code}">
<meta charset="utf-8">
<style>
  ${fonts}
  html, body { margin: 0; width: 1200px; height: 630px; }
  body { position: relative; overflow: hidden; background: #060709; color: #ffffff; font-family: "Roboto Flex", ${system[code] ?? "sans-serif"}, sans-serif; font-stretch: 132%; -webkit-font-smoothing: antialiased; }
  body::before, body::after { content: ""; position: absolute; inset: 0; z-index: -1; }
  body::before { background: radial-gradient(110% 95% at 78% 112%, #4f86ee 0%, #1f5fdc 24%, #10357f 46%, #081633 66%, transparent 86%); }
  body::after { background: radial-gradient(circle, rgb(160 196 255 / 0.55) 1px, transparent 1.6px) 0 0 / 13px 13px; mask-image: linear-gradient(200deg, transparent 38%, #000 95%); }
  .card { box-sizing: border-box; height: 630px; padding: 72px 80px; display: flex; flex-direction: column; justify-content: space-between; }
  .name { display: flex; align-items: center; gap: 28px; font-size: 38px; font-weight: 500; }
  .name img { width: 104px; height: 104px; }
  h1 { margin: 0; max-width: 1000px; font-size: 68px; font-weight: 400; line-height: 1.16; letter-spacing: -0.01em; text-wrap: balance; }
  :lang(ja) h1, :lang(zh) h1 { word-break: auto-phrase; }
  :lang(ko) h1 { word-break: keep-all; }
</style>
<div class="card">
  <div class="name"><img src="${assets}/icon-512.png" alt="">Lab Import</div>
  <h1>${headline}</h1>
</div>
</html>`;

const work = mkdtempSync(join(tmpdir(), "og-"));
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of readdirSync(join(root, "src/i18n")).filter((f) => f.endsWith(".json")).sort()) {
  const code = file.replace(".json", "");
  const { home_h1 } = JSON.parse(readFileSync(join(root, "src/i18n", file), "utf8"));
  const html = join(work, `${code}.html`);
  writeFileSync(html, page(code, home_h1));
  await tab.goto(pathToFileURL(html).href);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: join(out, `${code}.jpg`), type: "jpeg", quality: 86 });
  console.log(code);
}
await browser.close();
rmSync(work, { recursive: true });
