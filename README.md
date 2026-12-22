# labimport.app

Website of Lab Import, the iOS app that imports lab report PDFs into Apple Health. It is a static
Astro site with the structure of Libretta's: one JSON per language and no server.

```bash
npm install
npm run dev
npm run build
```

It needs Node 22.23.4 or later.

## Pages

Each language has a home page, a guide (how to add blood tests to Health on iPhone), support and
privacy. English lives at `/` and the others at `/<code>/`. Nobody is redirected: when the browser
prefers another language, a notice offers it.

## Where things are

- `src/i18n/<code>.json`: every text. English is the reference, and the build fails if another
  language is missing a text or has one too many. `{mail}`, `{apple}`, `{github}` and `{n}` are
  filled in by the site.
- `src/lib/i18n.ts`: the list of languages, the domain and the contact address.
- `src/lib/sample.ts`: the invented report of the pictures. Never use a real one.
- `src/lib/analytes.json`: names of the tests in each language, taken from LabReportKit. Traditional
  Chinese is written by hand, because the package only has Simplified.
- `src/lib/store.ts`: the App Store identifier. While it is empty the site says "Coming soon"; once
  filled in, it shows the download button.
- `public/assets/`: styles, icon, fonts and social previews. Apple devices use SF Pro from the system
  and the rest Roboto Flex, whose license is in the same folder.
- `tools/og.mjs`: renders the social previews. Run it again after changing a `home_h1`.

## Translations

The 27 languages are those of LabReportKit, with Chinese in both scripts. The texts other than
English are AI translations that no native speaker has reviewed yet.

## Publishing

The site is not published. When it is time:

1. Make the repository public, as Libretta's is, or pay for a GitHub plan with Pages for private ones.
2. In Settings, Pages, choose GitHub Actions as the source and set `labimport.app` as the domain.
3. Run the Deploy workflow by hand, or add the push to `main` to its triggers.

Before launch, check the privacy page against the app. It says that there is no account, no server,
no analytics, that Apple handles the payments and that the app does not read Health.
