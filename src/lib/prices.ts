// The price in each country, written by tools/prices.py: at launch and after the offer.
import data from "./prices.json";

const prices = data.prices as unknown as Record<string, [currency: string, launch: number, later: number]>;
const zones = data.zones as Record<string, string>;

// The country whose price a language shows until the browser says where it is.
export function country(hreflang: string): string {
  const region = hreflang === "pt" ? "PT" : new Intl.Locale(hreflang).maximize().region;
  return region && prices[region] ? region : "US";
}

export function countryHere(): string | undefined {
  return zones[Intl.DateTimeFormat().resolvedOptions().timeZone];
}

export function money(country: string, hreflang: string): string[] {
  const [currency, ...amounts] = prices[country];
  // Whole prices have no decimals: 55 and not 55.00.
  const digits = amounts.every(Number.isInteger) ? 0 : 2;
  const format = new Intl.NumberFormat(hreflang, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
  return amounts.map((amount) => format.format(amount));
}
