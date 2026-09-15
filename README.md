# 35MM

Creative production for brands, agencies and artists. The homepage follows the user-selected **Monolith** world: Editorial composition, monumental lettering, native-format work and clear ways of collaborating. Mobile leads with one large campaign image. Inner routes retain the existing commercial and archive system. Built with Next.js 16.3.4, React 19.3.0 and TypeScript. Work stays local for the user's later deployment.

## Run locally

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Use `npm run dev -- --port 3010` for another port. The scripts bind to `127.0.0.1`.

```sh
npm run check
npm run build
npm run start -- --port 3010
```

Before changing Next.js code, read the relevant bundled guide in `node_modules/next/dist/docs/`, as required by `AGENTS.md`.

## Implementation

- `/`: Editorial opening, campaign/social work with a naturally integrated wide Solstreif edit, positioning, dark collaboration accordion, Ilden, studio note with Japan and contact. Original cool hero colours flow through the sections.
- `/retninger/monolith`: Editorial by default; `?concept=spread` is selected, with `?concept=billboard` and `?concept=wordmark` retained for comparison. Ilden supports `?showcase=sequence|editorial|diptych`.
- `/work`: server-rendered search, categories/facets, Frames/Index views and 24 results per page. URL state survives sharing and Back; entries use stills.
- `/work/[slug]`: film screening, approved credits, stills, editorial modules, optional extras and related work.
- `/capabilities`, `/studio`, `/contact`: visual service explanations, production approach and a useful local brief.

English and Norwegian are supported. Monolith uses self-hosted Unbounded and Instrument Sans; inner routes retain Barlow Condensed. The original SVG logo is preserved. Ambient media has complete posters, responsive sources and shared pause/motion/data preferences. Mobile animates only the campaign hero plane and uses ordinary flow instead of the desktop sticky scenes. Full films use native controls and responsive sources, retaining source audio where present. The historical compositing study is no longer displayed on the active capabilities route.

`src/components/monolith/monolith.css` supplies shared styles; `editorial.css` follows it for the selected homepage. `src/app/globals.css` imports `surface.css`; work/project routes load `archive.css`, and commercial routes/components load `commercial.css`. Check mounted components before changing retained historical styles.

## Content and launch dependencies

The fifteen published work entries come from `src/lib/original-films.ts` and all eighteen supplied `Downloads/35mm_material` sources; four Japanese travel shots form one editorial montage. Titles remain working labels, with limited context supported by visible end cards. Production years and client/crew credits are omitted until confirmed. The four licensed Pexels studies remain unlisted and attributed. See [adding films](docs/MONOLITH-MEDIA.md) for encoding, poster selection and catalog updates.

Project stories live in the catalog's bilingual modules, not project-specific route copy. Featured order and archive publication are separate. Optional genuine breakdowns, alternate cuts, BTS, captions, deliverables and credit groups render only when supplied. The archive query has been exercised with 1,000 in-memory records; pagination bounds browser output rather than creating a thousand media players. See [content model and query verification](docs/content-model.md).

Active studio and capability routes use supplied footage. Historical compositing code and study assets remain in the repository but do not define those routes. No approved client records, crew roster, awards, results or genuine production breakdowns have been supplied. Visible end-card names are project context, not evidence of client contracts or outcomes.

Copy `.env.example` to `.env.local`:

- `NEXT_PUBLIC_SITE_URL`: confirmed canonical origin.
- `NEXT_PUBLIC_CONTACT_EMAIL`: public recipient for email drafts; defaults to the user-supplied interim address `film@35mm.no`.
- `SITE_INDEXABLE`: keep `false` until launch approval. Indexing also requires a valid origin and no published study entries.

Brief preparation is local: copy, download and an email draft addressed to the user-supplied interim recipient `film@35mm.no`. Nothing is sent or persisted by a backend. Direct delivery needs a configured submission service and tested success/error states before it can be claimed. The existing indexing guard remains in place.

## Current documentation

- [Product commitments](PRODUCT.md)
- [Monolith direction and alternatives](docs/MONOLITH-DIRECTION.md)
- [Current commercial research, alternatives and verification](docs/COMMERCIAL-REVIEW-2026-09-15.md) — Feelm.no is the principal reference; Feelming is excluded.
- [Earlier Monolith build, browser and review evidence](docs/MONOLITH-VERIFICATION.md)
- [Adding supplied films](docs/MONOLITH-MEDIA.md)
- [Implemented design system](DESIGN.md) and [compact Impeccable sidecar](.impeccable/design.json)
- [Project content model and archive verification](docs/content-model.md)
- [Creative research and commercial review](docs/creative-research.md)
- [Technical source review](docs/creative-technical-review.md)
- [Media provenance](docs/TEMP-MEDIA-SOURCES.md) and [source-frame manifest](assets/rebuild-media.json)

The current Monolith commercial contract supersedes earlier homepage recommendations. Earlier direction/delivery documents remain historical evidence for inner routes and past proposals. Screenshot evidence stays in ignored `.impeccable/review/`; temporary probes stay in `tmp/`, and the retained source contact sheets are in `assets/footage-audit/`.


Earlier inner-route implementation evidence: [Street Cut delivery](docs/CREATIVE-RESET-DELIVERY.md) and its [finish review](docs/creative-finish-review.md).

Current mobile/Editorial decisions and verification: [Editorial update](docs/EDITORIAL-MOBILE-DIRECTION.md). Solstreif uses the newly supplied file through its recorded media ID; originals remain unchanged.
