# Three cinematic topbars — 2026-09-16

## Follow-up: hero proposals available alongside headers

The user subsequently asked to see the three earlier hero proposals again in addition to the headers. They are now optional choices, independent of the topbar, in the shared “Header + hero” panel. The original Editorial opening remains the default.

| Hero parameter | Proposal | Display typography |
| --- | --- | --- |
| none / `hero=original` | Original Editorial | Unbounded |
| `hero=cinemascope` | Cinemascope | Barlow Condensed |
| `hero=titles` | Title sequence | Instrument Serif |
| `hero=cut` | Final cut | Archivo Black |

For example, `/?header=titles&hero=cinemascope` pairs Fortekst navigation with the Cinemascope hero. Both controls preserve the other parameter, so all twelve combinations are available. The root and invalid hero parameters render original Editorial. Earlier correction notes below describe the preceding stage; the optional hero compositions and their finite title/gate entrances are now restored at the user's request.

Follow-up checks: typecheck, ESLint and production build passed. The integrated browser verified all three restored hero choices on desktop, Final cut on a 390px mobile viewport, independent header/hero URL updates, native keyboard selection, and returning to original Editorial. No new package dependency was added.

## Corrected brief

The user clarified that “header” means the actual topbar with the logo and navigation. The original Editorial hero text, composition, Unbounded typography and media are restored. Compare three creative topbars within the existing 35MM world. Uppercase project names and restrained motion below the hero remain from the preceding work.

Preserve the supplied logo, dark blue-grey palette, footage, source aspect ratios, commercial content and routes. No final header choice is inferred.

## Proposals

| URL | Proposal | Navigation typography |
| --- | --- | --- |
| `/?header=cinemascope` | Filmstripe | Barlow Condensed |
| `/?header=titles` | Fortekst | Instrument Serif |
| `/?header=cut` | Søker | Archivo Black |

The earlier URL IDs are retained so existing review links still work. Filmstripe is the initial comparison view. A small fixed chooser at the bottom provides review access without inserting a selector into the hero. The three variants change the topbar, while the Editorial opening remains the same.

All variants retain the original header heights: 84px on desktop and 70px on mobile. The mobile navigation uses a native dialog. Fonts are licensed local assets.

## Preserved motion

The original Editorial opening behavior is restored. The previous experimental hero title/gate entrances and alternate hero compositions are removed.

- Selected work: shallow film-gate reveal once per frame (700 ms).
- Positioning: a 600 ms optical-focus settling moment.
- Collaboration: selected media cuts in over 500 ms; plus/minus and content opacity confirm expansion.
- Studio: a brief lateral gate (650 ms).
- Closing invitation: a small baseline arrival (650 ms), with directional link feedback.
- Pause, reduced motion and data preferences share MotionProvider. Hidden-tab/offscreen animations finish or cancel. Already-seen supporting sections do not replay. Source-visible CSS is the fallback.

No new dependency, loading gate, scroll capture, perpetual JavaScript loop or automatic sound.

## Uppercase titles

Original-film and project export boundaries normalize display titles with Norwegian-aware uppercase, including translated study names. IDs/slugs, credits, alt text and descriptive copy are preserved. Oversized ILDEN PUSTER LIV feature lettering is uppercase too.

## Verification

- `npm run check`: TypeScript and ESLint passed.
- `npm run build`: production build passed.
- Integrated browser: all three headers inspected at approximately 1000px desktop width and 390 × 844px mobile size.
- The original Editorial hero is visually restored; the `Opening` function is unchanged in the git diff.
- The review chooser updates the URL and button pressed states.
- The native mobile menu opens; Escape closes it and returns focus to the trigger.
- Reduced-motion preferences were reviewed in source, without OS preference emulation.
