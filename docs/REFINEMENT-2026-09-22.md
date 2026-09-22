# Refinement: Film → CGI, services, archive and project pages

Date: 2026-09-22. The user asked to keep the current direction (Kryssfelt hero, Klippet film programme, petrol/silver, Barlow Condensed, Instrument Sans, supplied mark) and push everything below and around it much further. They explicitly delegated creative decisions ("use your judgement and implement the strongest direction"), so no variant round was run.

## Audit summary (before)

- **Kept:** the hero's two film planes on a diagonal seam, the scroll-scrubbed diagonal wipes between Pauserommet, Overhand and Operation Deichman, the giant contact close, the palette and type.
- **Weak:** the 3D block was an extruded blue logo on an 80svh construction runway that often rendered as an empty petrol panel; services were words without pictures (FILM, 3D-modellering, Kampanje, Sosialt); inner pages used an older header, footer and a uniform thumbnail grid; project pages were one poster, a paragraph and a light "more films" slab; service pages repeated title + paragraphs + CTA; "Ø" rendered with a visible gap in the display face.

## What changed

### Homepage sequence
Hero (unchanged, plus one caption line: what 35mm is, and "Se arbeidet") → film programme (unchanged) → **credit roll of all 15 films** with a hard-cut programme monitor → **Samme vegg. Nytt bilde.** (Film → CGI) → **Det vi lager** (services board) → contact close.

### Film → CGI: `cgi-breakdown.tsx`
One real frame, four stages side by side on the site's diagonal seam: **Opptak** (plate), **Modell** (camera match + wireframe), **Lys** (clay light pass), **Ferdig bilde** (final composite, looping). On desktop a 225svh sticky stage lets scroll wipe each stage across the frame; everywhere else the breakdown plays itself once when it arrives and each stage is a button. Reduced motion shows the four-band still with selectable stages. The plate is the same Pauserommet wall the visitor has just seen in the film programme.

### Services board: `services-board.tsx`
Four disciplines with four grammars: **Film** (letterboxed screening, title set in the lower bar), **3D og CGI** (wireframe at rest; going live renders the final over it along the seam; outline type fills), **Sosialt** (9:16 frame, vertical type), **Kampanje** (one source reframed live into 16:9 / 4:5 / 9:16 via canvases fed by a single video). A vision mixer cuts between tiles on desktop; hover takes the cut; on stacked layouts the tile nearest the centre is live.

### Work archive: `archive-reel.tsx`
A seven-beat editorial rhythm (lead screening, offset pair, single, dense trio) in native ratios; hover-to-play with a playhead on desktop, centre-plays on touch. Filters, search, list view and pagination remain server-rendered.

### Project pages: `project-film.tsx`
Title → screening (native ratio, never cropped) → one-sentence context → type of production (service link) → **four real frames from the film with timecodes** (frame-advance reveal) → next film teaser. No invented roles or credits: the source material has none, so the page shows production type, format and length instead.

### Services index and pages: `services-pages.tsx`
/services is a chapter index (Film, Kampanje, Sosialt, 3D og CGI), four chapters with their own grammar and deliverables, and a pipeline (Idé → Opptak → Etterarbeid → Levering) built only from existing service scope. Each service page leads with its grammar (letterbox / format family / vertical), then scope, a three-step process illustrated with real frames from its examples, and a second example. /services/3d-modellering is now **3D og CGI**: the interactive breakdown, what goes into the image, how the study was made, uses.

### Global
- Every page shares the homepage header and closing footer; new pages render in a clean `kf-page` container, Studio and Contact keep their content in the legacy container.
- Route changes are a **cut**: the incoming page wipes in along the diagonal while the header holds; archive frames and the "next film" teaser **morph** into the project screening (React `ViewTransition`, disabled for reduced motion and manual pause).
- Barlow Condensed "Ø/ø" advances patched (`barlow-condensed-latin-600-fixed.woff`).
- Three.js is no longer loaded on public pages.

## Media truth

- **CGI study** (`assets/cgi-study/`, `public/media/cgi-study/`): original studio study, labelled on the site as "Egen studie, ikke et kundeprosjekt." Plate: Pauserommet source `uten tekst pr.mp4` at 64.1 s (black bars removed). Camera solved from the wall base, both downpipes and a standing performer in the same locked-off shot. Cartridge, film path and materials authored in Blender 5.2.1 (Cycles/OptiX) by `cgi_study.py`; light calibrated against the plate wall (within ~2%); lawn keyed back from the plate over the base; grain over the full frame. The frames on the CG strip are stills from the studio's own films. 192-frame seamless loop (8 s, 24 fps).
- **Film frames** (`public/media/frames/`, `src/lib/film-frames.ts`): decoded frames from each full delivery (`scripts/extract-film-frames.py`); title/end cards and near-duplicates replaced by hand-picked times.
- Nothing else new was generated. No client, crew, year or result claims were added.

## Not done / needs input

- Credits and roles per project (director, DoP, edit, client) — the pages are ready to show them once supplied.
- Real client CGI/VFX breakdowns would strengthen the 3D page further; the study shows the capability honestly until then.
