# Bildefelt editorial media pass — 18 September 2026

This pass reviews supplied footage and exports source stills. It does not claim to have browser-tested playback. The baseline is the current Dybde experience on localhost:3000; older direction exports are historical references.

## Deliberate allocation

| Page role | Material | Reason |
| --- | --- | --- |
| Company hero / explicit video | Existing `/media/bildefelt/selection.mp4` and `selection-mobile.mp4` | A real, edited, silent 15.25-second selection across Solstreif, Grillz, Ilden and Japan. Contains the full landscape pictures rather than vertical crops. Label as a selection from the work, with no sound; do not imply a recorded company presentation or soundtrack showreel. |
| Creative production | `/media/bildefelt/new-cut/hoang-escalator.webp` | Human subject within repeated glass/metal diagonals. The frame already gives the section a physical structure. Use original colour or a purposeful CSS grayscale treatment; do not replace the composition with a plain coloured rectangle. |
| Homepage work 1 | The team; new `the-team-portrait.webp` poster | Authored orange graphic arrangement combines two models and clothing. Clearly demonstrates campaign content and differs from the hero material. The filename is retained for interface stability; the final image is a graphic composition. |
| Homepage work 2 | Helt texyy / JØNK | Only genuinely vertical supplied source. Use full 9:16 framing to show breadth in deliverables rather than forcing all works into identical rectangles. |
| Homepage work 3 | Overhand | Apparel/sport subject and native 391:270 frame contrast with the previous two works. Reserve it for its own work presentation. |
| Collaboration explanation | `/media/bildefelt/new-cut/pauserommet-overhead.webp` | A finished-work frame, with path, stairs, light and distance in one composition. It can resolve a layout/typography explanation of the collaboration. It is not behind-the-scenes, a storyboard, a brief or a documented production stage. |
| Menu | `/media/bildefelt/new-cut/lokern-night.webp` | A quiet figure, blue illuminated door and warm architectural facade. No autoplay needed. Preserve complete frame where possible. |

Hero sources do not recur as homepage works, production background, process illustration or menu image. The three homepage works can change independently of the opening edit. Project pages and the complete archive can naturally show the same project media when the visitor chooses them.

## Frame decisions

Dense contact sheets were extracted and inspected for Hoang, The team, Pauserommet and Lokern. Four final stills were viewed at delivery resolution. The first The team candidate at 24.2 seconds was rejected at full size: the pan had residual smear, with the subject's eyes partly closed. The completed graphic composition at 19.7 seconds avoids both faults. The 19.1-second alternative was also rejected because its small entering product cutout and transitional background were unfinished.

| Output | Source | Time | Delivery | Treatment |
| --- | --- | --- | --- | --- |
| `hoang-escalator.webp` | `hoang.mp4` | 0.60 s | 1440 × 994 | Original colour; full source composition. |
| `the-team-portrait.webp` | `the team.mp4` | 19.70 s | 1440 × 1152 | Original colour; full 5:4 graphic composition. |
| `pauserommet-overhead.webp` | `uten tekst pr.mp4` | 24.90 s | 1440 × 608 | Only fixed baked black bars removed at source x0/y270, width3840/height1620; entire active picture retained. |
| `lokern-night.webp` | `1920 50.mp4` | 12.30 s | 1440 × 810 | Original colour; complete facade, figure and doorway. |

Review assets are under `assets/bildefelt/new-cut-review/`. Reproduce them with `python assets/bildefelt/review-new-cut.py`. Reproduce final stills and hashes with `python assets/bildefelt/extract-new-cut.py`; originals remain unchanged in the supplied Downloads/35mm_material folder. Production code uses only delivered public files. Final source/output SHA256, file sizes, dimensions, selection reasons and Norwegian alternative text are in `public/media/bildefelt/new-cut/provenance.json`.

## Factual limits and content model

- Supplied media currently resolves to 15 original work entries in `src/lib/original-films.ts`. The four short Japanese travel clips form one Japan work, not four invented projects. Licensed temporary Pexels studies remain unlisted and must not be presented as original commissions.
- Only Helt texyy is native 9:16. Multiple sources use 391:270 or 5:4. Keep these purposeful compositions. Pauserommet is 64:27 after removing fixed black bars.
- No actual production documentation, BTS footage, team portraits, approved biographies, results, testimonials, crew/year records or client brief documents were supplied. Do not fabricate these to populate visual slots.
- Motionview × Festningen, JØNK, Overhand and Pauserommet names are evidenced in the footage. Clothing/signage alone does not establish Nike, Coca-Cola, Synsam, Erling Haaland or 7-Eleven as clients.
- The existing project model supports optional credits, galleries, alternate cuts, BTS and structured modules. Empty data should omit the corresponding content; it should not produce empty decorative boxes. New work entries should not require hero layout edits.
- This audit did not audition source audio. The existing Bildefelt montage has no audio stream; individual source film playback is a separate explicit user action.

The local Next.js video guide (`node_modules/next/dist/docs/01-app/02-guides/videos.md`) was read before extraction tooling was added. The audit changes no UI or Next.js implementation.
