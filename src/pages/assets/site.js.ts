// The script of every page: the cookie notice for Google Analytics, the language menu and a notice
// offering the visitor's language. Nothing redirects on its own, the choices are kept in the browser,
// and Tag Manager loads only after the visitor accepts.
import type { APIRoute } from "astro";
import { GTM_ID } from "../../lib/analytics";
import { LANGUAGES, texts } from "../../lib/i18n";

export const GET: APIRoute = () => {
  const strings = Object.fromEntries(
    LANGUAGES.map((l) => {
      const t = texts(l.code);
      return [l.code, [l.hreflang, t.notice_link, t.notice_close, t.cookie_text, t.cookie_accept, t.cookie_reject]];
    }),
  );
  const script = `(function () {
  var S = ${JSON.stringify(strings)};
  var GTM = ${JSON.stringify(GTM_ID)};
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

  function button(label, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }

  function languageNotice() {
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
    var close = button("\\u00D7", function () { set("lang", here); el.remove(); });
    close.setAttribute("aria-label", S[want][2]);
    el.appendChild(link);
    el.appendChild(close);
    document.body.appendChild(el);
  }

  // Only the measurement of visits is allowed: everything about advertising stays denied.
  function loadTagManager() {
    if (window.dataLayer) return;
    window.dataLayer = [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM;
    document.head.appendChild(script);
  }
  function clearAnalyticsCookies() {
    document.cookie.split(";").forEach(function (cookie) {
      var name = cookie.split("=")[0].trim();
      if (name.indexOf("_ga") !== 0) return;
      ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(function (domain) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + domain;
      });
    });
  }
  function cookieNotice() {
    var old = document.querySelector(".notice");
    if (old) old.remove();
    var el = document.createElement("div");
    el.className = "notice consent";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", cookies.textContent);
    var text = document.createElement("p");
    text.textContent = S[here][3];
    var actions = document.createElement("div");
    actions.appendChild(button(S[here][5], function () {
      var before = get("consent");
      set("consent", "denied");
      el.remove();
      // What Google already loaded only goes away with the page.
      if (before === "granted" || window.dataLayer) { clearAnalyticsCookies(); location.reload(); return; }
      languageNotice();
    }));
    actions.appendChild(button(S[here][4], function () {
      set("consent", "granted");
      el.remove();
      loadTagManager();
      languageNotice();
    }));
    el.appendChild(text);
    el.appendChild(actions);
    document.body.appendChild(el);
    return el;
  }

  var cookies = document.querySelector("[data-cookies]");
  var consent = get("consent");
  if (GTM) {
    cookies.hidden = false;
    cookies.addEventListener("click", function () { cookieNotice().querySelector("button").focus(); });
    if (consent === "granted") loadTagManager();
  }
  if (GTM && consent !== "granted" && consent !== "denied") cookieNotice();
  else languageNotice();
})();
`;
  return new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
};
