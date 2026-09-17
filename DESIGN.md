---
name: 35MM
description: Dybde across the public 35MM site. Midnight, pale blue, cobalt, architectural frames and purposeful native-format films. Earlier directions remain historical references.
colors:
  utsnitt-screen: "#10181d"
  utsnitt-light: "#e8efea"
  utsnitt-projection: "#264451"
  utsnitt-paper: "#e0e8e1"
  utsnitt-gold: "#d8bb95"
  anslag-ink: "#15151a"
  anslag-paper: "#e8deb5"
  anslag-claret: "#542739"
  dybde-midnight: "#0b1325"
  dybde-light: "#d8e5f1"
  dybde-cobalt: "#294bdf"
  dybde-line: "#52617d"
  dybde-muted: "#b0bfd3"
  dybde-field: "#111e35"
  dybde-field-line: "#61718c"
  ramme-screen: "#0d171c"
  ramme-projection: "#253c47"
  ramme-light: "#edf0e9"
  ramme-muted: "#a9c1c8"
  ramme-focus: "#d6b58c"
  monolith-ink: "#151819"
  monolith-opening: "#191d1f"
  monolith-blue: "#28363e"
  monolith-white: "#ecebe3"
  monolith-muted: "#bbc7cb"
  # Retained light-surface tokens belong to historical prototypes only.
  prototype-silver: "#c7cbc9"
  monolith-detail-ink: "#1c2225"
  chalk: "#deded8"
  marine: "#222321"
  steel: "#b6b6b0"
  burgundy: "#722637"
  white: "#fff"
  line: "#aeaea7"
  brief-paper: "#c9cec4"
  field-hover: "#e9ebe4"
typography:
  site-heading:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "clamp(38px,4.7vw,78px)"
    fontWeight: 350
    lineHeight: 1.14
    letterSpacing: "-0.04em"
  site-body:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  site-link:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "16px"
    lineHeight: 1.4
  second-cut-sequence:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "21vw"
    fontWeight: 600
    lineHeight: 0.84
    letterSpacing: "-0.025em"
  second-cut-introduction:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "clamp(23px,3.2vw,55px)"
    fontWeight: 300
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "10.8vw"
    fontWeight: 650
    lineHeight: 1.06
    letterSpacing: "-0.04em"
  display-light:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "10.8vw"
    fontWeight: 250
    lineHeight: 1.06
    letterSpacing: "-0.04em"
  monolith-headline:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "clamp(42px,5.2vw,92px)"
    fontWeight: 300
    lineHeight: 1.12
    letterSpacing: "-0.04em"
  film-caption:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Barlow Condensed, Impact, sans-serif"
    fontSize: "clamp(52px,7.5vw,120px)"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Barlow Condensed, Impact, sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  navigation:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  field:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "16px"
    lineHeight: 1.4
  action:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "27px"
    fontWeight: 600
    lineHeight: 1
  text-link:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "13px"
    fontWeight: 500
rounded:
  site-action: "6px"
  site-field: "3px"
  square: "0"
  comparison-handle: "50%"
spacing:
  site-gutter: "clamp(24px,5vw,100px)"
  site-gutter-mobile: "24px"
  monolith-gutter: "clamp(22px,3.4vw,72px)"
  gutter: "clamp(22px,3.4vw,68px)"
  gutter-mobile: "22px"
