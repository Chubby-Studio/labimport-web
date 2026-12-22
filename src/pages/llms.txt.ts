// A plain-text map of the site for assistants (llmstxt.org): what Lab Import is and its pages.
import type { APIRoute } from "astro";
import { LANGUAGES, SITE, localized, pagePath, texts } from "../lib/i18n";

export const GET: APIRoute = () => {
  const t = texts("en");
  const pages = (["guide", "support", "privacy"] as const).map((page) => `- [${t[page].title}](${SITE}${pagePath("en", page)}): ${t[page].description}`);
  const languages = LANGUAGES.map((l) => `- [${l.name}](${SITE}${localized(l.code)})`);
  const lines = ["# Lab Import", "", `> ${t.home_lede}`, "", t.home_description, "", "## Pages", "", ...pages, "", "## Languages", "", ...languages];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
