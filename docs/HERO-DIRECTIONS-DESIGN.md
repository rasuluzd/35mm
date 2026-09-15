---
name: 35MM — Five hero directions
description: Built prototype record for a pending choice among five independent visual worlds.
colors:
  lab-paper: "#f0efe9"
  lab-ink: "#181819"
  lab-line: "#a8a8a2"
  lab-selected: "#e2e2dc"
  shared-light: "#f5f3ec"
  hard-base: "#ac1944"
  hard-ribbon: "#ed4e87"
  hard-ribbon-ink: "#291523"
  hard-dot: "#ff6797"
  portal-surface: "#dcdde7"
  portal-ink: "#252332"
  portal-italic: "#292536"
  portal-orbit: "#b4b1c9"
  press-blue: "#173cc9"
  press-paper: "#fff4cc"
  press-sticker: "#f5a1c9"
  press-sticker-ink: "#231f48"
  monolith-stage: "#252624"
  monolith-type: "#efefe6"
  obsession-black: "#141412"
  obsession-type: "#eeeadd"
typography:
  body:
    fontFamily: "var(--font-instrument), sans-serif"
    fontSize: "16px"
    lineHeight: 1.5
  gallery-display:
    fontFamily: "var(--font-archivo), sans-serif"
    fontSize: "clamp(55px, 7.2vw, 124px)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.075em"
  hard-display:
    fontFamily: "var(--font-archivo), sans-serif"
    fontSize: "13.1cqw"
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: "-0.082em"
  portal-display:
    fontFamily: "var(--font-unbounded), sans-serif"
    fontSize: "7.3cqw"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.075em"
  press-display:
    fontFamily: "var(--font-archivo), sans-serif"
    fontSize: "10.2cqw"
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: "-0.08em"
  monolith-display:
    fontFamily: "var(--font-unbounded), sans-serif"
    fontSize: "9.6cqw"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.09em"
  obsession-display:
    fontFamily: "var(--font-bodoni), serif"
    fontSize: "10.5cqw"
    fontWeight: 500
    lineHeight: 0.87
    letterSpacing: "-0.055em"
rounded:
  gallery-open: "50%"
spacing:
  gallery-column-gap: "28px"
  gallery-row-gap: "58px"
  mobile-gutter: "20px"
components:
  contact-link:
    textColor: "currentColor"
    height: "52px"
  gallery-open:
    textColor: "{colors.lab-ink}"
    rounded: "{rounded.gallery-open}"
    width: "46px"
    height: "46px"
  gallery-open-hover:
    backgroundColor: "{colors.lab-ink}"
    textColor: "{colors.lab-paper}"
  review-navigation:
    backgroundColor: "{colors.lab-paper}"
    textColor: "{colors.lab-ink}"
    height: "52px"
---

# Design System: 35MM — Five hero directions

## Overview

**Creative North Star: "Five independent worlds; selection pending"**

This is a scoped scan of the built `/retninger` chooser and `/retninger/[direction]` prototypes on 12 September 2026. No direction is selected, final, or approved as the global 35MM identity. The five worlds are deliberately separate proposals. Global `DESIGN.md` and `.impeccable/design.json` are preserved; this record and `.impeccable/hero-directions.design.json` describe only the choice round.

The user requested five entirely different, engaging hero experiences, an automatic silent showreel and indirect Norwegian selling copy. Prior Street Cut is rejected as a proposal and is not visual authority for these alternatives. Older visual guides do not constrain this round. The original `public/brand/35mm.svg` geometry remains intact.

**Key Characteristics:**

- Five distinct compositions, type treatments and motion rhythms.
- Authored moving-image frames with short Norwegian invitations.
- A separate review shell and a working contact route.
- Truthful licensed reference media and composed static fallbacks.

Ground truth: `src/app/retninger/{layout.tsx,directions.css,page.tsx,[direction]/page.tsx}`, `src/components/directions/{direction-scene.tsx,reel.tsx}`, and `src/lib/hero-directions.ts`. This scan uses the written Impeccable documenter workflow. The executable is blocked by Windows Application Control and was neither run nor bypassed. No browser inspection was performed for this documentation pass.

## Colors

Each world owns its palette; the chooser's quiet paper and ink frame them without selecting a winner. The frontmatter records literal source colors, not a new palette specification for the main site.

### Primary

- **Hard Cut:** a magenta backing field, brighter printed ribbon and pink full stop interrupt film; ribbon ink is dark plum.
- **Portal:** silver/lavender surrounds a refracted image, with violet-black typography and a muted orbital line.
- **Street Press:** cobalt is the wall; warm cream is the paper and headline, with a pink sticker and deep violet lettering.
- **Monolith:** warm charcoal stages the screens; pale grey-green type and a radial floor create spatial mass.
- **Obsession:** near-black and warm pale type support monochrome footage and deep negative space.

