# 35mm × Somesuch — observations and implementation contract

19 September 2026. Research record from the initial request. **Superseded visual proposals:** the user subsequently clarified that Somesuch is for structure only; Dybde/Bildefelt with Splitt is the visual base. See DYBDE-SPLITT-REVISION.md. The observations below remain factual research; proposed colors/type/menu in the original matrix are no longer implementation instructions. Research used the live Somesuch site in the integrated Chromium browser only. No reference code, fonts, films, images or brand assets are imported into 35mm.

## Observed reference

Visited the homepage, opened its menu, followed Directors → Kim Gehrig → Foot Locker / It Always Will Be Foot Locker and John Lewis / Tableau, played both films, paused Foot Locker, and returned with browser Back. Followed the navigation to Archive and About, then Contact through the footer. Inspected these surfaces at 1440×900 and responsive 390×844. Mobile director index, About and the same film route were also opened. Screenshots are in `somesuch-evidence/`.

Desktop homepage: 20px side margins at 1440, compact logo and two-line menu glyph at opposite corners. The expanded-heavy title sits immediately above the film, with short expanded text beneath the title where relevant. The first carousel leaves the next frame visible. The next project can use a centered, narrower area. This is a sequence of works with titles, not a conventional landing-page hero followed by marketing cards.

Computed rendered type on Archive: Lateral Expanded Heavy, 64px h1 and 24px category navigation; regular metadata is much smaller. The same heavy family appears in directors, About and contact names. The director roster is three close-set columns on desktop and one column on mobile. Archive rows have unequal image widths sharing a common height, ~20px gaps and small captions directly underneath. Mobile has one column and a compact stacked category index. About uses a large continuous heavy paragraph. Contact uses straightforward name/role columns with little surrounding apparatus.

The menu opens as a top sheet, not a whole-screen cinematic interlude. It has very large tightly stacked links, an underlined current item, secondary links below, and a tinted view of the page underneath. Mobile also uses a top sheet with stacked text. A short reveal and pale route fade were visibly observed; their exact durations were not measured. Most text, metadata, and grid layouts stay still. Project playback is an almost viewport-filling film below a narrow information strip, with a progress bar and play, mute and fullscreen controls. The observed “Exit Fullscreen” label alone is not evidence of native Fullscreen API activation on the reference.

The reference also has colored/image-backed states on the directors/About surfaces, including a tiled film image behind the white content region. Those are observed, but repeating film decoration is not transferred because of the explicit 35mm brief. No physical mobile device was used.

## Reference matrix

| Observed pattern | Page / state | Recreate | 35mm adaptation | Test |
|---|---|---|---|---|
| Broad heavy mixed-case type; tight leading | Home, Directors, About; 1440/390 | Strong width/weight relation between display and small metadata | Licensed local Unbounded 850–900; Instrument Sans information; original logo | Same-width screenshots, æ/ø/å and long titles |
| Narrow consistent edges | Home and Archive | Approximately 20px desktop, compact mobile edge | 16–28px shared gutter | 360–1920px bounds and screenshots |
| Titles immediately above large media | Home and director profile | Work is the content; no card chrome | Pauserommet lead, The team and Overhand in unequal adjacent scales | First work immediately after retained hero |
| Unequal frame widths in rows, small metadata below | Archive 1440; single column 390 | Media-led density and original formats | Registry-generated rows; server filtering and 24-item pages retained | Filter, search, list, return origin; no archive video downloads |
| Fast top navigation sheet | Open menu, 1440/390 | Tight large text, underline current link, short reveal | Original 35mm logo; five real destinations; visible desktop shortcuts | Escape, focus trap/return, scroll lock, mobile taps |
| Huge clear statement; compact supporting text | About | Typographic identity without an inflated manifesto | Film/VFX practice in Syntax; short real collaboration information | Studio direct visit, mobile line breaks |
| Small chrome around film | Two Kim Gehrig project films | Film retains aspect ratio, support gets out of the way | Existing player hardened; real browser/native video fullscreen | Playback, pause, sound, seek, fullscreen, Back |
| Contact data presented directly | Contact 1440/390 | Plain hierarchy and findable contact | Actual film@35mm.no and honest existing email-draft form | Validation and prepared draft; no sending |
| Little motion in the main type/grid | All inspected pages | Static composition with intentional transitions | One 320ms still-to-detail cut on intent; 230ms menu opening | Keyboard, touch equivalent, reduced-motion preference |

## 35mm proposals, not reference observations

Palette: light frame `#e7e9e2`, green-black ink `#17271f`, moss `#bcc9a5`, lilac `#cbc0d7`. Original film colors remain unchanged. The palette is a studio system, not a per-project color lottery. The only monochrome film treatment retained is the approved hero.

The homepage replaces the starting-point radio interaction with three readable entry points. Each describes the help available and links to the existing `?start=` contact state. Nothing needs hover or animation to become understandable. VFX is positioned as part of the practice, following the user's explicit factual brief; no supplied case is assigned invented VFX credits or a fabricated breakdown.

## Hero preservation

Before screenshots: `before-hero-1440.png`, `before-hero-390.png`. The 1440px baseline measures geometry, fonts, line height and text color in `hero-baseline-1440.json`. The `Opening` function remains intact. No `.bf-opening` rules, `--font-display`, `--font-instrument`, montage control rules, hero media, or GSAP timing are replaced. All new display styles are scoped inside `.ss-content`; the new nav has independent selectors. Header redesign is explicitly in scope and fixes the old black logo on a dark surface. The former separate “Se video” CTA was already absent and stays absent.

Earlier desktop captures marked `*-desktop` use the default 1019×792 viewport. Only the files explicitly marked 1440/390 and their measured records claim those widths. These are browser viewport tests, not device certification.
