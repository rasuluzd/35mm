---
name: 35MM
description: Selected Editorial homepage in the Monolith world, with a retained chalk and burgundy inner-route system.
colors:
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
  square: "0"
  comparison-handle: "50%"
spacing:
  monolith-gutter: "clamp(22px,3.4vw,72px)"
  gutter: "clamp(22px,3.4vw,68px)"
  gutter-mobile: "22px"
components:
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

## Overview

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

Frontmatter owns the documented token values. The existing version 2 sidecar contains earlier metadata and component specimens; it was not regenerated in this documentation-only pass and does not override selected Editorial. Its synthesized tonal ramps are panel previews, not an implemented colour scale.

## Typography

**Monolith display:** Unbounded, loaded locally from `direction-unbounded.woff2` through `next/font/local`, with the variable range 200–900 and `display: swap`. The opening pairs weight 650 with 250. Selected Editorial headings, the feature title, collaboration choices and large closing link use `-0.04em` tracking. Sentence case and wide letterforms preserve the selected direction. The WOFF2 replacement retains the original face and metrics.

**Inner-route display:** Barlow Condensed 600, loaded from `barlow-condensed-latin-600-normal.woff2` and exposed as `--font-display`. Condensed uppercase titles remain the commercial, archive and project language. Their local scales are independent of Monolith.

**Body and controls:** Instrument Sans 400 and 500 from the two local WOFF files. Monolith captions use Instrument Sans; the separate large feature title uses Unbounded. Instrument Serif is not loaded by the layout. Legacy serif/condensed aliases do not authorize a new font pairing.

### Hierarchy

- **Display / display-light:** the opening's heavy/light phrase occupies two lines, left-aligned beside the desktop imagery and staggered on mobile. Frontmatter records the Norwegian desktop scale; English uses 8.7vw, while mobile uses 19vw Norwegian and 15.5vw English.
- **Monolith headline:** the work-introduction base. Positioning, collaboration, feature and closing titles have their own local scales.
- **Film caption:** linked titles, with brief category context and separate playback actions. Titles narrow and wrap on mobile.
- **Headline / title:** shared inner-route defaults, with local overrides for archive, projects and commercial scenes.
- **Body / navigation / field:** short readable explanations and practical controls. Shared body copy has a 70ch ceiling; actual blocks are usually narrower. Form fields stay 16px on mobile.

**The Signature Is Artwork Rule.** Preserve the supplied logo paths. Display typography supports the mark; it does not replace it.

## Layout

Monolith uses normal document scrolling and varied editorial frames. Its fluid gutter reaches 72px; mobile uses 22px. A compact sticky header keeps Work, Studio and Contact available on phones; desktop also shows What we do. The mobile company descriptor remains below the mark. Full destinations and language controls remain in the footer. The shared inner-route header is suppressed on home and direction routes.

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

The sticky navigation uses compact Instrument Sans links with 44px minimum height and an underlined contact action. The Editorial opening anchor leads to selected work with a fine rule and a downward arrow. The footer closes with a large heavy/light invitation, then a contact link, the public email, ordinary routes, language controls, motion toggle and back-to-top link.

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

## Selected Editorial — current homepage contract

The user's later choice makes Editorial (`spread`) the root and review default. The original hero gradient continues into dark blue-grey work, positioning, collaboration, culture, studio and contact passages. Mobile starts with one dominant native 5:4 image in normal flow; desktop retains the layered three-image composition. Solstreif joins The team and Helt texyy naturally within selected work, with a complete 16:9 frame and ordinary caption. The archive contains all fifteen entries. See docs/EDITORIAL-MOBILE-DIRECTION.md and docs/MONOLITH-DIRECTION.md.

The user-supplied interim address remains film@35mm.no. It appears in contact and both footers and receives prepared email drafts; no backend delivery is introduced. This document records the current source and the selected direction, not an independent browser signoff.