components:
  site-primary:
    backgroundColor: "{colors.dybde-light}"
    textColor: "{colors.dybde-midnight}"
    typography: "{typography.site-link}"
    rounded: "{rounded.site-action}"
    padding: "16px 24px"
  site-field:
    backgroundColor: "{colors.dybde-field}"
    textColor: "{colors.dybde-light}"
    typography: "{typography.field}"
    rounded: "{rounded.site-field}"
    padding: "15px"
  monolith-play:
    backgroundColor: "transparent"
    textColor: "inherit"
    rounded: "{rounded.square}"
    padding: "9px 0"
  monolith-caption:
    backgroundColor: "transparent"
    textColor: "inherit"
    typography: "{typography.film-caption}"
    padding: "19px 0 0"
  button-primary:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.chalk}"
    typography: "{typography.action}"
    rounded: "{rounded.square}"
    padding: "15px 20px"
  button-primary-hover:
    backgroundColor: "{colors.marine}"
    textColor: "{colors.chalk}"
  button-header:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.white}"
    typography: "{typography.navigation}"
    rounded: "{rounded.square}"
    padding: "10px 18px"
  button-play:
    backgroundColor: "transparent"
    textColor: "inherit"
    rounded: "{rounded.square}"
    padding: "10px 16px"
  text-link:
    backgroundColor: "transparent"
    textColor: "inherit"
    typography: "{typography.text-link}"
  field:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.marine}"
    typography: "{typography.field}"
    rounded: "{rounded.square}"
    padding: "12px 11px"
  field-focus:
    backgroundColor: "{colors.field-hover}"
    textColor: "{colors.marine}"
  composition-stage:
    backgroundColor: "transparent"
    textColor: "inherit"
    padding: "11px 17px"
  composition-stage-selected:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.marine}"
    padding: "11px 17px"
  capability-tab:
    backgroundColor: "transparent"
    textColor: "{colors.marine}"
    padding: "18px 17px"
  capability-tab-selected:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.chalk}"
    padding: "18px 17px"
---

# Design System: 35MM

## Current selected direction — Dybde across the site, September 17

The user chose Dybde and authorized extending it across the site. Its midnight / pale blue / cobalt world now governs home, archive, all fifteen project pages, services and three service pages, studio, contact and the shared shell. The fixed hero film is **Ilden puster liv**, the only filmed plane; surrounding empty frames supply the architecture. No film selector, extra hero navigation, vertical nav strip or floating motion icon. The motion preference remains a quiet labelled checkbox in the menu. Utsnitt and earlier experiments remain historical references.

The supplied logo stays within mobile side margins and leaves via opacity with a 16px lift, never an expanding scale. A single film action combines the actual film name, duration and circular play control. Contact is the filled header action, menu the quieter outlined control. Mobile controls are at least 44px; image hit areas stay stationary. Small metadata remains distinct from 16px prose. Preserve self-hosted Instrument Sans, Unbounded and Barlow; use proper weights, balanced display lines, more comfortable leading and no synthesized font styles.

The active site uses Unbounded at weight 350 for page/section headings, Instrument Sans for prose and controls, and Barlow Condensed for film titles. Body copy is 17px/1.6, becoming 16px on mobile; prose is generally limited to 50ch. Section gutters are `clamp(24px,5vw,100px)`, with 24px on mobile. The 1000px and 700px breakpoints progressively stack content; the archive goes from three to two to one column. Large headings wrap, including manual word breaks where needed. Fields have 3px corners, filled actions 6px, and films retain square native-format frames. Fine rules and perspective establish structure rather than raised cards.

Home contains only Ilden, The team and Helt texyy. Service layouts share scope/process/next-step components but vary film composition: a broad screening for film, an asymmetric product example for campaign, and portrait/landscape contrast for social. The archive alone uses a discovery grid with contained, static posters. Project pages have one main film and related-title links. Services index and studio use type and empty frames; contact is a quiet working surface. No footage in those three pages or the footer. Exact allocation belongs to `docs/SITE-CONTENT-MAP.md`.

The menu leads directly to Work, Services, Studio and Contact. Inner headers are opaque midnight; the root header is transparent on arrival and becomes solid midnight with a fine boundary when compact. The resolved hero caption fits beside the film, moving above it on taller desktops. The static fallback is centered at native 16:9 with a transparent surround. Image reveals keep play controls stationary; one visible ambient preview owns attention. Menu/full playback suspend previews, full playback starts muted, and reduced motion preserves text and film access without the opening sequence. Contact retains its local, explicitly unsent email-draft result.

