# 35MM site extension — verification, 17 September 2026

## Implemented
The selected Dybde opening now leads a complete public site: homepage, work archive, all 15 supplied-work project pages, services index, three service pages, studio, contact, menu, footer, shared player, error and not-found states. `/capabilities` redirects to `/services`; film/campaign query links retain a relevant destination. Historical experiments remain available outside the public navigation.

The editorial allocation and factual gaps are in SITE-CONTENT-MAP.md. The browser-readable internal map is `/utforsk/innhold`. There are three unique films on the homepage and two distinct evidence films on each service page. No footage on studio, contact, services index or footer. Rendered HTML placements are checked against the register; no duplicated archive feature rail. Each project has one principal preview and complete playback, with related projects linked by title rather than more background footage.

## Verification
- `npm run check`: TypeScript and ESLint pass. Six existing `<img>` performance advisories remain in historical concepts and supplied/pre-encoded media components; no lint errors.
- `npm run build`: production compilation and route generation pass.
- `node --test tests/*.test.mjs`: seven checks pass (scroll holds/reversibility, native camera fit, complete work directory, unique placements, complete service content, distinct bilingual work descriptions).
- `node scripts/site-content-audit.mjs`: 31 HTTP/HTML checks pass; all 15 supplied works occur in the archive and every project route has its principal film. Checks include query/search/empty/list states, redirects, missing-service 404 and the internal map. These are route/content checks, not a claim that pixels were measured through HTTP.
- Reviewed existing source/editorial audit and encode provenance, and visually re-compared Tokyo/Japan source contact sheets 01/03/04/05/06. Different exports are not counted as distinct footage.

## Integrated-browser checks
Used native accessibility/browser actions, without Playwright, on the existing local dev server.
- Menu → services index → film → campaign → social → service-specific contact. Global navigation and footer routes work.
- Homepage at 1366×620 and 390×664: ordinary scroll, backward/forward direction changes, resolved film hold, rapid passage to work and contact. Logo and Ilden action remain within the viewport. 640×390 landscape opening also inspected.
- Desktop service proof at native 64:27 (Pauserommet) and 391:270 (Overhand). Mobile social proof stays 9:16, with a separate 391:270 narrative example in document flow.
- Full player opens from service previews, begins muted, shows seek/audio/fullscreen/close controls; Escape restores the source link and reading position. Settled 320×568 portrait player verified. Screenshot evidence distinguishes settled frames from transient viewport resizing.
- Contact service preselection confirmed. Entered synthetic local test data and prepared a brief; correct content/type appeared, with explicit unsent state and draft/download/copy actions. No email sent and no external transmission.
- Studio inspected in mobile and low desktop. Archive search OVERHAND returned exactly one work, and its project link opened the correct page. Project view and complete-film action inspected on low desktop.
- Menu via Enter, Tab and Escape; first navigation link receives focus and activates. Manual reduced-motion preference checked (and restored), static opening preserves text/film access. English toggle checked and Norwegian restored.

## Limits and open content
Viewport emulation does not certify physical phone browser chrome, touchpad inertia or OS accessibility toggles. The reduced-motion application path was exercised via the shared manual control. Full media files and all routes were checked; visual UI checks sampled the shared project template and original aspect ratios, rather than replaying every full film to its end. Studio/team imagery, approved names for descriptive working titles, crew/year/client records and documented results remain unsupplied. Contact remains the existing local email-draft workflow, not a sending backend. Nothing was deployed.

## Finish review and correction
The independent screenshot/code review initially returned **fix** for three homepage findings: content showed through the compact header, the desktop film caption collided with the framed image, and the reduced-motion fallback added surrounding bars. One CSS correction batch gave the compact header an opaque midnight ground and boundary while preserving the transparent arrival, fitted the caption into the image gutter or above it on taller desktops, and centered the transparent fallback at native 16:9.

Five affected captures were reviewed again in `.impeccable/review/site`. Final disposition: **ship**, with all three findings resolved within those findings and captured viewports. This was a scoped recheck, not a new whole-site audit. The final build, check, seven tests and 31 HTTP/HTML route/content checks pass with the six existing image advisories noted above. Nothing was deployed.
