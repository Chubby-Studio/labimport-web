// The 27 languages LabReportKit reads, Chinese in both scripts. The order is the order of the menu.
// English lives at the root; every other language under /<code>/.

export interface Language {
  code: string;
  hreflang: string;
  name: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", hreflang: "en", name: "English" },
  { code: "es", hreflang: "es", name: "Español" },
  { code: "ca", hreflang: "ca", name: "Català" },
  { code: "eu", hreflang: "eu", name: "Euskara" },
  { code: "gl", hreflang: "gl", name: "Galego" },
  { code: "fr", hreflang: "fr", name: "Français" },
  { code: "de", hreflang: "de", name: "Deutsch" },
  { code: "it", hreflang: "it", name: "Italiano" },
  { code: "pt", hreflang: "pt", name: "Português" },
  { code: "nl", hreflang: "nl", name: "Nederlands" },
  { code: "pl", hreflang: "pl", name: "Polski" },
  { code: "ro", hreflang: "ro", name: "Română" },
  { code: "hr", hreflang: "hr", name: "Hrvatski" },
  { code: "cs", hreflang: "cs", name: "Čeština" },
  { code: "sk", hreflang: "sk", name: "Slovenčina" },
  { code: "hu", hreflang: "hu", name: "Magyar" },
  { code: "sv", hreflang: "sv", name: "Svenska" },
  { code: "da", hreflang: "da", name: "Dansk" },
  { code: "no", hreflang: "no", name: "Norsk" },
  { code: "fi", hreflang: "fi", name: "Suomi" },
  { code: "tr", hreflang: "tr", name: "Türkçe" },
  { code: "el", hreflang: "el", name: "Ελληνικά" },
  { code: "ru", hreflang: "ru", name: "Русский" },
  { code: "uk", hreflang: "uk", name: "Українська" },
  { code: "ja", hreflang: "ja", name: "日本語" },
  { code: "zh-hans", hreflang: "zh-Hans", name: "简体中文" },
  { code: "zh-hant", hreflang: "zh-Hant", name: "繁體中文" },
  { code: "ko", hreflang: "ko", name: "한국어" },
];

export const SITE = "https://labimport.app";
export const EMAIL = "hello@chubby.studio";

export interface Section {
  h: string;
  p?: string[];
  steps?: string[];
  // Paragraphs that follow the steps.
  after?: string[];
}

export interface Page {
  title: string;
  description: string;
  intro: string;
  sections: Section[];
}

export interface Texts {
  language_label: string;
  home_title: string;
  home_description: string;
  home_h1: string;
  home_lede: string;
  home_soon: string;
  home_store: string;
  nav_how: string;
  nav_price: string;
  gap_h: string;
  gap_p: string;
  flow_h: string;
  flow_p: string;
  duo_p: string;
  check_h: string;
  check_p: string;
  card_h: string;
  card_p: string;
  private_h: string;
  private_p: string;
  gain_h: string;
  gain_p: string;
  languages_h: string;
  languages_p: string;
  price_h: string;
  price_first: string;
  price_free: string;
  price_free_p: string;
  price_offer: string;
  price_rest: string;
  // Has {later}, the price after the offer.
  price_once_p: string;
  faq_h: string;
  faq_p: string;
  end_h: string;
  ui: {
    lab: string;
    person: string;
    collected: string;
    test: string;
    result: string;
    unit: string;
    range: string;
    section: string;
    hospital: string;
    clinic: string;
    health: string;
    labs: string;
    in_range: string;
    sleep: string;
    weight: string;
    pressure: string;
  };
  // The guide has its address in each language, so its slug is one more text.
  guide_slug: string;
  guide_updated: string;
  guide: Page;
  support: Page;
  privacy_updated: string;
  privacy_summary: string[];
  privacy: Page;
  notice_link: string;
  notice_close: string;
  cookie_text: string;
  cookie_accept: string;
  cookie_reject: string;
  cookie_link: string;
}

const files = import.meta.glob<Texts>("../i18n/*.json", { eager: true, import: "default" });

export function texts(code: string): Texts {
  const t = files[`../i18n/${code}.json`];
  if (!t) throw new Error(`Missing src/i18n/${code}.json`);
  return t;
}

// The path of every text in a language file: two files with the same shape give the same list.
function shape(value: unknown, path = ""): string[] {
  if (typeof value === "string") return value.trim() ? [path] : [];
  return Object.entries(value as object).flatMap(([key, inner]) => shape(inner, `${path}.${key}`));
}

const reference = shape(texts("en"));
for (const { code } of LANGUAGES) {
  const own = shape(texts(code));
  const wrong = [...reference.filter((path) => !own.includes(path)), ...own.filter((path) => !reference.includes(path))];
  if (wrong.length) throw new Error(`${code}.json does not match en.json: ${wrong.join(", ")}`);
}

export function language(code: string): Language {
  const found = LANGUAGES.find((l) => l.code === code);
  if (!found) throw new Error(`Unknown language ${code}`);
  return found;
}

// The path of a page in a language: "/" + "privacy/" for English, "/es/" + "privacy/" for Spanish.
export function localized(code: string, rest = ""): string {
  return (code === "en" ? "/" : `/${code}/`) + rest;
}

export type PageName = "home" | "guide" | "support" | "privacy";
export const PAGES: PageName[] = ["home", "guide", "support", "privacy"];

export function pagePath(code: string, page: PageName): string {
  if (page === "home") return localized(code);
  return localized(code, page === "guide" ? `${texts(code).guide_slug}/` : `${page}/`);
}

export const alternates = (page: PageName) => LANGUAGES.map((l) => ({ code: l.code, path: pagePath(l.code, page) }));

// The `lang` route parameter: undefined for English, which lives at the root.
export function routeParam(code: string): string | undefined {
  return code === "en" ? undefined : code;
}

export function codeFromParam(param: string | undefined): string {
  return param ?? "en";
}
