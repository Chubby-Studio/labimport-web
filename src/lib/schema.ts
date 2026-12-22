// Structured data (schema.org JSON-LD) shared by the pages.
import { EMAIL, SITE } from "./i18n";
import { appStoreURL } from "./store";

export const organization = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "Chubby Studio",
  url: SITE + "/",
  logo: `${SITE}/assets/icon-512.png`,
  email: EMAIL,
};

export const website = (inLanguage: string) => ({
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "Lab Import",
  url: SITE + "/",
  inLanguage,
  publisher: { "@id": organization["@id"] },
});

export const app = (description: string, inLanguage: string) => ({
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#app`,
  name: "Lab Import",
  description,
  inLanguage,
  applicationCategory: "HealthApplication",
  operatingSystem: "iOS, iPadOS",
  image: `${SITE}/assets/icon-512.png`,
  ...(appStoreURL ? { installUrl: appStoreURL, downloadUrl: appStoreURL, sameAs: [appStoreURL] } : {}),
  publisher: { "@id": organization["@id"] },
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: SITE + item.path,
  })),
});