Current source authority is `src/components/directors-cut/site-content.tsx`, `site.css`, the focused opening and shared shell/player. `docs/SITE-DIRECTION.md` is the current design contract; `docs/SITE-DELIVERY.md` records verification and the final scoped **ship** review after three homepage corrections. Historical canonical sections and token specimens below remain reference records, not instructions to restore chalk/burgundy inner routes or multiple hero films. Current frontmatter uses the `dybde-*` and `site-*` additions; earlier tokens remain scoped to their historical implementations.

## Focused cut — September 17, historical stage

The user's preferred directions are **Utsnitt and Dybde**. `focused-cuts.tsx` and `focused-cuts.css` now own these full journeys; Anslag remains in `second-cut.tsx`. See `docs/FOCUSED-CUT-DIRECTION.md` for the current contract and `docs/FOCUSED-CUT-DELIVERY.md` for implementation and verification. This section supersedes the historical records below.

The opening score reserves 16% for arrival, develops the composition to 68%, and holds the resolved image for the remainder. Only the opening has a sticky viewing stage; later work occupies normal document flow with one short, visibility-triggered image reveal. No scroll snapping, forced playback interval or locked wheel handling. Buttons and captions are independent of masks. The camera's final viewing distance accounts for both horizontal and vertical field of view, including portrait selections.

Utsnitt carries the aperture into large screenings, asymmetric campaign and detail pairings, a portrait/landscape social spread, independent music/film voices, a gold production passage and a framed invitation. Dybde carries perspective into unequal film scales, earlier short-form work, a blue campaign space, pale culture/music screening, cobalt production passage and receding-frame contact. These are intentionally different sequences and compositions. All nine curated works retain source ratios; all fifteen also appear as visible titles in a complete film programme, not an extra grid of cards.

One ambient preview owns attention at a time. The player removes compositional masks after its short frame-to-view transition, starts muted and suspends background motion. Persistent menu, contact and pause controls reserve room around hero actions. At 700px the layouts recompose; low-height laptop rules separately place the mark, copy, image and controls. `100svh`, `100dvh` and safe-area insets are used for their different purposes. Reduced-motion/data preferences retain static entry compositions and all content, with no Three.js renderer required.

## Second cut — September 17, historical stage

The user preferred the first round's **1 / Ramme, 4 / Fortekst and 5 / Projeksjon** and asked for several substantially bolder builds. Three implemented journeys now occupy `/utforsk/utsnitt`, `/utforsk/anslag` and `/utforsk/dybde`. The local root mounts **Utsnitt** as the recommendation for review, not a final user choice. `/utforsk` lists these first and retains all six earlier concepts. Monolith and its header/hero experiments remain available. Nothing in this round has been deployed or published. See `docs/SECOND-CUT-DIRECTION.md` for the new contracts.

- **Utsnitt:** footage fills a CSS mask made from the supplied SVG logo. GSAP expands the aperture into an image, moves monumental type through it and opens the Ilden passage. An asymmetric campaign/portrait/product sequence leads into the commission selector, studio, work index and invitation. Its graphite, cool paper, projection blue and pale gold are the `utsnitt-*` tokens.
- **Anslag:** oversized Barlow Condensed bands separate in opposing directions to admit footage. A desktop scroll-driven film rail leads to a pale-yellow idea passage, commission selector and closing invitation. Ink, pale yellow and claret are the `anslag-*` tokens; the rail becomes native horizontal scrolling on mobile.
- **Dybde:** Three.js builds five film planes from each source's native ratio. Document scroll moves a perspective camera; HTML controls choose among Ilden, The team and Helt texyy and open full playback. A frontal screening, cobalt commission wall and unequal film pairings continue the page. Its midnight, pale blue and cobalt are the `dybde-*` tokens.

Barlow Condensed carries the large sequence words and invitations; Unbounded carries Utsnitt's introduction and selected production statements; Instrument Sans carries body copy and controls. The supplied mark remains an image/mask, never reconstructed type. Opening montages use cover inside their authored masks; ordinary work frames and full-film playback preserve native proportions. Square frames, fine rules, large scale changes and broad light/dark fields replace a uniform card grid. The new palettes are deliberate comparison worlds; older palette rejections below describe the Monolith stage.

