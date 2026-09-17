# Utsnitt / Dybde — implemented and rehearsed

Date: September 17, 2026. Local implementation only. The existing dev server remains on port 3000.

## Review routes

- `/utforsk`: the two preferred directions first, with earlier references retained.
- `/utforsk/utsnitt`: recommended overall; the aperture, screenings, different work formats, production passage and invitation form the clearest continuous identity.
- `/utforsk/dybde`: the more spatial alternative; all five opening films can be selected, and the remaining page develops that sense of unequal scale and depth.
- `/utforsk/innhold`: internal per-work placement table, original proportions and project links.

## Material placement

Both directions expose nine curated works in their main journeys. Every one of the fifteen registered works also has a permanently visible, directly playable title in the film programme and a project page in the archive. The full programme is a compact typographic index, not another grid of video cards.

| Work | Utsnitt main journey | Dybde main journey |
| --- | --- | --- |
| Ilden puster liv | Large first screening | Opening selection; culture/film passage |
| Solstreif | Independent film/voice passage | Opening selection; large first screening |
| The team | Campaign lead | Opening selection; campaign space |
| Grillz | Smaller product detail | Opening selection; product detail |
| Overhand | Apparel/sport campaign passage | Apparel/sport campaign passage |
| Helt texyy | Native portrait social format | Opening selection; native portrait social format |
| Brødre | Native landscape short format | Native landscape short format |
| Spiller for å vinne | Music passage | Music passage |
| Japan | Visual essay beside production process | Visual essay beside production process |
| Pauserommet | Film programme and archive | Film programme and archive |
| Dårlig taper | Film programme and archive | Film programme and archive |
| Hoang | Film programme and archive | Film programme and archive |
| Oslo | Film programme and archive | Film programme and archive |
| 54 / Tokyo | Film programme and archive | Film programme and archive |
| Lokern | Film programme and archive | Film programme and archive |

The separate silent 25-second selection remains accessible from Utsnitt's opening. Japan continues to combine the four previously registered source shots. Independent projects remain individually named; proximity is not presented as a shared campaign. No registered work lacks a destination. Solstreif, Grillz and Japan remain descriptive working titles; final naming, client approvals, dates, credits and results have not been supplied. No facts have been invented to fill those gaps.

## Interaction changes

- Arrival / transformation / hold replace compressed opening intervals. The sticky stage is 100svh inside a 265svh opening; no scroll cancellation, forced playback, snap-back or smooth-scroll library.
- Important actions never sit inside the animated image mask. Later frames use regular document flow, with a short image-only reveal when substantially visible.
- One viewport-selected ambient preview plays across the page. Dybde plays only its selected plane; the hidden fallback stops once WebGL renders. Unselected/offscreen sources are released after a return buffer.
- Dybde's camera distance fits the chosen native format to both viewport axes. Narrow screens and low laptops rearrange identity, copy and controls. Extremely low viewports use an ordinary scrollable opening rather than pinning.
- Full playback starts muted. Menu and player suspend the background. Closing restores focus without scrolling the source frame away. The player fits video between its own header and controls instead of adding a guessed video height to them.
- Menu section links now place keyboard focus at the destination; the next Tab continues in that section. Previously focus could return to the opening film selector.
- Static reduced-motion/data paths retain all work and controls. Dybde does not require WebGL on this path. Source ratios are preserved in ordinary previews and full playback.

## Verification actually performed

In the integrated browser, using native accessibility actions, keyboard input, screenshots and browser viewport overrides; no Playwright:

- Ordinary scroll, small incremental scroll inputs, rapid multi-page passes, reversals and return through both opening scores. Reviewed arrival, transformation, resolved hold and exit; content remains reachable when skipping ahead.
- Both openings at low laptop size **1366 × 620**, mobile **390 × 664**, and narrow mobile **320 × 568**. Dybde also at **1440 × 900**; Utsnitt also in the browser's ordinary desktop viewport. Mark/copy overlap found in Dybde was corrected with separate viewport-height-aware placement.
- All fifteen works opened and closed from **each** direction: nine actual curated frames plus the six programme-only works. The player and sound controls appeared, without load-error states during those checks. This was not a full-duration screening of every film.
- All five Dybde opening selections changed the selected state and matching full-film action on mobile.
- Helt texyy actually played in portrait on laptop and mobile; replay, pause and seeking to eight seconds were exercised. Escape returned to the source frame with focus. Silent Japan retained its no-sound control state.
- Mobile short-format composition and end/contact composition reviewed. Menu links, permanent production copy, the complete material table and campaign CTA were inspected. Campaign CTA reached the enquiry with **Kampanje** selected; no enquiry was sent.
- Manual motion pause and continued native scrolling were exercised. Keyboard Tab after the corrected menu section link reached the production section's studio link.
- A **844 × 390** landscape viewport checked the wide Pauserommet player with its close, seek, sound and fullscreen controls present.

Physical touchpad inertia, physical touch input, mobile browser chrome/safe-area changes, actual OS reduced-motion switching, GPU failure and performance profiling were not tested on devices. Small wheel deltas and viewport overrides are approximations, not those device tests. Reduced-motion and renderer-failure paths were reviewed in code. No cross-browser certification is claimed.

Validation: `npm run check` passes (six existing image-element warnings, zero errors); production build passes; four Node tests pass for score endpoints/reversal, camera framing across source ratios, and complete content coverage. Browser logs retained transient missing-CSS errors from the interval while the new file was being created; subsequent compilation and the reviewed pages succeeded.

## Main implementation

`focused-cuts.tsx` / `focused-cuts.css` own both full journeys. `sequence-score.ts` owns shared progression/framing math. `home-program.ts` owns the placement register. `spatial-room.tsx` contains renderer/source ownership and fitting. `shared.tsx` contains silent opening playback and focus-aware menu/player behavior. Existing unrelated directions and supplied footage remain in place.
