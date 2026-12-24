// The fictitious report drawn on the home page. The names of the tests come from LabReportKit (see
// README.md), the units are the ones each country prints and the numbers follow the language.
import names from "./analytes.json";
import { language } from "./i18n";

// The name that Apple gives to its invented people.
export const PERSON = "John Appleseed";

export type TestID = "glucose" | "creatinine" | "sodium" | "potassium" | "calcium" | "ferritin" | "tsh" | "vitamin_d";

interface Measure {
  value: number;
  unit: string;
  low: number;
  high: number;
  digits: number;
  loinc?: string;
}

export interface Row {
  id: TestID;
  short: string;
  name: string;
  value: string;
  unit: string;
  low: string;
  high: string;
  range: string;
  loinc?: string;
  // Where the value falls inside the range, from 0 to 1.
  position: number;
}

const SHORT: Record<TestID, string> = { glucose: "Glu", creatinine: "Cre", sodium: "Na", potassium: "K", calcium: "Ca", ferritin: "Fer", tsh: "TSH", vitamin_d: "D" };

const MASS: Record<TestID, Measure> = {
  glucose: { value: 92, unit: "mg/dL", low: 70, high: 99, digits: 0, loinc: "2345-7" },
  creatinine: { value: 0.81, unit: "mg/dL", low: 0.5, high: 0.95, digits: 2, loinc: "2160-0" },
  sodium: { value: 140, unit: "mmol/L", low: 136, high: 145, digits: 0, loinc: "2951-2" },
  potassium: { value: 4.1, unit: "mmol/L", low: 3.5, high: 5.1, digits: 1, loinc: "2823-3" },
  calcium: { value: 9.4, unit: "mg/dL", low: 8.6, high: 10.2, digits: 1 },
  ferritin: { value: 78, unit: "ng/mL", low: 13, high: 150, digits: 0, loinc: "2276-4" },
  tsh: { value: 2.4, unit: "mIU/L", low: 0.4, high: 4, digits: 2, loinc: "3016-3" },
  vitamin_d: { value: 31, unit: "ng/mL", low: 30, high: 100, digits: 0 },
};

const MOLAR: Record<TestID, Measure> = {
  ...MASS,
  glucose: { value: 5.1, unit: "mmol/L", low: 3.9, high: 5.5, digits: 1, loinc: "14749-6" },
  creatinine: { value: 72, unit: "µmol/L", low: 45, high: 84, digits: 0, loinc: "14682-9" },
  calcium: { value: 2.35, unit: "mmol/L", low: 2.15, high: 2.55, digits: 2 },
  ferritin: { ...MASS.ferritin, unit: "µg/L" },
  vitamin_d: { value: 78, unit: "nmol/L", low: 75, high: 250, digits: 0 },
};

const MOLAR_LANGUAGES = new Set(["nl", "hr", "cs", "sk", "hu", "sv", "da", "no", "fi", "ru", "uk", "zh-hans"]);

export function row(code: string, id: TestID): Row {
  const m = (MOLAR_LANGUAGES.has(code) ? MOLAR : MASS)[id];
  const format = new Intl.NumberFormat(language(code).hreflang, { minimumFractionDigits: m.digits, maximumFractionDigits: m.digits });
  const [value, low, high] = [m.value, m.low, m.high].map((n) => format.format(n));
  return {
    id,
    short: SHORT[id],
    name: (names as Record<string, Record<string, string>>)[code][id],
    value,
    unit: m.unit,
    low,
    high,
    range: `${low} - ${high}`,
    loinc: m.loinc,
    position: (m.value - m.low) / (m.high - m.low),
  };
}

export function sampleDate(code: string, year = 2026, month = 3, day = 3): string {
  return new Intl.DateTimeFormat(language(code).hreflang, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, day)));
}