The second-cut components use native scrolling with GSAP ScrollTrigger for DOM choreography, Web Animations for the menu, clicked-frame player reveal and commission changes, and Three.js for the spatial canvas. At the 760px breakpoint, layout and typography recompose and Anslag's rail becomes directly scrollable. The common selector has three keyboard-operable tabs: film, launch and ongoing content; each changes the work example, copy and preselected contact link. The menu is a native dialog with an asymmetric type layout and film preview; the shared player retains deliberate playback, controls and history.

Motion/data preferences produce static CSS layouts and suppress scroll choreography and ambient playback. Manual pause is separate from dialog suspension: it exposes Anslag's native rail, while opening the menu or player does not reflow the rail. `:focus-within` reveals the opening/end captions otherwise clipped by the animation. Dybde keeps HTML navigation and a selected-film fallback outside the canvas; failure or context loss exposes the fallback, and cleanup disposes renderer, textures, geometry and video sources. These are source-level behavior records, not browser, accessibility or performance signoff. The existing sidecar and the historical sections below do not override this latest state.

## First-cut creative reset — September 17, historical stage

The first-cut local recommendation was **Ramme**, not a user-selected winner. Its complete specification is in `docs/DIRECTORS-CUT-DIRECTION.md`. Its six implemented journeys remain at `/utforsk`; keep the earlier Monolith and its header/hero combinations as historical references. This section and the Monolith sections below record prior iterations rather than the current root composition.

The moving frame connects the introduction, offer, work, menu, full playback and contact. Desktop uses GSAP ScrollTrigger to move from an oversized original SVG and panoramic footage to a smaller film frame beside the production statement. Mobile uses a separate portrait sequence and an offset mark. Reduced motion has a composed static presentation with stable document geometry. Unbounded and Instrument Sans carry Ramme, while the alternatives deliberately explore other licensed local type families, light surfaces and spatial arrangements.

Ramme uses the `ramme-*` palette above through the homepage, original project routes, archive, studio, capabilities and contact. Full films retain their native proportions and original color. Actual portrait footage stays portrait; broad footage is never automatically cut into portrait. The custom native-dialog player and menu share the frame language and explicit states. Three silent montages are editorial assets, not fabricated client campaigns.

## Header exploration — September 15, historical stage

September 16 follow-up: the user asked to see the three hero variants again in addition. They are restored as optional, independent `hero=cinemascope|titles|cut` selections in the “Header + hero” review panel. The original Editorial hero stays the default and can be restored with the “Opprinnelig / Editorial” choice. Cinemascope uses Barlow Condensed and ILDEN PUSTER LIV, Title sequence uses Instrument Serif and THE TEAM, and Final cut uses Archivo Black with staggered native-format film frames. Selecting a header preserves the hero choice and vice versa. This follow-up supersedes statements below that the experimental hero choices were removed.

The user clarified that “header” means the topbar containing the logo and navigation. The original Editorial hero text, composition and Unbounded typography are restored. The three topbar proposals are Filmstripe (local Barlow Condensed), Fortekst (local Instrument Serif), and Søker (local Archivo Black). The supplied SVG logo, dark blue-grey palette, content order and functional routes remain the surrounding system. Filmstripe is the initial comparison view, pending a user choice. A small fixed chooser at the bottom compares the headers using the retained `?header=cinemascope|titles|cut` URLs. The hero has no proposal selector.

The topbar keeps its original 84px desktop and 70px mobile heights, with a native dialog for the mobile menu. The original opening behavior and the one-time supporting image/focus moments below it remain. Content is visible before JavaScript. Pause/reduced preferences cancel the added supporting animations to complete content. Project display names are uppercase at the catalog boundary, including retained study translations. The corrected topbars passed typecheck, lint and production build, with desktop/mobile browser inspection. Details: `docs/CINEMATIC-HEADERS.md`.

## Overview

The canonical sections from this Overview through Do's and Don'ts preserve the historical Monolith system. Apply them only to that retained experience; the current Dybde site record above governs all public routes.

**Creative North Star: "Monolith"**

