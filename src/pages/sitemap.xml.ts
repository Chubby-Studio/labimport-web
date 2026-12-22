// Every page with its language alternates, as Google reads hreflang from a sitemap.
import type { APIRoute } from "astro";
import { PAGES, SITE, alternates, language } from "../lib/i18n";

export const GET: APIRoute = () => {
  const urls = PAGES.flatMap((page) => {
    const group = alternates(page);
    const link = (hreflang: string, path: string) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${SITE}${path}"/>`;
    const links = [...group.map((a) => link(language(a.code).hreflang, a.path)), link("x-default", group.find((a) => a.code === "en")!.path)].join("\n");
    return group.map((a) => `  <url>\n    <loc>${SITE}${a.path}</loc>\n${links}\n  </url>`);
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
