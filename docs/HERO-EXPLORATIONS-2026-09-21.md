# Six hero directions — 21 September 2026

## Scope and authority

The user's latest instruction rejects the Beyond the Frame Blender showcase as the homepage direction. The request is six implemented, distinct hero design surfaces, researched against 35mm's identity, checked on mobile first, with restrained factual copy so the user can rank them. No direction is selected as the new homepage. Blender/CGI remains a service, not a standalone hero scene.

The main homepage's original Kryssklipp work section and seven-film program have been restored. Prior Blender study assets remain inactive. Unrelated in-progress work has not been reverted.

Execution is code-led, as explicitly requested. These are functioning visual studies, not an approved final brand redesign. There is no approved raster comp. Surface mode: Experience. The gallery is a comparison tool.

## Identity and research

The repository and supplied assets establish the identity: the actual `public/brand/35mm.svg` mark, including its offset, angled upper fragments; Barlow Condensed headings; Instrument Sans supporting text; petrol #101b1e and #243739; pale #dce2df and muted #aab9b9. The six compositions extend this geometry with film frames, splices, portrait windows and image bands. No replacement wordmark, new font identity or invented brand slogan is introduced.

Primary references inspected: https://www.division.global/ (named work and credits carry the studio's authority), https://feelm.no/ (real projects and production capabilities), https://syntaxstudio.no/en (the broader production positioning). These observations inform hierarchy, not copied layouts. The live 35mm.no site was inaccessible through the research tools; own-brand findings come from the project, not a claimed live-site audit. No external mobile audit is claimed. All showcased films and stills come from the existing 35mm asset library; no reference-studio work is presented as 35mm's.

## Direction contracts and first viewport

Gallery: `/utforsk/heroer`. All six routes are noindex and independent of the homepage.

1. **Negativ** — `/utforsk/heroer/negativ`. A large real 35mm logo is the film aperture. Petrol surrounds a moving photographic mark; the compact project title and play action anchor the lower edge. The explicit Open Image action expands the image into its whole frame; a second action changes the selected film.
2. **Kontaktark** — `/utforsk/heroer/kontaktark`. An uneven photographic contact sheet: one large selected film and two smaller angled frames. The master mark sits behind the sheet. Selecting a smaller film promotes it and updates the real title, duration and category.
3. **Sidespor** — `/utforsk/heroer/sidespor`. A narrow petrol spine carries a rotated real logo, beside an immersive portrait image. Three film selectors form the bottom edge. Film selection advances the image vertically; the initial frame is immediately visible.
4. **Kryssfelt** — `/utforsk/heroer/kryssfelt`. Two film planes meet at a diagonal cut, with the logo spanning the intersection. Portrait stacking on mobile becomes a diagonal diptych on desktop. Explicit next-film selection changes the selected project through the cut.
5. **Panorering** — `/utforsk/heroer/panorering`. An oversize mark overlaps a horizontal photographic strip. The adjacent image is already visible, inviting a native swipe. Arrows offer the same navigation; title and play action follow the nearest selected frame.
6. **Forskyvning** — `/utforsk/heroer/forskyvning`. One supplied Hoang photograph is separated into three displaced bands, borrowing the actual mark's cut geometry. An explicit Align Image action resolves the bands into a single image; the film can be opened normally.

## Shared behavior and media

Each study links to the existing work/contact pages and uses the established film dialog. No audio plays in previews. Pause and reduced-motion preferences are honored. Hero frames crop the original preview image area rather than the archive's letterboxed mobile files; full-film playback retains its original aspect ratio.

The comparison footer steps through the six studies. The gallery ranking is local to this browser, survives reload and can be copied for discussion. It sends nothing to a server.

## Evidence and validation

Mobile was inspected first at 390 × 844, followed by desktop at 1280 × 800. Browser screenshots are in `docs/hero-exploration-evidence/`; the matching mobile captures in `public/media/hero-explorations/previews/` are the gallery's real previews, not generated mockups.

The bounded visual pass corrected inherited contain-style image rules, encoded mobile letterboxing, an initial hidden shutter frame, duplicate pause controls, light-on-light action labels, and a desktop spine-label collision. The last capture records each resulting layout. An independent review inspected all twelve hero captures and the three gallery/ranking captures; its single material correction removed Panorering's redundant generic label and the resulting empty desktop caption column.

Browser interaction checks passed: Negativ's aperture and next-film action, Kontaktark's promotion of Grillz, Sidespor's selection of Hoang, Kryssfelt's next film, Panorering's move to Pauserommet, and Forskyvning's alignment toggle. The selected full Pauserommet film reached readyState 4 and played in the existing dialog; closing returned to the same selected project. Pause stopped the active preview. Ranking reorder survived reload; the default order was then restored. Copying the ranking produced the visible success status. Gallery width stayed within the mobile viewport.

Production build (including TypeScript) passes. Scoped ESLint passes. All three site-content tests pass. Existing Node module-type warning is non-failing. Impeccable's context/detector executable could not run on this Windows host; actual browser captures and independent review supplied the visual validation. No deployment was performed.

## Review closure

The independent review's final disposition is **ship** for these six exploration surfaces after the Panorering correction. PRODUCT.md, DESIGN.md and the scoped `extensions.heroExplorations` sidecar entry record the alternatives without replacing existing tokens, history or main-site authority. The next design decision belongs to the user's ranking; no winner has been selected.