35MM uses the user-selected Editorial composition within the Monolith world. Monumental Unbounded lettering and the original mark accompany one dominant campaign image on mobile and three layered native-format screens on desktop. The original cool hero light is preserved. Selected work, short positioning and ways of collaborating share the sales task.

The homepage moves between image-led passages and quiet explanation. Purple and pastel replacements were explicitly rejected; retain the original cool atmosphere. Heavy and light lettering, unequal complete frames and a gently expanding widescreen feature give the sequence its rhythm. Dark blue-grey gradients continue from one section's endpoint to the next, including through the collaboration section. Instrument Sans keeps navigation and playback controls practical. The established Barlow Condensed, chalk and burgundy system remains active on commercial, archive and project routes.

**Key Characteristics:**

- Original 35MM SVG paths, local Unbounded heavy/light type and Instrument Sans on Monolith.
- The retained cool hero gradient and continuous dark blue-grey sections; no light collaboration panel.
- Selected supplied work presented through varied scales and native aspect ratios, with fifteen entries in the archive.
- Native scroll, bounded sticky scenes and complete poster-based alternatives.
- Barlow Condensed, chalk and burgundy retained for the inner route system.
- Clear film playback, project links, contact access and truthful attribution.

Home and `/retninger/monolith` default to Editorial (`spread`). `docs/EDITORIAL-MOBILE-DIRECTION.md` and `docs/MONOLITH-DIRECTION.md` own the current composition and sequence. Earlier street, Monument and Wordmark proposals remain historical comparisons. Read the mounted components and final cascade: `editorial.css` follows the shared `monolith.css`; globals import `surface.css`, work/project routes use `archive.css`, and commercial routes/components use `commercial.css`. `docs/COMMERCIAL-REVIEW-2026-09-15.md` records the earlier commercial research and checks, not an independent signoff of the latest Editorial revision.

## Colors

### Primary

**Blue-grey** gives Editorial its cool character. The opening preserves `linear-gradient(145deg,#191d1f 20%,#202a30 76%,#1b2023)` exactly, with its existing reflected light. Subsequent sections join through dark blue-grey endpoints: work, positioning, collaboration, feature, studio and close form one continuous tonal sequence. **Burgundy** remains the inner routes' action and selection accent, including enquiry actions, compositing fields and capability tabs.

### Neutral

**Monolith ink** is the base ground. **Opening ink** gives the room a slightly lighter atmosphere. **Monolith white** carries type and controls; **muted silver** carries secondary captions. The **silver ground** and **detail ink** tokens are retained only for historical prototype surfaces. They do not authorize a light section in selected Editorial.

On inner routes, **paper** (`chalk`) is the reading ground and field fill; **asphalt** (`marine`) is text, dark screening space and the prepared-brief panel. **Steel**, **brief paper**, **field hover**, **line** and **white** retain their established secondary-surface, form, rule and image-overlay roles. The legacy `--olive` alias resolves to burgundy.

**The Footage Supplies Colour Rule.** Use continuous dark ink and blue-grey structure for selected Editorial, and chalk and burgundy for the retained inner routes. Let actual footage provide warmth and local colour. The rejected purple/pastel proposal does not define this system.

Frontmatter owns the documented token values. The version 2 sidecar now identifies Dybde as the current public system; retained Monolith metadata and component specimens are explicitly historical. Their synthesized tonal ramps are panel previews, not an implemented colour scale.

## Typography

**Monolith display:** Unbounded, loaded locally from `direction-unbounded.woff2` through `next/font/local`, with the variable range 200–900 and `display: swap`. The opening pairs weight 650 with 250. Selected Editorial headings, the feature title, collaboration choices and large closing link use `-0.04em` tracking. Sentence case and wide letterforms preserve the selected direction. The WOFF2 replacement retains the original face and metrics.

**Inner-route display:** Barlow Condensed 600, loaded from `barlow-condensed-latin-600-normal.woff2` and exposed as `--font-display`. Condensed uppercase titles remain the commercial, archive and project language. Their local scales are independent of Monolith.

