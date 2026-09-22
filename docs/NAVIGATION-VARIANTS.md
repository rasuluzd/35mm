# Three navigation studies — 19 September 2026

Scope: header and opened menu only. The user rejected the preceding orange/multi-color body direction and requested three more ambitious navigation variants as the first step. This pass does not change the approved hero, homepage body or public navigation default. No variant has been selected.

Review route: `/utforsk/navigasjon?variant=splitt|lysrom|sekvens`. The chooser is available both over the original page and inside the open menu. Preview UI is explicitly separate from eventual production navigation.

Shared colors: ink #090e12, silver #e7eeef, projection light #b8dbea, rule #748189. No orange UI surfaces. Real supplied imagery provides its own color. Existing 35MM master logo is retained.

## A — Splitt

Unbounded at its heavy end, compressed spacing and oversized words. A compact asymmetric header becomes four horizontal bands of navigation. The active band widens and footage enters through its cut. Opening comes from a horizontal slit; alternating bands settle from opposite directions. Closing reverses the slit. Film is contained in the same navigational plane as the type.

```
35MM   production                        project   MENY / bars
----------------------------------------------------------------
ARBEID                                      [moving image]
TJENESTER                                  [closed strip]
STUDIO                                     [closed strip]
KONTAKT                                    [closed strip]
```

## B — Lysrom

Bodoni Moda italic becomes monumental navigational lettering around a luminous central projection. An optical menu control opens the full scene through an expanding iris. Four destinations surround the moving picture on desktop; mobile interleaves the words vertically around a diagonal image. Pointer movement gives the projection a small depth response; focus changes its footage. A quiet light field continues the optical idea while the menu is open.

```
35MM               production            project    Meny (iris)
----------------------------------------------------------------
Arbeid                                         Tjenester
                [wide projected film]
Studio                                           Kontakt
```

## C — Sekvens

Archivo Black is vertically expanded into a dense poster face. The header centers the logo, with project and menu at opposite ends. The menu unfolds as four edge-to-edge vertical images, with staggered image heights and the destinations anchored below them. The selected column goes from photographic monochrome into moving color. On mobile the wall becomes two rows, retaining all four immediately legible destinations.

```
project                     35MM                      MENY |||
----------------------------------------------------------------
   image    |            |   image    |
            |   image    |            |   image
 ARBEID     | TJENESTER  | STUDIO     | KONTAKT
```

## Behavior and guardrails

All destinations are real links. Hover only changes presentation; no information or navigation is hidden behind it. Native modal dialogs provide keyboard containment. Escape, visible close and destination navigation release the page lock and return focus. Background page motion pauses while menu footage plays. Only the active menu video plays, muted. Reduced-motion/user-pause disables choreography and automatic preview playback while retaining navigation.

Local fonts were already supplied with their OFL license files. Footage uses the supplied Spiller for å vinne, Hoang, Brødre and Oslo; it is ambient work evidence, not a fictional showreel or a claim about client outcomes.

## Verified in the integrated browser

Desktop visual reviews at 1440 x 900, 1920 x 1080 and the short 1280 x 650 laptop size. Mobile visual reviews at 390 x 844 and 320 x 568. The 701 px composition was separately inspected and its longest Sekvens word corrected. Layout measurements for every variant at 320, 430, 700, 701, 768, 1024, 1280 and 1920 px: no horizontal scene overflow; menu footer remained inside the viewport. Small-height Splitt and Sekvens allow the navigation region to scroll while close and comparison controls remain available.

Observed opening and closing for the three variants, footage changing with keyboard focus, active-only video playback, explicit reduced-motion mode with every preview video paused, Escape and visible closing, forward/backward focus wrapping, and restored focus/scroll. A clean opening/closing test retained scrollY 937.33 before and after. Selection is integrated with Next's native history support; returning from a destination preserves the selected variant.

The menu links lead to the existing work, services, studio and contact pages. These pages retain their existing navigation while the alternatives remain studies. No alternative has been installed as the homepage default.

Technical checks: production build and TypeScript passed; ESLint had no errors and the same 12 existing image warnings. All 7 existing tests passed. No browser console errors in the final check. Physical iOS/Android touch, mobile browser chrome behavior and device-specific rendering have not been tested in this pass.
