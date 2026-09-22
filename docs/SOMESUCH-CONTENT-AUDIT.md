# 35mm content and preservation audit — 19 September 2026

Read-only source audit before the Somesuch redesign. This records the checked-out working tree, not only committed files. No visual or interaction verification is claimed here; integrated-browser observations and screenshots are recorded separately. The user's current Somesuch brief supersedes older, conflicting design directions.

## Existing implementation and preservation boundary

- Next 16.3.4 / React 19.3.0 App Router, TypeScript. `AGENTS.md` requires reading relevant installed Next guides before code changes; those are present under `node_modules/next/dist/docs/`. No framework or integration replacement is necessary.
- `/` renders `DirectorsSurface` → `BildefeltExperience` → `DirectorsShell` / `FilmField` → `Opening(depth)` followed by `MontageBody`. Query-based old hero directions remain handled by `MonolithPage` when `header` or `hero` is supplied. Historical `/utforsk` and `/retninger` routes are separate review material, not public navigation.
- Public `/work`, `/services`, `/services/[slug]`, `/studio`, `/contact` use the shared Directors surface. The actual navigation and native-dialog player live in `src/components/directors-cut/shared.tsx`; `src/components/header.tsx` intentionally returns null on these routes.
- `/work/[slug]` uses `ProjectExperience` / `ProjectContent` for the 15 original films, and a separate older model renderer for the four unlisted licensed studies. Avoid accidentally publishing those studies or breaking their disclosures. The original-film renderer is currently tied to `originalFilm(id)`; a new catalog entry outside that registry follows the generic renderer.
- Preserve `/services/film`, `/services/kampanje`, `/services/sosialt` and all existing work slugs. `/capabilities` permanently redirects to `/services`, with old `service=film` and `service=campaign` intents mapped to the matching service.

The working tree was already substantially dirty. Modified tracked files included PRODUCT/DESIGN, route audit and content tests, app layout/home/contact/work/explore routes, `brief-form`, `header`, `work-index`, `project-link`, Directors `page/shared/site-content`, and catalog/service/home/social-image modules. Existing deletions were `assets/35mm-original.svg` and `assets/35mm.svg`; **do not restore or treat these as accidental redesign changes**. Untracked Bildefelt, montage, navigation/home studies, still-selection/starting-point modules, media, fonts and documentation were existing work to preserve. The actual shipping logo exists at `public/brand/35mm.svg`.

## Approved hero: source dependencies to freeze

`Opening` in `src/components/directors-cut/bildefelt.tsx` is the current hero. Its current content is three lines, “Film. / Kampanje. / Innhold.”, the supplied large mark, a small studio paragraph, film frame, two depth stills, and the “Utvalgt arbeid” section link. The separate “Se video” CTA is already absent from this active hero; `.bf-without-play` remains. Pause and real-fullscreen triggers sit inside the film frame.

- Hero media is `/media/bildefelt/selection.mp4`, responsive `selection-mobile.mp4`, and matching WebP posters. Existing documentation identifies this as a silent 15.25-second selection from Solstreif, Grillz, Ilden and Japan. Do not replace it with one project or a new reel. Side stills are `/media/films/ilden-detail.webp` and `passages-detail.webp`.
- `bildefelt.css` owns `.bf-home`, `.bf-opening*`, `.bf-optical-field`, `.bf-projection*`, `.bf-depth-still*`, `.bf-image-register`, `.bf-onward`, including height and width-dependent rules. It specifies the `#101b1e` / `#dce2df` hero frame, Barlow Condensed 600 heading and Instrument Sans supporting copy.
- `montage.css` also owns hero controls: `.bf-projection-controls` and `.bf-opening-actions.bf-without-play`, including a 540px control breakpoint. Removing that stylesheet wholesale removes hero styling.
- `DirectorsSurface` currently imports `shared`, `frame-formats`, `contact-titles`, `optical-projection`, `second-cut`, `focused-cuts`, `site`, `bildefelt`, `bildefelt-inner`, `bildefelt-shell`, `montage`, and `montage-shell` CSS. Import order matters. `globals.css` (including `surface.css`), shared `.dc-root`/`.motion-media` resets, and global font variables also influence the hero.
- `src/app/layout.tsx` loads Instrument Sans regular/500 and Barlow Condensed 600 as `--font-instrument` / `--font-display`. Do not repurpose these variables globally. A new body design should have scoped typography rather than change the hero's inherited font.
- `MotionMedia`, `MotionProvider`, `FilmField` and `Attention` regulate poster fallback, reduced motion, active previews and player-related pause. `Opening` uses GSAP / ScrollTrigger to flatten perspective and bring saturation back during scrolling. Preserve this approved composition and behavior except for necessary technical fixes.

Suggested protection: scope the new non-hero system to its own class and new navigation; retain hero selectors and media. Compare the same viewport, motion preference, scroll position and video frame when assessing before/after. Moving video frames alone are not a layout regression.

## Truthful offer and contact

The implemented service model is `src/lib/services.ts`, with bilingual text and three detailed services:

| Route | Actual offer | Existing example material |
| --- | --- | --- |
| `/services/film` | Concept/visual direction, direction and filming, edit/finish, agreed versions. Commercials, music videos and narrative films. | Pauserommet; Spiller for å vinne |
| `/services/kampanje` | Creative production for launches/products/brands, campaign/product film, branded content, agreed channel edits. | Overhand; Grillz |
| `/services/sosialt` | Reels, short films, shoots for several releases, re-edits; one release or agreed ongoing collaboration. | Helt texyy; Brødre |

