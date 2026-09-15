# Hero directions — verification, 12 September 2026

## Completed

- `npm run check`: TypeScript and ESLint pass, with no warnings after switching the gallery logo to Next Image. A stale generated route type was regenerated with `next typegen` before the successful check.
- `npm run build`: production compilation, type checking and route generation pass on Next.js 16.3.4. Production preview runs at `http://127.0.0.1:3011/retninger`.
- All five hero routes and the chooser inspected in the integrated browser at desktop 1440×960 and mobile 390×844.
- Native video verified as muted, playing and without controls. Desktop loaded the 1280×720 source. Mobile Monolith loaded the portrait source on all three planes; all three playheads advanced and the document width equalled the 390px viewport.
- Portal canvas reported a rendered video texture. The native video remains underneath as fallback. The portal headline was repositioned to keep it clear of the changing video, and recaptured on both device classes.
- The fresh review found one material issue: Obsession's fine italic strokes lost contrast over light clothing. A local black veil now spans the title's image region (28–70% of frame height), while preserving the exposed image above/below. The production build passes after this CSS correction. The reviewer scored the fix resolved on fresh desktop/mobile captures, with no visible regression; final disposition is `ship` at this fix-list scope.
- The prototype choice links navigate between routes. The contact CTA was followed in the production build and reached the existing project-brief form.
- Browser error/warning log was empty during the implementation pass.
- Reference-media source list and edit decision list are retained; no invented client work is presented.

## Limits

- Reduced-motion and data-saving fallbacks were inspected in implementation; browser preference emulation was not available through the integrated browser controls. No claim of a complete WCAG audit is made.
- Autoplay was verified without audio; this reel has no audio track. This round presents five hero proposals, not a final selection or a replacement of all existing site pages.
- Screenshots establish static composition, not every frame of an animation. The integrated browser's stitched full-page capture was malformed; ordinary validated viewport captures replaced it for review.
- Impeccable's executable is blocked by Windows Application Control. No detector or binary bypass was attempted in this round. The written workflow and a fresh reviewer are used.

Review screenshots: `.impeccable/review/{hard-cut,portal,street-press,monolith,obsession}-{desktop,mobile}.png`, plus `directions-gallery-desktop.png`, `directions-gallery-middle-desktop.png` and `directions-gallery-mobile.png`.
