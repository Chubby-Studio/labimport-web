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
  language is missing a text or has one too many. `{n}`, `{later}` and the names of links
  such as `{mail}` are filled in by the site.
- `src/lib/i18n.ts`: the list of languages, the domain and the contact address.
- `src/lib/sample.ts`: the invented report of the pictures. Never use a real one.
- `src/components/Gap.astro` and `Together.astro`: what Health shows, redrawn. No picture of Apple's app
  is used.
- `src/lib/prices.json`: the price of each country, at launch and after the offer, and the country of
  each time zone. `tools/prices.py` writes it. The browser picks the country from its own time zone and
  sends nothing.
- `src/lib/analytes.json`: names of the tests in each language, taken from LabReportKit. Traditional
  Chinese is written by hand, because the package only has Simplified.
- `src/lib/store.ts`: the App Store identifier. While it is empty the site says "Coming soon"; once
  filled in, it shows the download button.
- `src/lib/analytics.ts`: the Google Tag Manager container. See Analytics below.
- `public/assets/`: styles, icon, fonts and social previews. Apple devices use SF Pro from the system
  and the rest Roboto Flex, whose license is in the same folder.
- `public/assets/app/<code>/`: the captures of the app in each language. Basque and Galician show the
  Spanish ones, because there are none of theirs yet.
- `tools/frames.mjs`: puts a capture of the app inside the picture of a real iPhone. The pictures are
  not in the repository; `FRAMES` is the folder that has them.
- `tools/og.mjs`: renders the social previews from the built home. Run it again after changing a
  `home_h1` or the header, and raise the version of the image in `Base.astro`, since apps keep the old one.

## Analytics

The site counts visits with Google Analytics (`G-YBHHS1X9RG`), whose tag is inside the Tag Manager
container `GTM-5BCN36SG`. `site.js` loads the container only after the visitor accepts the cookie
notice, and with every advertising permission denied. The choice is kept in the browser under
`consent`, and the Cookies link in the footer opens the notice again. Withdrawing it deletes the
cookies.

Any tag added to the container reaches the site without a deploy. Before adding one, check that the
cookie notice and the "This website" section of the privacy page still tell the truth.

## Translations

The 27 languages are those of LabReportKit, with Chinese in both scripts. The texts other than
English are AI translations that no native speaker has reviewed yet.

## Publishing

The site is live at https://labimport.app since 22 December 2026, on GitHub Pages. The domain is at
Hover: four A records to GitHub and a `www` CNAME that redirects to the bare domain.

Merging to `main` does not publish. To publish, run the Deploy workflow by hand.

### The privacy page and what the app sends

The app has TelemetryDeck and RevenueCat, and the page describes both. On 26 December 2026 the code
of the app (build 16) was compared with this list: what it sends to each one matches. What the two
services do with it comes from their documentation, read on 22 December 2026. What is left is to
compare the page with the privacy labels in App Store Connect.

The page is true while all of this holds, so check it again when the app changes what it sends:

- RevenueCat receives the anonymous identifier that the app makes from the App Store download, the
  same one scrambled for TelemetryDeck, and nothing else that identifies the person, nor attribution.
- RevenueCat also receives each view of the purchase screen and where it was opened from.
- RevenueCat tells TelemetryDeck about purchases and refunds only: product, time, price, currency,
  country and Apple's transaction number, under the scrambled identifier. When a purchase changes
  identifier, the event has the original ones too.
- No TelemetryDeck event carries report contents, results, test names, a name or a date of birth.
- Nothing else leaves the device except the problem reports and, in the person's own iCloud, whether
  the free report is used. The app does not read Health.
- A problem report is an email that the person sends to hello@chubby.studio. The diagnostic report
  has no results, names or text of a report, and the PDF goes only if the person adds it. Deleting
  it once the error is fixed is done by hand, also from the bin.
- The App Store privacy labels say the same as the page.

RevenueCat's documentation does not say whether it stores IP addresses, so the page only says that it
may work out the country.
