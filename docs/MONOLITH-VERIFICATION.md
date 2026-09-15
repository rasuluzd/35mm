# Monolith delivery verification

Verified locally on 15 September 2026 against the production build served at `http://127.0.0.1:3011`.

## Delivered

- `/` and `/retninger/monolith`: shared full Monolith experience using all six supplied films.
- First-showcase alternatives: `?showcase=sequence`, `?showcase=editorial`, `?showcase=diptych`. All three compared on desktop; sequence retained, with editorial pacing used further down the page.
- All six original films appear in the public archive and have individual project pages. Additional catalog entries automatically enter the extra homepage section.
- Original files remain unchanged. Encoded previews, full films and selected stills live in `public/media/films`; the manifest records their source files and edit points.

## Build and content checks

- `npm run check`: TypeScript and ESLint passed.
- `npm run build`: optimized Next.js build passed, including the final WOFF2 font and optional-year changes.
- All 14 checked routes returned HTTP 200 and a main heading: home, work, contact, studio, capabilities, three showcase alternatives and six project pages.
- All 24 encoded MP4 files have valid durations and faststart metadata. Previews are silent; full versions include the soundtrack. Full-mobile Ilden supports byte-range delivery (HTTP 206).
- Initial home HTML contains no attached video sources. Full films are requested only after explicit playback.
- Catalog checks confirmed six published originals, no inferred production years and no unknown-year facets. A mixed confirmed/unknown-year fixture still filters confirmed years correctly.
- Unbounded was compressed from 778,272-byte TTF to 260,264-byte WOFF2. Glyph order, horizontal metrics and variable axes match the source font.
- Machine-readable route/media results: `MONOLITH-TECHNICAL-CHECKS.json`.

## Browser checks

Used the integrated browser with native scrolling. Traversed the whole page at desktop and mobile sizes, including slow and fast scrolling. Captured 1440 × 900, 1366 × 640, 1280 × 720, 390 × 844 and 320 × 568 viewports. Evidence is in the locally ignored `.impeccable/review/monolith` directory.

- Desktop opening plays three muted ambient sources; the two side planes use smaller previews.
- Mobile opening plays one central preview; side planes remain posters. Below-fold players start without sources.
- Pause stops ambient playback and scroll-driven scene updates; resume works.
- Full-film playback pauses ambient media. Mobile selects the full-mobile source. Escape closes the dialog, releases the source, restores scroll and returns focus to its trigger.
- Film navigation lands at the intended section. Short phones use ordinary document flow, with reachable playback controls. Checked phone widths have no horizontal overflow.
- English and Norwegian layouts were checked, including the English mobile closing phrase “Feel it.”
- The final production browser session reported no console errors or warnings.

Reduced-motion behavior was checked in the CSS and motion/media provider implementation; browser preference emulation was unavailable. No measured frame-rate, external-device, network-throttling or comprehensive accessibility certification is claimed.

## Independent finish review

A fresh reviewer inspected the supplied viewport and section captures, both alternative showcases, and relevant source. It found one material issue: unsupported production years. That correction was applied, built and recaptured; the reviewer's bounded verdict was **ship**, with that finding scored **resolved**. The verdict does not certify animation smoothness or playback performance.

Impeccable context and detector executables could not run on this machine (“The system cannot execute the specified program.”). The written workflow and independent review were used; no execution-policy bypass was attempted.

## Content still awaiting the studio

Film titles are working labels. Official titles, production years and client/crew credits can be added when supplied; unknown values are omitted. The existing enquiry creates a local brief and has no configured delivery backend. Deployment remains local, as specified by the existing project brief.

See `MONOLITH-MEDIA.md` for the workflow for adding films.