**Body and controls:** Instrument Sans 400 and 500 from the two local WOFF files. Monolith captions use Instrument Sans; the separate large feature title uses Unbounded. The active topbar exploration additionally uses local Barlow Condensed, Instrument Serif and Archivo Black for its three navigation treatments. Those alternatives do not change the original Unbounded hero typography.

### Hierarchy

- **Display / display-light:** the opening's heavy/light phrase occupies two lines, left-aligned beside the desktop imagery and staggered on mobile. Frontmatter records the Norwegian desktop scale; English uses 8.7vw, while mobile uses 19vw Norwegian and 15.5vw English.
- **Monolith headline:** the work-introduction base. Positioning, collaboration, feature and closing titles have their own local scales.
- **Film caption:** linked titles, with brief category context and separate playback actions. Titles narrow and wrap on mobile.
- **Headline / title:** shared inner-route defaults, with local overrides for archive, projects and commercial scenes.
- **Body / navigation / field:** short readable explanations and practical controls. Shared body copy has a 70ch ceiling; actual blocks are usually narrower. Form fields stay 16px on mobile.

**The Signature Is Artwork Rule.** Preserve the supplied logo paths. Display typography supports the mark; it does not replace it.

## Layout

Monolith uses normal document scrolling and varied editorial frames. Its fluid gutter reaches 72px; mobile uses 22px. The topbar remains 84px high on desktop and 70px on mobile across all three review proposals. Desktop provides the primary destinations; mobile opens a native navigation dialog. The supplied logo and company endorsement remain part of the header. Full destinations and language controls remain in the footer. The shared inner-route header is suppressed on home and direction routes.

The two desktop sticky scenes are the Editorial opening and Ilden feature, with sections spanning 108 and 124 small viewport heights. The underlying frames are visible before scroll effects. At widths up to 700px both scenes use ordinary document flow. The mobile opening is an intrinsic-height grid containing the title, complete 5:4 campaign image, short proposition and work link; the two side images are hidden. Ilden keeps its complete 16:9 image. The opening section also uses automatic height at intermediate desktop widths from 701px to 1000px.

Selected work precedes the positioning section. A 12-column grid pairs a large 5:4 campaign with a smaller 9:16 food edit, then gives Solstreif a wide 16:9 frame within the same section. Mobile recomposes the pair into six columns and lets Solstreif span the viewport. It has the same concise caption and playback treatment as other work, without a separate highlight heading. The dark collaboration section pairs an accordion with one selected proof preview, placing the choices before the imagery on mobile. A studio note and the Japan montage follow Ilden; the archive carries the remaining work. Editorial is selected through `?concept=spread`; Monument (`billboard`) and Wordmark remain historical review comparisons. The Ilden alternatives remain available through `?showcase=sequence`, `?showcase=editorial` and `?showcase=diptych`; sequence is the default.

Selected Editorial adds its desktop composition from 701px and an intermediate adjustment through 1000px; the shared system also has thresholds at 1050px and 1800px and a compact-phone adjustment at 380px. Short Editorial desktop compositions adapt at 760px viewport height. Reduced-motion preferences remove the pinned travel; data-saving preferences suppress scroll transforms and ambient video. Manual pause removes the scene progress value and returns the scroll transforms to rest.

The inner routes keep their compact archive and commercial layouts. The archive has three columns, two below 1000px, one below 500px and four from 1800px; Index is the denser alternative. Server pagination renders 24 results. Project pages lead with screening imagery, then factual context, optional modules and related films. Commercial scenes and form columns stack at 760px; shared mobile styling uses 700px. The normal inner header is 74px desktop and 68px mobile, with its native details menu.

**The Image Before Explanation Rule.** Give each scene a clear subject and a short useful message. Put detailed scope, credits and process in the routes or disclosures that serve them.

English and Norwegian share the system. Preserve room for translated labels and ordinary keyboard, touch and link navigation.

## Elevation & Depth

