# 35MM project content and archive

The catalog in `src/lib/projects.ts` combines the supplied films from `src/lib/original-films.ts` with retained licensed studies. Project routes consume the shared model. Monolith curates its first six positions and automatically renders subsequent films in an extra editorial section. This is a typed repository catalog, with a defined query boundary for a future CMS or database. No CMS account or database has been connected.

## Publication truth

The six published entries use the user's supplied footage; their titles are working labels. The four licensed Pexels studies remain unlisted and attributed for existing demonstrations. Their `study: true`, `hero.status: "temporary"`, source credits and licence links remain. An empty director, production or year field means no confirmed information; do not infer attribution from the subject or source creator, or production year from file timestamps.

Do not add client names, production credits, campaign results or VFX breakdowns without supplied evidence. A technical content slot is not an offered specialism or a finished commission.

## Fields

| Content | Fields and purpose |
| --- | --- |
| Identity | Unique durable `slug`, `title`, `description`, `note`, `category`, optional confirmed `year` and `client` |
| Authorship | `directors` supports multiple names and profile URLs; `production` supports credited companies; `authorship` supports role, name and URL; singular `director` remains compatible with earlier entries |
| Discovery | `tags`, `formats`, `featured`, optional `featuredOrder`, `archiveStatus`, `relatedSlugs` |
| Media | `hero`, optional `film`, `stills`, `alternateCuts`, `bts`, optional `breakdowns`, `socialImage` |
| Credit groups | `credits`, `vfxCredits`, `postCredits`; groups render only when populated |
| Delivery | Optional `deliverables` |
| Editorial content | Ordered `modules` for bilingual context, full-frame image, gallery and video sections |
| Translation | `translations.nb` can override title, description and note; module copy contains explicit `en` and `nb` versions. Existing licensed-study image descriptions retain the language dictionary. New media descriptions should receive translations through that same localization layer. |

Categories include commercial, music video, fashion, culture, documentary, movement, atmosphere, portrait, VFX, CGI, post-production, experiment and campaign. Add a deliberate taxonomy value and Norwegian label when a genuinely different category arrives. Formats and tags remain editorial strings so the project can contain film, stills, motion, portrait, landscape, BTS and other assets independently of its primary category.

Each `MediaAsset` supports a film source, poster, separate mobile source and poster, desktop/mobile focal points, aspect ratio, accessible description, temporary/final status and an optional caption track. Empty optional media slots render nothing. `stills` can include a bilingual caption independently of its accessible description.

`ProjectModule` is a discriminated union:

```ts
{ type: "context", id, title: { en, nb }, body: { en, nb }, detail?: { en, nb } }
{ type: "image", id, image: { src, alt, aspectRatio, caption?: { en, nb } } }
{ type: "gallery", id, title: { en, nb }, images: [...] }
{ type: "video", id, title: { en, nb }, media: ... }
```

Use stable module IDs. The same page renderer handles each project. An absent film, empty gallery, missing BTS clip or empty credit group never creates an empty section. Breakdowns only render supplied before/final image pairs; interface masking demonstrations must not populate these fields.

## Curation and publication

`getFeaturedProjects(limit)` selects published, featured entries and sorts by `featuredOrder`, year and stable slug. Unknown years have a stable fallback, render no date, and do not enter year facets. The archive opening requests two; the count is a composition choice rather than a catalog size assumption. Filtering and index view omit that opening so returning visitors reach results quickly.

`archiveStatus: "published"` makes the entry discoverable in the archive and related work. `unlisted` allows a direct project link but removes archive and related discovery. `draft` is unavailable from the public route. Static route generation excludes drafts and unlisted work. Global indexing remains controlled by the existing launch guards; this catalog is not a draft-access security system.

Related discovery first respects ordered `relatedSlugs`. Remaining candidates rank shared category, shared directors, shared tags and study status, then use year and slug for stable ordering. The current entry is excluded. Zero or one project works without wraparound, broken links or modulo arithmetic.

## Archive behavior at scale

The archive is a server component. `parseArchiveQuery` normalizes request parameters and `queryArchive` filters, facets, sorts and slices before rendering. No complete catalog is passed to a client archive component. Archive tiles and index rows use responsive still posters, with lazy loading and route prefetch disabled; they create no video elements. The initial curation preloads only its first poster.

Every state is addressable and survives reload, back and sharing:

```text
/work?q=casting&category=Fashion&view=index
/work?year=2026&director=Name&format=Film&client=Name&page=2
```

Search covers title, Norwegian title override, description, note, category, year, client, directors, credited authors, production, tags and formats. Terms combine with AND. Category filters are always available from real content. Year, director, format and client controls appear once at least 12 projects exist and the facet has multiple options; an active deep-link filter remains visible regardless of catalog size. Each facet count respects search and other selected facets while excluding its own selection.

The archive renders 24 results per page, with stable newest-year/title sorting, bounded page links, previous/next navigation, a clear empty state and reset. Invalid pages start at page one; an out-of-range page resolves to the final available page. URLs preserve all other query state when changing presentation or page. Search and facet forms use standard GET submission and work without custom browser JavaScript.

With 1,000 projects this means 42 pages: 24 results on each full page and 16 on the last. A browser never receives 1,000 archive cards or 1,000 video players. For materially larger libraries, replace the in-memory `queryArchive` catalog with a server-side CMS/database query implementing the same return shape. Add appropriate indexes there; do not move filtering into the browser.

## Verification, 12 September 2026

`npm run typecheck` passed after implementation. An ephemeral Node assertion run generated 1,000 synthetic records in memory and verified all 42 pages, 24-item page bounds, 16 final results, complete unique coverage, page clamping, compound filtering, facet counts, exact search, empty results, draft/unlisted exclusion, query URL persistence, editorial featured limits and scored related navigation. All assertions passed in approximately 181 ms. Synthetic records were never written to the shipping catalog.

The integrated-browser review is part of the parent task's full route review. Local Next.js 16.3 documentation was read for request-time `searchParams`, server/client boundaries, Link, and Image. New poster images use `preload` rather than the deprecated Image `priority` prop.
