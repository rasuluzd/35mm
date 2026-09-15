# 35MM — Street Cut delivery and verification

12 September 2026. This report covers the implementation after the user's latest rejection of the Optical direction. The older Optical delivery/finish conclusions are superseded.

## Delivered experience

The opening is now a full-frame street shot, with condensed Film + VFX titles and the original oversized 35MM artwork. Its shutter and title reveal run once. Closing a film or resuming ambient motion preserves the completed composition. There is no scene picker or carousel.

The homepage has one short proposition, two curated films, a visual compositing study, a compact process link and an image-backed invitation. Longer capability and production explanations live on their dedicated pages. Paper, asphalt, silver and burgundy replace the rejected olive/serif world; original logo geometry is unchanged.

The VFX study shows a concrete operation: unchanged source photograph -> hand-traced subject matte -> type behind the subject in a finished campaign frame. Visitors can compare with a range or select the source, mask and final passes. Its entry reveal is bounded, and the static result remains complete with motion off. It is explicitly a website study using PNW Production/Pexels imagery, not a commissioned VFX breakdown. Rejected generated cutouts were not shipped.

Work is curation plus a server-rendered archive. URL-backed search, category/facet filters, grid/index presentation and 24-entry pagination remain intact. Rich typed project records support authorship, publication state, mobile media, credits, context, stills, optional real breakdowns, BTS and related work. The existing 1,000-record query verification is recorded in `content-model.md` and `creative-technical-review.md`; the visual reset did not alter those query functions.

## Executed checks

- `npm run check`: TypeScript and ESLint passed after the final source edits.
- `npm run build`: production build passed; all 16 build entries generated successfully. The final production server runs locally on port 3011.
- All interface testing used the Codex integrated browser. No external browser or Playwright automation was used.
- Desktop 1440×960: opening, portrait and landscape project pages, archive curation, services, Studio and contact inspected.
- Mobile 390×844: opening, composite, archive, all four project openings, services, process, Studio and contact inspected. Norwegian and English navigation/copy were exercised.
- Tablet 768×1024: opening and shortened homepage inspected. Temporary viewport overrides were reset after verification.
- Film dialog opened and played the licensed clip. Escape restored the page and trigger focus. Ambient pause/resume kept a complete static composition and did not replay the opening shutter.
- Source/Matte/Final controls changed the composition. The native range displayed a 50% source/final comparison and remained usable with ambient motion paused.
- Mobile navigation opened, switched language and closed with Escape, restoring focus to its summary.
- Archive search produced an empty result; clearing the query restored all four entries. Movement filtering returned one project. Switching to Index preserved that filter in the URL and led to the matching project.
- Service tabs responded to arrow keys. The campaign enquiry link preselected Campaign delivery in the optional brief fields. VFX deep links selected the VFX service.
- Process navigation now lands at `/studio#production`; stage selection updates its explanation and output. Mobile thumbnail labels and Norwegian service line breaks were corrected. Ctrl/Meta/Alt shortcuts pass through the tab handlers.
- A fictional local preview brief was prepared and copied successfully. Its result explicitly stated that nothing was sent. No message or enquiry was transmitted.
- `/opengraph-image` rendered the new branded 1200×630 social image in the integrated browser.
- No warnings or errors from the production origin were present in the captured console log. An earlier development CSS typo was corrected before the passing production builds.

Representative final captures are in `.impeccable/review/street-*.png`, including desktop, mobile, tablet, work, project, capabilities, Studio, contact and compositing states. The independent finish review is in `creative-finish-review.md`.

## Performance and accessibility limits

Ambient video uses posters and `preload="none"`, attaching a source only when visible and allowed to play. Offscreen/hidden-tab playback pauses. Full-film close releases its source. Archive entries are server-rendered stills, not an array of live players. The street ambient encodes are 406,349 bytes desktop and 228,364 bytes mobile. The three loaded font files total 76,920 bytes before HTTP transfer overhead; no animation library or WebGL dependency was added.

Source review covers reduced-motion/save-data/slow-network preferences, complete static compositions, semantic controls, visible focus and native playback. The browser pass exercised explicit pause and keyboard behavior. No operating-system preference was changed to simulate reduced motion, and no Lighthouse/Core Web Vitals benchmark or formal WCAG audit is claimed.

## Content required before public launch

The supplied catalogue still consists of four licensed Pexels studies. Original 35MM films, genuine VFX breakdowns and approved production credits are needed for real commissioned-work proof. No clients, awards, offices, team scale or campaign outcomes were invented.

Brief creation currently prepares, copies and downloads locally. A confirmed public email enables a draft; direct submission requires a connected and tested delivery service. Canonical origin and indexing should be enabled only after replacing the temporary studies and completing those launch decisions. Nothing was deployed publicly.

Impeccable's written workflow and independent review were used. Windows Application Control blocked its executable; that protection was not bypassed, and no successful Impeccable detector run is claimed.