### Neutral

The chooser and fixed review navigation share paper, ink, a thin divider and a slightly darker selected-link surface. Shared hero text starts light and is overridden by each world. Opacity gradients, glass highlights and image shading stay in CSS; they are not invented global palette roles.

## Typography

Archivo Black, Bodoni Moda italic and Unbounded are locally loaded only by the directions layout. The local files and OFL licenses live in `src/app/fonts`; their origins are the official Google Fonts repositories. Instrument Sans remains the inherited body face. The frontmatter reports the actual declared CSS weights, including the `(400)` declaration used for the static Archivo Black face.

| Direction | Built treatment |
| --- | --- |
| Hard Cut | Uppercase Archivo Black; two tightly packed lines, second aligned right on desktop; clipped entrance and accent full stop. |
| Portal | Geometric Unbounded opening followed by Bodoni italic at `(1.2em)`, weight `(500)`, line height `(.93)`. |
| Street Press | Archivo opening with oversized Bodoni italic at `(1.85em)`, weight `(600)`, line height `(.82)`. Printed fragments add compact Unbounded. |
| Monolith | Unbounded changes from `(600)` to `(300)` on the second line; slight indentation reinforces scale. |
| Obsession | Bodoni italic throughout; the second line grows to `(1.39em)` and aligns right, creating a monumental title sequence. |

Full hero headings are semantic `h1`; compact chooser scenes use `h3` beneath their `h2` direction names. Container-relative units scale type with the authored frame. Ordinary hero supporting text is mostly `(17px)`; Obsession uses `(15px)` on desktop.

## Layout

The full scene uses an isolated, clipped container with height `calc(100svh - 52px)` and minimum height `(620px)`. The fixed `(52px)` review navigation occupies its own space below the hero. A `(100px)` absolute header uses `(3.4%)` side padding, a linked original mark, a short line of copy and work/studio/contact links. At `(1700px)` and above, header, supporting type and actions increase in size.

| Direction | Frame and motion grammar | Changes at max-width 700px |
| --- | --- | --- |
| Hard Cut | Full bleed film; huge opposing title lines; diagonal ribbon; three-column footer and large mark. Film crop and ribbon jump in steps on a `(16.3s)` cycle; title enters over `(.85s)` with `(.13s)` stagger; side rule changes every `(4.1s)`. | Title becomes `(18.4cqw)` at `(30%)` height with left-aligned second line; film extends beyond the sides; ribbon sits at `(49%)`; footer becomes two columns with a separate large logo row. |
| Portal | Lens occupies `(57%)` width and `(80%)` height on the right, with an orbit and a faint oversized mark. Organic border radius breathes over `(15s)`; video refraction responds gently to pointer movement. | Lens becomes `(99%)` wide and `(45%)` tall at `(30%)` height; headline sits above at `(17%)`, `(12.5cqw)`; footer stacks and contact spans the width. |
| Street Press | Three overlapping cream print frames, one live central print, two stills, a clipped sticker and a pasted label. Main and left prints drift and counter-rotate over `(9s)`. | Headline rises to `(15%)`, `(17cqw)`; prints gather in the middle/lower frame, right print crosses the edge; sticker grows; footer wraps and its extra logo is hidden. |
| Monolith | Three independent live planes on a perspective stage `(1100px)`, with a radial floor. Stage unfolds over `(1.5s)`; side planes and raised central plane rotate over `(13s)`. | Stage spans `(90%)` width at `(31%)` height with perspective `(750px)`; headline is `(16cqw)` above it; CTA is full-width beneath supporting copy. |
| Obsession | Tall, subtly tapered frame occupies `(40%)` width, enlarged monochrome footage, thin horizontal rule and a wide italic title. Frame opens over `(2s)`; image slowly scales from `(1.38)` to `(1.6)` over `(24s)`. | Image expands to `(70%)` width and `(86%)` height; headline becomes `(19cqw)` at `(34%)`; footer puts copy and mark above a full-width CTA. |

At `(1100px)` and below, the header's supporting line and review note disappear. At `(700px)` and below, scenes have a `(640px)` minimum height, header height `(79px)`, mark width `(82px)`, and only the contact link remains in hero navigation. The review bar displays the five numbers while accessible labels retain names.

The chooser uses two columns with the fifth option centered at `(74%)` width. At mobile it becomes a single column and every option occupies full width. Compact scenes preserve a desktop-like aspect ratio `(1.52)` and use static posters with animations disabled; they have no nested interactive CTAs or media downloads.

## Elevation & Depth

