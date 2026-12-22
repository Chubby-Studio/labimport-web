// The script of every page: the language menu and a notice offering the visitor's language.
// Nothing redirects on its own; the choice is kept in the browser.
import type { APIRoute } from "astro";
import { LANGUAGES, texts } from "../../lib/i18n";

export const GET: APIRoute = () => {
  const strings = Object.fromEntries(LANGUAGES.map((l) => [l.code, [l.hreflang, texts(l.code).notice_link, texts(l.code).notice_close]]));
  const script = `(function () {
  var S = ${JSON.stringify(strings)};
  var here = document.documentElement.getAttribute("data-code");
  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function alternate(code) {
    var link = document.querySelector('link[rel="alternate"][hreflang="' + S[code][0] + '"]');
    return link ? new URL(link.href).pathname : null;
  }

  var menu = document.querySelector(".lang");
  menu.addEventListener("click", function (event) {
    var link = event.target.closest("[data-lang]");
    if (link) set("lang", link.getAttribute("data-lang"));
  });
  document.addEventListener("click", function (event) { if (!menu.contains(event.target)) menu.open = false; });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape") menu.open = false; });

  function match(tag) {
    tag = tag.toLowerCase();
    if (tag.indexOf("zh") === 0) return /hant|-(tw|hk|mo)/.test(tag) ? "zh-hant" : "zh-hans";
    var primary = tag.split("-")[0];
    if (primary === "nb" || primary === "nn") primary = "no";
    return S[primary] ? primary : null;
  }

  var want = get("lang");
  if (!want || !S[want]) {
    want = null;
    var tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < tags.length && !want; i++) want = match(tags[i]);
  }
  if (!want || want === here) return;
  var href = alternate(want);
  if (!href) return;
  var el = document.createElement("div");
  el.className = "notice";
  el.lang = S[want][0];
  var link = document.createElement("a");
  link.href = href;
  link.textContent = S[want][1];
  link.addEventListener("click", function () { set("lang", want); });
  var close = document.createElement("button");
  close.type = "button";
  close.textContent = "\\u00D7";
  close.setAttribute("aria-label", S[want][2]);
  close.addEventListener("click", function () { set("lang", here); el.remove(); });
  el.appendChild(link);
  el.appendChild(close);
  document.body.appendChild(el);
})();
`;
  return new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
};