Editorial makes desktop depth from layering, restrained perspective and reflected light. Three screens share a 1500px perspective. On mobile there is one flat, complete campaign frame with no perspective or inset lit edge. The campaign shadow is `14px 24px 35px -22px #080d10a6`; retained desktop side planes use the shared Monolith shadow. Gradients support spatial depth and continuous section transitions, rather than a general card-shadow system.

Most inner surfaces stay flat, using fine rules and contrasting fields. The mobile menu alone uses `0 20px 25px rgba(20,28,20,.13)`. The retained historical compositing study places a vector-masked subject above type while the source stays aligned below; it is not mounted on the active capabilities route. Native film playback opens against black.

## Shapes

Screens, media, form fields, tabs and actions have square edges. Clip boundaries, straight rules and diagonal arrows connect the scenes. The historical compositing study's comparison handle is a specific circular drag affordance, not a general pill or rounded-card language.

Preserve the logo's aspect ratio and paths. The compositing study uses a hand-traced vector clipping path over its source photograph; it remains a labelled demonstration. Monolith footage is supplied film material, with selected posters and stills, not generated cutouts or substitute stock.

## Components

### Monolith navigation and film controls

The sticky navigation is the surface for the Filmstripe, Fortekst and Søker typography proposals, with a native mobile menu dialog. It preserves the supplied SVG mark and the original header heights. The Editorial opening anchor leads to selected work with a fine rule and a downward arrow. The footer closes with a large heavy/light invitation, then a contact link, the public email, ordinary routes, language controls, motion toggle and back-to-top link.

Work captions combine a linked title, a short category and explicit playback. Titles use Instrument Sans; the large scene uses the actual project title in Unbounded. Three collaboration choices switch a single native-format proof preview and reveal a relevant enquiry link; an active choice can also collapse. Play controls use a fine lower rule and no filled card treatment. Editorial frames reveal a square project arrow on hover or keyboard focus; that overlay hides on mobile while the frame and caption stay linked. Monolith link/button focus is a 2px current-colour outline offset by 6px.

### Inner-route actions and navigation

Burgundy primary actions hover to asphalt. The brief action uses uppercase condensed type and a 60px desktop minimum height (57px mobile). Compact header enquiry stays visible on phones. Ruled text links use a small diagonal arrow movement. Shared focus uses a 2px current-colour outline offset by 6px, with local commercial refinements. The mobile details menu closes on Escape and returns focus; selecting a destination closes it.

### Archive and project entries

Film entries combine actual posters, condensed titles and factual metadata. Archive frames follow source ratios and use contain, without image crops or elevated card styling. Search, facets, views and pagination preserve URL state. Curation, publication and related-work selection remain independent of catalog size.

Fifteen work entries drawn from eighteen supplied files are published; four travel singles form one editorial montage. The latest source is presented as Solstreif, a descriptive working title, at `/work/solstreif`; its encoded media retains the internal `shadows-of-evil` identifier. Names are working titles and production years are unknown, so missing years do not appear in metadata or facet values. The earlier licensed studies remain unlisted and attributed. Do not manufacture missing clients or credits to fill a layout. See `docs/content-model.md`, `docs/MONOLITH-MEDIA.md` and `docs/EDITORIAL-MOBILE-DIRECTION.md`.

### Capabilities, process and compositing study

Four capability tabs pair supplied imagery with concise copy and a relevant enquiry: Ideas, Production, Post and Content. Burgundy identifies the active tab. The separate production sequence has four text-based stages: the idea, production, final details and what comes next. Both retain roving keyboard focus with Left/Right/Home/End and labelled panels.

The historical licensed compositing study is no longer displayed on the active capabilities route. Supplied product, campaign and portrait work now carries that route.

### Brief and result

A grey-green working panel, asphalt top rule and paper-filled fields distinguish the brief. Name, email and an idea are required; company, service, budget, timing and references are optional. Native constraints and minimum message length validate the input.

Preparing produces selectable text in an asphalt result panel and moves focus there. Copy and download work locally; an email draft is addressed to the user-supplied interim recipient film@35mm.no, overridable by NEXT_PUBLIC_CONTACT_EMAIL. The result says nothing has been sent. Clipboard failure selects text for manual copying; success is reported only after copying succeeds. Editing clears the result. No sending backend or persistent stored brief is configured.