The current request explicitly identifies 35mm as film/VFX practice in the Syntax family. This supersedes the older PRODUCT wording that had replaced Film + VFX with broader creative production. VFX may be expressed as the user's stated capability; however **no VFX-specific credits, breakdowns, before/after evidence, named specialists or guaranteed deliverables are supplied in this catalog**. Do not label a visible composited shot as proof of a particular 35mm VFX role. Existing afterwork/finishing scope is well documented. Neither campaign service nor social service claims media buying, advertising management or measured performance.

`src/lib/site.ts` uses the user-supplied interim `film@35mm.no`, overridable through `NEXT_PUBLIC_CONTACT_EMAIL`. No phone/address/team contact is established. `BriefForm` validates and prepares a local brief, offers copy/download, and opens an email draft. It has no sending backend and explicitly says nothing was sent. Preserve that honest flow. Existing `start=idea|brief|footage` intents are validated through `src/lib/starting-points.ts`; service type intents also remain usable. Current available dropdown types are Film production, Campaign delivery, Ongoing content, Something else; the old VFX & post label exists in a compatibility mapping but is not currently an offered dropdown option.

## Work and media authority

`src/lib/original-films.ts` is the shipping source for 15 supplied works; `src/lib/work-notes.ts` has a distinct bilingual factual description for each. The model intentionally has empty client/year/director/production/credits fields. Preserve that absence. Motionview × Festningen and JØNK are visible end-card/product descriptions, not independently verified contractual client/crew records.

| Slug | Display title | Content / format |
| --- | --- | --- |
| `ilden` | Ilden puster liv | Culture; 16:9; 1:36 |
| `tokyo` | 54 / Tokyo | City portrait; 391:270; 0:20 |
| `oslo` | Oslo | City portrait; 391:270; 0:23 |
| `jewels` | Grillz | Product; 16:9; 0:20 |
| `megamo` | Overhand | Sport/apparel; 391:270; 0:31 |
| `texyy` | Helt texyy | JØNK/social; 9:16; 0:18 |
| `the-team` | The team | Motionview × Festningen/campaign; 5:4; 0:38 |
| `hoang` | Hoang | Portrait; 391:270; 0:20 |
| `brodre` | Brødre | Narrative short form; 391:270; 0:54 |
| `darlig-taper` | Dårlig taper | Narrative/comedy short form; 5:4; 0:53 |
| `spillervinne` | Spiller for å vinne | Music/culture; 16:9; 1:00 |
| `lokern` | Lokern | Short night portrait; 16:9; 0:20 |
| `pauserommet` | Pauserommet | Culture; 64:27; 1:15 |
| `passages` | Japan | Silent visual essay; 16:9; 0:14 |
| `solstreif` | Solstreif | Staged short; 16:9; 0:17 |

Display transformation currently uppercases titles. File IDs remain stable; Solstreif uses `shadows-of-evil` media filenames. Grillz, Japan and Solstreif are descriptive working titles, not newly confirmed names. Eighteen originals underpin the 15 entries because Japan uses four distinct supplied travel sources.

Each work has preview/full and mobile variants under `public/media/films`, a main poster and detail still. Full playback preserves original colors/proportions. `public/media/bildefelt/new-cut/provenance.json` records source frame times, dimensions and hashes for Hoang escalator, The team graphic composition, Pauserommet overhead and Lokern night. These are finished-film frames, not studio/team photography or BTS. `selected-stills.ts` deliberately substitutes The team's approved graphic poster throughout public discovery. Do not revert it to a blurred frame. Older `/media/directors-cut` montages overlap project content and belong to retained experiments.

The local font directory includes OFL records for Instrument Sans/Serif, Barlow, Unbounded, Archivo Black, Bodoni Moda, Syne and Dela. Existing licensed fonts can provide the new design without importing reference assets. Keep the supplied SVG master paths through `Mark`/`public/brand/35mm.svg`; do not recreate the logo with text.

## Archive growth and routes

`src/lib/projects.ts` provides typed `Project`, publication status, complete media/credits/module fields, featured ordering and related discovery. It combines 15 published originals with four explicitly **unlisted** licensed Pexels studies. `getProject` keeps unlisted direct links available; static generation and archive discovery exclude them. No CMS or database is configured or needed for this redesign.

`queryArchive` runs server-side: search, real-content facets, stable editorial ordering, then 24-item pagination. `WorkIndex` receives only one result page, renders posters (no videos), supports normal GET submissions and query-preserving URLs. Secondary facets appear only when meaningful or already active. `ProjectLink` disables route prefetch. Around 1000 records therefore mean 42 pages, not 1000 media players. Maintain this query boundary and bounded DOM; do not replace it with a client-side all-project video array.

Preservation risks: redesign links must retain filters/back navigation; the current project “All work” link goes to `/work` and drops query state. Shared film URLs and dialog history should be kept coherent with browser Back. Site indexing remains gated by configured site URL and `SITE_INDEXABLE=true`. Page metadata, project OG images, Norwegian locale and canonical route generation already exist.

## Verification inputs

Existing checks: `npm run typecheck`, `npm run lint`, `npm run build`, `tests/site-content.test.mjs`, `tests/sequence-score.test.mjs`, and `scripts/site-content-audit.mjs`. Some historical docs still say six published entries or old directions; current code has 15 and is authoritative. Update claims around the final implemented redesign rather than treating old delivery logs as present browser proof.
