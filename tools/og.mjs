// Renders the social preview of every language into public/assets/og/<code>.jpg at 1200x630, from the
// header of its built home page. Needs Playwright with Chromium, which is not a dependency of the
// site. Run it on a Mac, which has the system fonts of the app:
//   npm install --no-save playwright && npx playwright install chromium
//   npm run build && node tools/og.mjs && npm run build
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = resolve(".");
const dist = join(root, "dist");
const out = join(root, "public/assets/og");
if (!existsSync(join(dist, "index.html"))) throw new Error("Run npm run build first");
mkdirSync(out, { recursive: true });

const style = `
  html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
  body > :not(.hero) { display: none !important; }
  .hero { width: 1200px; height: 630px; }
  .hero .horizon { --reach: 105%; --rise: 62%; --sink: 126%; }
  .hero-text { position: absolute; inset: 0 auto 0 64px; width: 570px; margin: 0; padding: 60px 0 0; box-sizing: border-box; display: flex; flex-direction: column; gap: 52px; text-align: left; }
  .hero-text .lede, .hero-text .button { display: none; }
  .hero h1 { margin: 0; max-width: none; line-height: 1.1; text-wrap: balance; }
  .og-name { display: flex; align-items: center; gap: 22px; color: #ffffff; font-size: 36px; font-weight: 600; }
  .og-name img { width: 88px; height: 88px; }
  .stage { position: static; margin: 0; }
  .stage .result { display: none; }
  .stage .device { left: 672px; top: 56px; width: 344px; margin: 0; }
  .stage .paper { left: 850px; top: 96px; width: 432px; height: 620px; margin: 0; rotate: 8deg; scale: 1; }
`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await tab.route("http://site/**", (route) => {
  const { pathname } = new URL(route.request().url());
  route.fulfill({ path: join(dist, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "") });
});
for (const code of readdirSync(join(root, "src/i18n")).filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", "")).sort()) {
  await tab.goto(`http://site/${code === "en" ? "" : `${code}/`}`);
  await tab.addStyleTag({ content: style });
  await tab.evaluate(async () => {
    const text = document.querySelector(".hero-text");
    text.insertAdjacentHTML("afterbegin", '<div class="og-name"><img src="/assets/icon-512.png" alt="">Lab Import</div>');
    // The largest headline whose words fit the column in four lines.
    const h1 = text.querySelector("h1");
    h1.textContent = h1.textContent.replaceAll("\u00ad", "");
    h1.style.overflowWrap = "normal";
    // Chinese only breaks at its spaces, and a short word stays with the one after it.
    if (document.documentElement.lang.startsWith("zh")) h1.style.wordBreak = "keep-all";
    h1.textContent = h1.textContent.replace(/(?<=^|\s)(\p{L}{1,2}) /gu, "$1\u00a0");
    for (let size = 68; size > 30; size -= 2) {
      h1.style.fontSize = `${size}px`;
      if (h1.scrollWidth <= h1.clientWidth && h1.offsetHeight <= size * 1.1 * 4 + 2) break;
    }
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll(".hero img")].map((image) => image.decode()));
  });
  await tab.waitForTimeout(150);
  await tab.screenshot({ path: join(out, `${code}.jpg`), type: "jpeg", quality: 88 });
  console.log(code);
}
await browser.close();
