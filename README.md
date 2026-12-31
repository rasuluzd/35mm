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
AUDIT_ORIGIN=http://127.0.0.1:3000 node scripts/site-content-audit.mjs   # every route, in both languages, on a running site
```

Before changing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).

## Routes

- `/` — the reel over the whole screen, three films in one picture, four service cards (Film, Sosialt, Kampanje, 3D og CGI), a split screen of four works with the way to all of them, contact.
- `/work`, `/work/[slug]` — all the work on one page, by kind (`src/lib/work-groups.ts`), and project pages.
- `/services`, `/services/[slug]`, `/services/3d-modellering` — the four services on one screen with a calm take each, one page per service, 3D and CGI (diamond grillz, an ad for a shoe, a film of television sets in a forest, an ad for a perfume, an ad for a can of Nocco, the vignette for Eksentrisk, and the effects for Lalux).
- `/contact` — phone, address, "Book et møte" (Cal.com) and the enquiry form (sent through Formspree; without a form ID it opens an email draft instead).
- `/privacy` — the privacy notice (GDPR art. 13/14) and the storage the site uses. It lists only the services that are switched on. Every page's close carries the company line (Syntax Studio AS, org. no., address) that ehandelsloven § 8 requires.

Norwegian and English are supported.

## Where things live

- Components: `src/components/directors-cut/` (`kryssfelt-home`, `klippet-work`, `work-split` (four works on one screen), `services-mixer` (homepage services), `work-wall` (the work page), `project-film`, `service-system` and `service-kit` + one module per services route (`services-index`, `service-film`, `service-social`, `service-campaign`, `cgi-page`), `site-content` for the shared page frame, `shared` for the shell, `scroll-motion` for the on-demand GSAP load); `src/components/player/` holds the film player (`screening`) and the play buttons (`play-glyph`, `play.css`), used everywhere a film opens.
- Content: `src/lib/original-films.ts` (film registry), `services.ts`, `cgi.ts` (the 3D page's examples and films), `work-notes.ts` (one line per film for link previews), `work-groups.ts` (the work page's order), `home-program.ts` (placements, checked by the tests).
- Media: `public/media/films` (previews and full films), `klippet` (the homepage's and the service pages' clips), `work` (one chosen still per work for the work page, and the loops of its two 3D studies), `menu` (the three films behind the menu's words), `frames` (stills decoded from the films, used as posters), `cgi-cases` (the 3D page's films and the 35MM mark, each full size and 720 px, with frame-0 posters), `process` (the service figures' footage, storyboard panels and thumbnail sprites), `social` (one 1200 × 630 JPEG per film for link previews).

## Media pipelines

- Films: `scripts/encode-monolith.py` and `scripts/encode-films.py` from the supplied source files; audit in `assets/footage-audit/`. They cut by the second, so run `scripts/encode-clean-edges.py` after them: it re-cuts the loops by frame number, so none opens or closes on a sliver of another shot.
- Work page: `scripts/encode-work-stills.py` cuts the still each film and reel stands on, the 3D studies with their loops, and Savastan's own loop for the large place (the barber, its first scene).
- Homepage films: `scripts/encode-klippet.py`. Service cards, and the scene and reels on the film and social pages: `scripts/encode-service-cards.py`. Services index: `scripts/encode-services-stage.py`. All three write their hashes to `public/media/klippet/provenance.json`, which the tests check.
- Menu: `scripts/encode-menu-films.py` cuts the three films behind the menu's words from the finished ones, by frame number: the ring from Lalux, the television sets in the forest and the perfume, each in a wide cut and one for phones and upright tablets. The hashes go in `public/media/menu/manifest.json`, which the tests check.
- Homepage split screen: `scripts/encode-work-split.py` cuts four passages and the four stills they stand on from the finished films, by frame number, with a 4:5 phone reframe of each.
- Project stills: `scripts/extract-film-frames.py`.
- 3D films with sound: `scripts/encode-ads.py` cuts the three spec ads and the vignette (which has no sound) for the player, their own pages and the work page, after `package.py` has cut their pictures.
- CGI: `assets/cgi-cases/`. One script per study builds its scene in Blender 5.2 with the shared `studio.py`; the scenes are not kept, the scripts are. The commands stand at the top of each file:
  1. `grillz.py` builds the scene. It needs the model we made for Lalux, which is kept with its files and not in this repository.
  2. `render.py` renders a camera to `render/<camera>/` (git-ignored): frames 1-97 of `<study>-hero`, 101-196 of `<study>-macro`.
  3. `package.py` cuts them into `public/media/cgi-cases/`.

  `perfume_maps.py`, `perfume.py` and `looks.py` made the studio's own perfume, which the site no longer shows (29 December 2026).

  The forest has a folder of its own, `assets/cgi-cases/forest/`, with a README: the models are fetched from Poly Haven (CC0), and the sets show the films in `public/media/films/`. The site shows the owner's own edits of that film, `SKOG MASTER 2.mov` and the upright `SKOG MASTER REEL.mov`, made again without grain or flicker by `forest/calm.py` (the two files called `– uten korn`), which `package.py` cuts from; the masters are kept with the project and not in this repository. So are the shoe film, `wide version onisuka.mp4`, and the perfume ad, `libre ig og tiktok3.mp4`, with the Blender projects they were rendered from, and the ad for the can, `sippepånocco2.mp4`. The vignette comes from its own project, `EKSENTRISK Ident` in the user's folder (`LES MEG.md` there says how it is made). `forest/model.py` renders the grey model that the film fades over to and back from.

  The 35MM mark in metal is `logo.py` in `cgi-cases.blend`, rendered with `render_case.py -- logo final 1 192` and cut by `scripts/encode-cgi-loops.py`; no page shows it now. The retired cartridge study remains in `assets/cgi-study/` as source only.
- Service figures: `scripts/encode-process-media.py` cuts the Pauserommet scene, its last take, the Overhand open-gate take and key visual and the Svarte hansker reel from the source masters, measures the cut points, draws the storyboard panels, packs the thumbnails and writes `src/lib/process-media.ts` (cuts, waveform peaks) and `public/media/process/provenance.json` (hashes, checked by the tests).
- Link previews: `node scripts/social-images.mjs` cuts `public/media/social/<id>.jpg` from each film's poster (or its still in `src/lib/selected-stills.ts`). next/og cannot draw WebP, so a film without one previews with no picture; the tests check every film has one.

## Performance

Measure Lighthouse on a production build (`npm run build`, then `npm start`), not on `next dev`: the dev server ships unminified code and its own tooling, and scores tens of points lower. Keep what helped: no font preload that the first screen does not use, below-the-fold posters that wait for hydration (`MotionMedia deferPoster`), GSAP behind `loadScrollMotion()`, one page module per services route, and no CSS for classes that no longer exist.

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
