# 35MM

Website for 35mm, a film and VFX studio in the Syntax family. Next.js 16 (App Router), React 19, TypeScript, GSAP (loaded on demand).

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

- `/` — Kryssfelt hero, Klippet film programme, credit roll of all films, the services mixer (Film, Kampanje, Sosialt, 3D og CGI), contact.
- `/work`, `/work/[slug]` — editorial archive (filters, search, list view, pagination) and project pages.
- `/services`, `/services/[slug]`, `/services/3d-modellering` — service index, service pages, 3D and CGI (hero reel, three studies, process).
- `/studio`, `/contact` — studio and the email-draft enquiry form (nothing is sent by the site).

Norwegian and English are supported.

## Where things live

- Components: `src/components/directors-cut/` (`kryssfelt-home`, `klippet-work`, `archive-credits`, `services-mixer` (homepage services), `format-family`, `cgi-media` (CGI reel and studies), `illustrations/` (service process scenes), `archive-reel`, `project-film`, `services-parts` + one module per services route (`services-index`, `services-pages`, `cgi-page`), `site-content` for the shared page frame, `shared` for the shell, `scroll-motion` for the on-demand GSAP load); `src/components/player/` holds the film player (`screening`) and the play buttons (`play-glyph`, `play.css`), used everywhere a film opens.
- Content: `src/lib/original-films.ts` (film registry), `services.ts`, `cgi.ts` (CGI studies, stages and reel shots), `work-notes.ts`, `home-program.ts` (placements, checked by the tests).
- Media: `public/media/films` (previews and full films), `klippet` (homepage clips), `frames` (stills decoded from the films, used as posters), `cgi-cases` (the three breakdown loops and the hero reel, each full size and 720 px, with frame-0 posters), `process` (the service figures' footage, storyboard panels and thumbnail sprites).

## Media pipelines

- Films: `scripts/encode-monolith.py` from the supplied source folder; audit in `assets/footage-audit/`.
- Project stills: `scripts/extract-film-frames.py`.
- CGI: `assets/cgi-cases/` (`product.py`, `logo.py`, `space.py` run inside Blender 5.2, e.g. over the Blender MCP socket; `hero_cameras.py` adds three extra camera moves, saved to `cgi-hero.blend`; `render-all.cmd` renders the loop passes and `render-hero.cmd` the moves, headless; `package.py` cuts the breakdown loops (model → light → final, straight cuts) and the six-shot reel into `public/media/cgi-cases/`). Rendered frames are git-ignored. The retired cartridge study remains in `assets/cgi-study/` as source only.
- Service figures: `scripts/encode-process-media.py` cuts the Pauserommet scene, its last take, the Overhand open-gate take and key visual and the Svarte hansker reel from the source masters, measures the cut points, draws the storyboard panels, packs the thumbnails and writes `src/lib/process-media.ts` (cuts, waveform peaks) and `public/media/process/provenance.json` (hashes, checked by the tests).
- Optional `NEXT_PUBLIC_CONTACT_PHONE` shows a tap-to-call number on the contact page and in the close.

## Performance

Measure Lighthouse on a production build (`npm run build`, then `npm start`), not on `next dev`: the dev server ships unminified code and its own tooling, and scores tens of points lower. Keep what helped: no font preload that the first screen does not use (the studio statement's Unbounded is a 23 KB subset preloaded by /studio only), below-the-fold posters that wait for hydration (`MotionMedia deferPoster`), GSAP behind `loadScrollMotion()`, one page module per services route so the process illustrations stay on the service pages, and no CSS for classes that no longer exist.

## Configuration

Copy `.env.example` to `.env.local`:

- `NEXT_PUBLIC_SITE_URL` — canonical origin.
- `NEXT_PUBLIC_CONTACT_EMAIL` — enquiry recipient, defaults to `film@35mm.no`.
- `SITE_INDEXABLE` — keep `false` until launch.

## Documentation

- [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) — product commitments and the current design system.
- [docs/REFINEMENT-2026-09-22.md](docs/REFINEMENT-2026-09-22.md) — current direction, media provenance, open inputs.
- [docs/KLIPPET-MEDIA.md](docs/KLIPPET-MEDIA.md) — homepage clip edits; [docs/DDV-VIEWING-LOG.md](docs/DDV-VIEWING-LOG.md) — title provenance.
- [docs/TEMP-MEDIA-SOURCES.md](docs/TEMP-MEDIA-SOURCES.md) — licences for the unlisted stock studies.
- [docs/VERCEL-DEPLOYMENT.md](docs/VERCEL-DEPLOYMENT.md) — pushes to `codex/initial-site` deploy to production.
