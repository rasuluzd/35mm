# 35MM

Website for 35MM, a film and VFX studio (live at https://www.trettifem.no). Next.js 16 (App Router), React 19, TypeScript, GSAP (loaded on demand).

## Run locally

Requires Node.js 24 (see `.nvmrc`).

```sh
npm ci
npm run dev          # http://127.0.0.1:3000
npm run check        # typecheck + lint
node --test tests/site-content.test.mjs
npm run build
```

Before changing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Routes

- `/` — Kryssfelt hero, Klippet film programme, a split screen of four works with the way to all of them, the services mixer (Film, Kampanje, Sosialt, 3D og CGI), contact.
- `/work`, `/work/[slug]` — editorial archive (filters, search, list view, pagination) and project pages.
- `/services`, `/services/[slug]`, `/services/3d-modellering` — service index, service pages, 3D and CGI (a perfume from drawing to picture, a lens that comes apart, and four examples).
- `/studio` — what 35MM is, the 35MM mark in 3D and links into the services.
- `/contact` — phone, address, "Book et møte" (Cal.com) and the enquiry form (sent through Formspree; without a form ID it opens an email draft instead).
- `/privacy` — the privacy notice (GDPR art. 13/14) and the storage the site uses. It lists only the services that are switched on. Every page's close carries the company line (Syntax Studio AS, org. no., address) that ehandelsloven § 8 requires.

Norwegian and English are supported.

## Where things live

- Components: `src/components/directors-cut/` (`kryssfelt-home`, `klippet-work`, `work-split` (four works on one screen), `services-mixer` (homepage services), `format-family`, `illustrations/` (service process scenes), `archive-reel`, `project-film`, `services-parts` + one module per services route (`services-index`, `services-pages`, `cgi-page`), `studio-page`, `site-content` for the shared page frame, `shared` for the shell, `scroll-motion` for the on-demand GSAP load); `src/components/player/` holds the film player (`screening`) and the play buttons (`play-glyph`, `play.css`), used everywhere a film opens.
- Content: `src/lib/original-films.ts` (film registry), `services.ts`, `cgi.ts` (the 3D page's examples and films), `work-notes.ts` (one line per film for link previews), `home-program.ts` (placements, checked by the tests).
- Media: `public/media/films` (previews and full films), `klippet` (homepage clips), `frames` (stills decoded from the films, used as posters), `cgi-cases` (the 3D page's films and the 35MM mark, each full size and 720 px, with frame-0 posters), `process` (the service figures' footage, storyboard panels and thumbnail sprites), `social` (one 1200 × 630 JPEG per film for link previews).

## Media pipelines

- Films: `scripts/encode-monolith.py` from the supplied source folder; audit in `assets/footage-audit/`.
- Homepage split screen: `scripts/encode-work-split.py` cuts four passages and the four stills they stand on from the finished films, by frame number, with a 4:5 phone reframe of each.
- Project stills: `scripts/extract-film-frames.py`.
- CGI: `assets/cgi-cases/`. One script per study builds its scene in Blender 5.2 with the shared `studio.py`; the scenes are not kept, the scripts are. The commands stand at the top of each file:
  1. `lens_maps.py` and `perfume_maps.py` draw the engravings into `textures/`.
  2. `lens.py`, `perfume.py` and `grillz.py` build the scenes. The grillz need the model we made for Lalux, which is kept with their files and not in this repository.
  3. `lens_open.py` takes the lens scene apart into a scene of its own; `looks.py`, run just before `render.py`, turns the perfume into a line drawing, a grey model or another colour.
  4. `render.py` renders a camera to `render/<camera>/` (git-ignored): frames 1-97 of `<study>-hero`, `lens-open` and `lens-open-tall`, 101-196 of `<study>-macro`.
  5. `package.py` cuts them into `public/media/cgi-cases/`.

  The 35MM mark in metal is `logo.py` in `cgi-cases.blend`, rendered with `render_case.py -- logo final 1 192` and cut by `scripts/encode-cgi-loops.py`. The retired cartridge study remains in `assets/cgi-study/` as source only.
- Service figures: `scripts/encode-process-media.py` cuts the Pauserommet scene, its last take, the Overhand open-gate take and key visual and the Svarte hansker reel from the source masters, measures the cut points, draws the storyboard panels, packs the thumbnails and writes `src/lib/process-media.ts` (cuts, waveform peaks) and `public/media/process/provenance.json` (hashes, checked by the tests).
- Link previews: `node scripts/social-images.mjs` cuts `public/media/social/<id>.jpg` from each film's poster (or its still in `src/lib/selected-stills.ts`). next/og cannot draw WebP, so a film without one previews with no picture; the tests check every film has one.

## Performance

Measure Lighthouse on a production build (`npm run build`, then `npm start`), not on `next dev`: the dev server ships unminified code and its own tooling, and scores tens of points lower. Keep what helped: no font preload that the first screen does not use, below-the-fold posters that wait for hydration (`MotionMedia deferPoster`), GSAP behind `loadScrollMotion()`, one page module per services route so the process illustrations stay on the service pages, and no CSS for classes that no longer exist.

## Configuration

Copy `.env.example` to `.env.local`:

- `NEXT_PUBLIC_SITE_URL` — canonical origin; defaults to `https://www.trettifem.no`. Any other host gets an `X-Robots-Tag: noindex` header (`next.config.ts`), so previews and `*.vercel.app` stay out of search.
- `NEXT_PUBLIC_CONTACT_EMAIL` — enquiry recipient, defaults to `post@trettifem.no`. (35mm.no is another company's domain; a value there is ignored.)
- `NEXT_PUBLIC_CONTACT_PHONE` — the direct line, defaults to `944 43 355` (dialled as +47).
- `NEXT_PUBLIC_FORMSPREE_FORM` — Formspree form ID (or `https://formspree.io/f/<id>`); defaults to the studio's form `xljdovwq`. Turn reCAPTCHA off for the form in Formspree; the site sends with `fetch` and a `_gotcha` honeypot. If sending fails, the visitor gets the email draft and the phone number.
- `NEXT_PUBLIC_CAL_URL` — the Cal.com booking page, defaults to `https://cal.com/syntaxstudio/35mm` (a cal.eu address works too). Behind "Book et møte" to the contact page and the close. Cal's script loads only when a visitor presses it, so the site sets no third-party cookies before that; keep it that way, or the site needs a consent banner.
- `SITE_INDEXABLE` — the site is open to search engines and AI crawlers; set `false` to close it.
- `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` — ownership codes for Google Search Console and Bing Webmaster Tools (optional; DNS verification works too).
- `/llms.txt` summarises the studio, services and work for AI assistants; `/robots.txt`, `/sitemap.xml` and the schema.org data (`src/lib/structured-data.tsx`) are built from the same content. `public/2eecc576fc5c63b8f2b4e2b81a404ea3.txt` is the IndexNow key (Bing, Yandex, Seznam).

## Documentation

- [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) — product commitments and the current design system.
- [docs/REFINEMENT-2026-09-22.md](docs/REFINEMENT-2026-09-22.md) — current direction, media provenance, open inputs.
- [docs/KLIPPET-MEDIA.md](docs/KLIPPET-MEDIA.md) — homepage clip edits; [docs/DDV-VIEWING-LOG.md](docs/DDV-VIEWING-LOG.md) — title provenance.
- [docs/TEMP-MEDIA-SOURCES.md](docs/TEMP-MEDIA-SOURCES.md) — licences for the unlisted stock studies.
- [docs/VERCEL-DEPLOYMENT.md](docs/VERCEL-DEPLOYMENT.md) — pushes to `codex/initial-site` deploy to production.