### Motion and playback

Ambient films are muted, looped and poster-first, with no video source in initial HTML. Visible, active players acquire a suitable desktop/mobile source only when allowed, including Solstreif within selected work. The desktop opening side planes use smaller previews; selected Editorial hides those planes on phones and only the campaign preview plays. Offscreen, hidden-tab and paused players stop, and their sources release after twelve seconds. Blocked autoplay leaves a usable poster.

Each visible Monolith scene schedules at most one pending animation-frame update from passive native scroll, resize or visibility events. There is no perpetual loop or smooth-scroll library. Reduced motion, Save-Data, slow-2G and 2G suppress ambient playback and scroll updates. Reduced-motion CSS supplies complete unpinned scenes; the document motion state suppresses CSS animations and transitions. Pause holds the scene's current transform.

Explicit playback loads the full film in a native dialog and suspends ambient motion. Closing or Escape releases the source and restores scroll and trigger focus. Load failure shows an alert and direct-file link. Optional captions render when supplied. Deliberate playback stays available with motion/data preferences, and audio never autoplays on page entry.

These are source-level behavior records. They do not assert measured performance, browser-emulated reduced-motion verification or WCAG certification.

## Do's and Don'ts

### Do:

- Do preserve the original SVG and Monolith's local Unbounded heavy/light pairing with Instrument Sans.
- Do retain Barlow Condensed, chalk and burgundy on the existing inner routes.
- Do make the supplied footage the subject, with varied scale, negative space and short production language.
- Do preserve the exact cool hero gradient and continuous dark blue-grey section transitions.
- Do use native scroll and complete poster states, with motion and data preferences respected.
- Do retain working-title honesty, optional years, study attribution and local-brief truth.
- Do keep film playback, project links, contact and keyboard focus clear on mobile.

### Don't:

- Don't apply historical homepage selectors or the rejected Optical world to the active Monolith experience.
- Don't redraw the mark or typeset a replacement logo.
- Don't flatten the homepage into identical video cards or add a generic service-card template.
- Don't add arbitrary grain, fake camera HUDs, neon, a custom cursor or animated filler.
- Don't reintroduce the rejected purple/pastel palette or a light collaboration panel into selected Editorial.
- Don't promote a new source filename into a giant heading or a separate highlight section.
- Don't invent clients, crew, production years, awards, results or successful enquiry delivery.
- Don't add a loading gate, scroll hijacking or automatic sound.

## September 15 creative production refinement — historical stage

The earlier refinement established complete source framing across 5:4, 391:270, 16:9, 9:16 and 64:27 and brought campaign content forward. Its silver product passage and longer showcase were subsequently replaced by the commercial sequence below. See docs/CREATIVE-PRODUCTION-UPDATE.md for that stage's research and verification; docs/MONOLITH-DIRECTION.md is the current contract.


## September 15 commercial redesign — historical stage

The earlier commercial pass selected Monument for review, introduced customer positioning and the Campaign/Content/Production accordion, and shortened the long showcase. Its light silver collaboration panel and positioning-before-work order are no longer the selected homepage. See docs/COMMERCIAL-REVIEW-2026-09-15.md for that stage's Feelm.no research, alternatives and checks.

## Selected Editorial — historical homepage contract

The user's later choice makes Editorial (`spread`) the root and review default. The original hero gradient continues into dark blue-grey work, positioning, collaboration, culture, studio and contact passages. Mobile starts with one dominant native 5:4 image in normal flow; desktop retains the layered three-image composition. Solstreif joins The team and Helt texyy naturally within selected work, with a complete 16:9 frame and ordinary caption. The archive contains all fifteen entries. See docs/EDITORIAL-MOBILE-DIRECTION.md and docs/MONOLITH-DIRECTION.md.

The user-supplied interim address remains film@35mm.no. It appears in contact and both footers and receives prepared email drafts; no backend delivery is introduced. This document records the current source and the selected direction, not an independent browser signoff.
