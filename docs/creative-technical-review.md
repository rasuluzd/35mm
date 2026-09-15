# Creative reset — technical source review

12 September 2026. Bounded review of the active routes and their media, motion, accessibility, indexing and archive paths. Browser QA and the final production build belong to the parent task; no browser was operated during this review. The bundled Next.js 16.3.4 Server and Client Components guide was read before edits. Impeccable's technical-audit guidance informed the review; its local context launcher returned “The system cannot execute the specified program,” so no detector result is claimed.

## Fixes made

### Global motion state was disconnected from CSS

**Material impact:** the motion toggle stopped ambient video and the hero, but capability image animations and compositing/production transitions could continue. Save-data was known only to JavaScript, so a CSS media query alone could not cover it.

`src/components/motion-provider.tsx` now publishes `data-motion="paused|running"` and `data-motion-preference="reduced|full"` on the document element. The same `playing` value still controls ambient players and the hero. Motion preference includes reduced motion, save-data and slow-2G/2G connections. Attributes are removed on provider teardown. The parent task connects these attributes to the global CSS.

**Required static-state detail:** `capability-print` starts with a fully clipped image. A global `animation-play-state: paused` rule alone would leave a newly selected capability image invisible. Paused mode must remove that animation and restore its final unclipped image. The parent task was notified to apply that override, along with the final static state for its mobile opening effect.

### Closing a full film retained its source and buffers

**Material impact:** closing a long production film paused playback but retained the loaded source and decoder/buffers; an in-progress download could continue after the viewer was dismissed.

`src/components/film-player.tsx` now pauses, removes `src` and calls `load()` on close and unmount to release the media resource. Reopening starts with a cleared load-error state. Native controls, captions, Escape/close behaviour, body-scroll restoration and focus return remain in place.

**Explicit playback is preserved:** the full film starts only from the user's Play action and does not check reduced-motion, save-data or the global ambient-motion state. Ambient motion pauses while its dialog is open. The change does not mute full films or substitute a cropped mobile ambient encode for a complete film.

## Findings passed to the parent task

- **Publishing-state bug — sitemap:** the inspected `src/app/sitemap.ts` selected every non-study project. Once indexing is enabled, that would disclose draft and unlisted project URLs. Restrict it to `archiveStatus === "published"` as well as `!study`.
- **Publishing-state bug — homepage opening:** the inspected `src/app/page.tsx` chose the fixed opening slug and then `projects[0]` without checking status. A draft/unlisted entry could therefore remain on the public homepage. Keep an editorial choice if desired, but require published status and fall back to another published/featured entry.

These two files were outside this agent's permitted edit scope. The parent task received the exact fixes; check its final changes for resolution.

## Verified properties

- **Logo integrity:** all four public SVG path `d` attributes exactly match `assets/35mm-original.svg`. `assets/35mm.svg` also matches. The paths were compared as strings; no visual approximation was used.
- **Media loading:** ambient video has `preload="none"` and no initial `src`; the source is attached only when intersecting, active, document-visible and motion-enabled. Mobile source choice uses a 700px media query. Offscreen or hidden-tab players pause. Blocked autoplay leaves the poster; load failure exposes a still-frame fallback. Archive cards are server-rendered images and contain no idle video players.
- **Media footprint:** `public/media` contains 32 files totalling 8,562,049 bytes, including desktop/mobile encodes, posters and stills. This is a directory total, not a per-visit transfer claim. All 28 distinct local media references in the project data exist.
- **Archive scale boundary:** `WorkIndex` and `ProjectLink` are server components. Filtering/pagination runs before rendering, with 24 project entries per page. The active archive does not serialize the entire catalogue into a client component or instantiate 1,000 media players. Obsolete direction/edit components have client-side catalogue imports, but they are not mounted by active routes; retired direction routes redirect home.
- **Hidden work:** archive queries, curated work and related projects exclude non-published entries. Direct project lookup rejects drafts and deliberately allows unlisted URLs. Related selections exclude the current project.
- **Optional content:** project galleries, extra films, breakdowns, VFX/post credits and deliverables render only when their relevant content exists. Native full-film controls and optional caption tracks are retained.
- **Accessibility structure:** current source includes the skip link, `main` target, document language, visible focus rules, labelled range controls, keyboard-operated tab lists, native navigation links and a modal dialog with close/focus restoration. This source review does not assert measured WCAG compliance or responsive layout quality.
- **Indexing guard:** public indexing requires a valid configured origin, `SITE_INDEXABLE=true`, and no temporary studies according to the content guard. While disabled, robots disallows crawling and the sitemap is empty. Route metadata includes descriptions, canonical URLs when configured, OpenGraph and Twitter image metadata. JSON-LD is escaped against a closing script sequence and contains only the confirmed 35MM/Syntax relationship.

## Executed checks

1. **Targeted ESLint:** `npx --no-install eslint src/components/motion-provider.tsx src/components/motion-media.tsx src/components/film-player.tsx` — passed with exit code 0 and no findings.
2. **Real archive-function test under Node 24:** imported `src/lib/projects.ts` and exercised its actual functions against a cloned 1,000-entry catalogue: 990 published, five drafts and five unlisted records. Passed assertions for 42 pages, 24-entry bound, six entries on the final page, complete published coverage without duplicates, draft/unlisted exclusion, combined client/director filtering, no-results state, invalid-page handling, out-of-range clamping, encoded shared URLs, featured limit and related ordering/exclusion. Total check execution was approximately 439ms in this session; this is not a browser performance benchmark.
3. **Asset-reference validation:** recursively collected the project data's local `/media/` paths and asserted that all 28 exist.
4. **Original-logo comparison:** verified four matching path definitions across the original, asset copy and public SVG.

The final integrated-browser pass should confirm pause/play with a newly selected capability, reduced-motion static composition, mobile opening static composition, film open/close/reopen, Escape focus return and source-release behaviour. Build and route-level validation are consolidated in the parent task rather than repeated here.