Depth varies by world. Hard Cut uses crop interruptions and layered type. Portal uses an outer lens shadow, inner specular shadows and a glass gradient. Street Press uses hard offset print shadows and overlap. Monolith uses perspective, real CSS plane rotations, screen shadows and floor lighting. Obsession uses cropping and tonal veils rather than a lifted card surface. Exact shadow and motion declarations are retained in the scoped sidecar.

Obsession's final contrast correction adds a local dark veil through the title's image region, strongest from `(28–70%)` of frame height. The latest reviewer marked this sole fix resolved and the fix list clear, with disposition `ship`. That disposition clears the reviewed prototype issue; it does not select Obsession or approve a global identity. See `HERO-DIRECTIONS-REVIEW.md` and `HERO-DIRECTIONS-VERIFICATION.md` for evidence and limits.

## Shapes

Shared links are underlined text with directional arrows. The chooser's round open links and Portal's organic lens are specific exceptions to otherwise square print and screen edges. Street Press has a polygon-cut sticker. Obsession's image has tapered sides. These are individual authored silhouettes, not one common radius system.

## Components

### Contact and navigation

Every hero has one authored footer CTA: **Skap noe med oss**, **Ta spranget**, **Sett noe i gang**, **La oss løfte blikket**, or **Begynn med en følelse**. Each goes to `/contact`, as does the shared header's **La oss snakke**. Desktop navigation also routes **Arbeider** to `/work`, **Om oss** to `/studio`, and the mark to `/`. The existing brief flow prepares, copies and downloads a brief locally; a configured recipient enables an email draft. It does not claim backend delivery or that a brief was sent.

Contact links have a bottom border, minimum height `(52px)` on desktop and `(48px)` on mobile, and a diagonal arrow that shifts `(4px, -4px)` on hover. All direction links have a current-color focus outline `(2px)` with `(5px)` offset. Review navigation uses `aria-current="page"`; the current route is distinct from a user selection. **Alle fem** returns to `/retninger`. Both chooser and individual route metadata use `noindex, nofollow`.

### Automatic reel and fallbacks

The authored silent `(16.3s)` H.264 edit uses the four licensed Pexels studies: streetwear by PNW Production, basketball by Tima Miroshnichenko, night exterior by Huu Huynh, and boxing by KoolShooters. These are reference material, not 35MM commissions. Source URLs and licenses are in `TEMP-MEDIA-SOURCES.md` and `../assets/media-provenance.json`; exact cuts are in `../assets/concept-reel-edl.json`. `scripts/encode-concept-reel.py` outputs landscape `(1280×720, 2.74 MB)` and portrait `(540×960, 1.78 MB)` reels, with no audio track.

Every reel starts as an eager poster. Native muted, looping, inline playback starts programmatically only after intersection `(threshold .02)` and only when motion/data preferences permit. Source attachment chooses portrait at max-width `(700px)`; it does not dynamically replace an already attached source on resize. Offscreen or hidden-document playback pauses. Failure restores the poster. Video and decorative canvas are non-interactive and hidden from the accessibility tree. There are no play/pause controls, scene selectors, film-study buttons or media modals in these heroes.

Hard Cut and Street Press run at normal speed; Street Press starts at `(5.1s)`. Portal starts at `(2.5s)` and plays at `(.85×)`. Monolith uses three reels with start offsets `(3.7s, 0s, 6.8s)`. Obsession begins at `(3.7s)` and runs at `(.65×)`.

Portal overlays a WebGL video texture with radial distortion, slight chromatic separation and smoothed pointer input. Rendering is throttled to roughly `(30fps)` and capped at pixel ratio `(1.5)`. Native video remains underneath; unsupported WebGL or context loss leaves native playback available. Cleanup releases texture, buffer, program and shaders.

Reduced motion, save-data and slow-2G/2G suppress automatic media loading and scene animation through the shared preference provider. Authored poster compositions remain. Browser autoplay restrictions also retain the poster. No new controls are introduced by those fallback states.

## Do's and Don'ts

### Do:

- **Do** preserve the five worlds as alternatives until the user chooses.
- **Do** keep each direction's type, frame, color and motion relationship intact when documenting it.
- **Do** retain working contact routing, visible keyboard focus, original logo paths and composed poster fallbacks.
- **Do** label the reel as licensed reference material and keep its source and edit records.

### Don't:

- **Don't** treat Street Cut or old design guides as authority for this choice round.
- **Don't** promote a route's active review link or the reviewer's ship disposition into a selected identity.
- **Don't** add play/pause or film-study controls to these hero proposals.
- **Don't** invent clients, production credits, awards, successful submissions or approval claims.
- **Don't** generalize this prototype record into global site rules before a direction is selected.
