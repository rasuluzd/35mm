---
name: 35MM
description: Retained Kryssfelt hero and Klippet film programme, extended with an editing-grammar system: Film → CGI breakdown, services board, editorial archive, film-like project pages and a shared shell with diagonal page cuts. Petrol/silver, Barlow Condensed and Instrument Sans.
colors:
  carbon: "#101b1e"
  silver: "#dce2df"
  muted: "#aab9b9"
  rule: "#506365"
  warm-accent: "#d4aa75"
  secondary-plane: "#243739"
typography:
  display: "Barlow Condensed 600, uppercase, -.025em"
  body: "Instrument Sans 400–500"
  split-menu: "Existing Unbounded 900 uppercase bands"
  studio-statement: "Inner studio route: Dybde Unbounded 350"
spacing:
  gutter: "clamp(22px,4vw,76px); 22px mobile"
---

# Design System: 35mm

## Current surface — refinement, 22 September 2026

The Kryssfelt hero and Klippet programme are unchanged in character. The system around them is **editing grammar**: diagonal wipes (the seam), hard cuts (monitor, mixer), frame advance (stepped reveals), playheads, letterbox bars and reframing. Motion belongs to the medium it shows: film cuts, CGI renders along the seam, archive frames travel into their screening.

- **Palette:** ink `#101b1e`, petrol `#243739`, paper `#dce2df`, muted `#aab9b9`, rule `#506365`, warm tally `#d4aa75`. Supporting tones: secondary text `#c7d2cf`, rules on petrol `#34494c`/`#405356`, media placeholder `#172226`, screening black `#0b1416`, `#fff` only for hover/live emphasis. Petrol sections alternate with ink to change rhythm.
- **Type:** Barlow Condensed 600 uppercase for display (patched Ø/ø metrics), Instrument Sans for text. Scale varies deliberately: giant page titles and KONTAKT; dense credit roll; 11–12px uppercase labels; outline type for 3D (fills when rendered); vertical type for Social.
- **Film → CGI (`cgi-breakdown`):** one 64:27 frame (4:5 on phones), four stages separated by the seam with a hairline edge; 225svh sticky scrub on desktop, self-playing with stage buttons elsewhere; stage legend with a timeline bar.
- **Services board (`services-board`):** 12-column asymmetric spread; letterbox Film, 3D tile wire → render, 9:16 Social with vertical title, Campaign format family (16:9 / 4:5 / 9:16) drawn from one video; tally dot marks the live tile.
- **Archive (`archive-reel`):** seven-beat rhythm, native ratios, one preview at a time, playhead on the live frame.
- **Project (`project-film`):** native-ratio screening capped at 84svh, context at display size, production type, four frames with timecodes, next-film teaser.
- **Services (`services-pages`):** chapter index, chapters with their own grammar, pipeline with progressive rules; service pages hero → caption → scope → process with real frames → second example.
- **Shell:** shared header (`site-header` view-transition anchor) and close on every page; page cut `cut-in`/`cut-out`; `film-*` morph pairs. Reduced motion and manual pause turn all of it off.

Source authority: the files named above under `src/components/directors-cut/`, `site-shell.css`, `klippet-tail.tsx` (`SiteClose`), `src/lib/film-frames.ts`. Record: [REFINEMENT-2026-09-22.md](docs/REFINEMENT-2026-09-22.md).

## Historical surface — Kryssfelt hero with Klippet, 22 September 2026

The current user selection keeps the Kryssfelt hero as the emotional and visual anchor and replaces the complete continuation with **Klippet**. The supplied master logo, Barlow Condensed, Instrument Sans and frontmatter palette remain authoritative. The hero still joins two real photographic planes at a diagonal seam and autonomously changes one field every eight seconds. It has no layout controls, title, play, pause or next action. Simplified Splitt navigation remains. Only its outward scroll choreography supports the new clean boundary: the mark withdraws inside the hero, and the following work never intrudes into the hero composition.

**The signature is a reversible film-to-film transition with changing scale and composition.** After a short petrol gap, Pauserommet establishes a wide scene and Overhand (`megamo`) introduces a displaced athletic composition. Operation Deichman (`hoang`) replaces Helt texyy with an architectural portrait in its full 391:270 landscape frame. Its researched public title is consistent in the display helper and original-film registry. Short bilingual descriptions, direct playback and an explicit project link ground each composition. Desktop uses native sticky positioning inside `calc(280svh - var(--kf-header))`, below the header. Diagonal wipe windows .23–.43 and .60–.80 overlap the incoming and outgoing films; GSAP scrub .45 makes the transition reversible. There is no wheel interception or snapping. The stage releases into the archive link and services. At 900px or narrower, short viewports, reduced motion or manual pause, all films use normal linear flow. Full-film playback retains the original delivery and proportions.

The silent previews use real source masters without synthetic imagery, retiming or recolouring: street ensemble, sport, then architectural portrait. They are not claimed to be exact match cuts. [KLIPPET-MEDIA.md](docs/KLIPPET-MEDIA.md) records selection, source times, title provenance and encoding. Desktop permits at most two body previews during the overlapping transition and one at a settled hold; the linear layout retains shared attention. Existing player and motion preferences remain active.

Oversized Film gives way to **3D-modellering**, then campaign/social entries and contact. The 3D heading appears before the model on mobile and remains sticky beside it on desktop. The model keeps a fixed three-quarter angle and builds through scroll: empty 0–6%, traced outline 6–33%, volume 32–62%, blue-silver material 61–88%, then a finished hold. A real document-flow spacer of 80svh desktop / 65svh mobile keeps the sticky stage visible through that progression. Three.js extrudes the exact master SVG; the outline, depth and material depict a studio form study, not a Blender-authored asset or a client CGI case. Reduced motion or unavailable rendering retains a static master-mark fallback. The factual Blender service and `/services/3d-modellering` enquiry remain connected through the existing SiteFrame and editable, unsent draft workflow.

Current source authority: `kryssfelt-home`, `klippet-work`, `klippet-tail`, `klippet-model` and `modelling-service` TSX/CSS files, the static service route and service index, plus the public title helper and original-film registry. The old `kryssfelt-body` and first Klippet hard-cut/Texyy presentation are historical. [The implementation contract](docs/KLIPPET-DIRECTION-2026-09-22.md) records the final 105-page production build, scoped ESLint and 3/3 content tests passing after all fixes. Current 1280×720 desktop and 390×844 mobile evidence in `docs/klippet-refinement-evidence` verifies continuous handoffs, native Deichman framing, visible model construction/finished holds and no horizontal overflow. Captures 05 and 08 include the final brighter blue-silver surface. Prior player/service/language checks remain historical evidence, not fresh certification. No deployment or physical-device certification is claimed.

Final independent review returned **ship**, with no material findings. Fresh browser verification of manual Reduce motion confirmed linear work, paused videos, SVG fallback and no model construction spacer.

## Historical surface — selected Kryssfelt before Klippet, 22 September 2026

The user selected Kryssfelt and authorized a cleaner homepage and complete flow below it, preserving the original 35mm identity. Two real photographic planes meet at one diagonal seam with the supplied master logo crossing it. The logo is now white, smaller and more centered, without the additional layout tilt. Ilden, The team and Solstreif provide an autonomous hero programme: both planes play in one attention slot; one field changes every eight seconds, alternating sides through an 850 ms diagonal reveal. Only the changing field temporarily retains its outgoing film, limiting the hero to three video elements during the handover. The hero contains no title, film link, pause, next or layout controls. Native scrolling creates depth without a pinned runway. The existing Splitt menu has a simplified homepage-only treatment and retains Reduce motion; original inner pages retain their design and behavior.

Pauserommet opens the work sequence as a wide frame, followed by Overhand (`megamo`) and portrait Helt texyy. Hoang anchors a unified petrol production composition, then direct contact closes the page. Film, campaign and social links retain their service routes. A single 3D/VFX capability description mentions Blender and leads to `/contact?type=VFX%20%26%20post`; the selected type continues through the existing local, explicitly unsent email draft. Do not infer CGI credits from the displayed films. No generic bridges, duration/category clusters, light service wall or extra studio/starting-point section.

The existing frontmatter colors and type families remain normative; petrol `#101b1e` / `#243739`, pale `#dce2df` and muted `#aab9b9` carry this surface, with white reserved for the clearer master mark. The diagonal belongs principally to the opening. Native full-film ratios, direct playback through the work below and language support remain intact. Attention still chooses one visible region: its hero region permits both planes, while body regions play one preview. Motion/data preferences and menu/player suspension stop automatic playback and film changes; hidden tabs also stop playback and the rotation timer. Current sources are `kryssfelt-home.tsx`/`.css` and `kryssfelt-body.tsx`/`.css` under `src/components/directors-cut/`, scoped under `.kf-site` and mounted by `src/app/page.tsx`. [The direction and verification record](docs/KRYSSFELT-HOMEPAGE-2026-09-22.md) distinguishes initial homepage checks from the autonomous refinement; invalid stitched captures are excluded. The initial homepage passed build, TypeScript, scoped ESLint and three site-content tests; the refinement also passes production build, TypeScript and scoped ESLint. Current mobile/desktop captures and browser checks confirm the simpler composition, both planes playing and switching, no overflow or hero controls, and stable reduced-motion/offscreen/menu suspension. Independent scoped review found no blocking visual or lifecycle defect. No deployment or physical-device certification is claimed.

## Historical exploration — six hero studies, 21 September 2026

`/utforsk/heroer` contains six alternatives for comparison: **Negativ** uses the real mark as a film aperture; **Kontaktark** promotes a selected film within an uneven image sheet; **Sidespor** pairs a narrow logo spine with a portrait frame; **Kryssfelt** joins two film planes at a diagonal cut; **Panorering** follows a native horizontal film strip; **Forskyvning** aligns three displaced bands of the supplied Hoang still. Each has its own responsive composition and working controls. The studies inherit the supplied SVG mark, Barlow Condensed, Instrument Sans and petrol/silver identity, with real film names and compact service labels.

These studies were unselected at their original review; the user subsequently selected Kryssfelt for the current homepage above. All six remain historical comparisons, and their shell and browser-local ranking belong only to the exploration. [The exploration record](docs/HERO-EXPLORATIONS-2026-09-21.md) preserves source files, mobile/desktop evidence, shared playback and motion behavior, and that review closure. Gallery order does not define design authority.

## Historical surface — selected Kryssklipp homepage, 21 September 2026

Kryssklipp is the user's selected continuation beneath the approved Bildefelt hero, shared by `/` and `/utforsk/etter-hero?variant=kryssklipp`. The hero and actual Splitt navigation are unchanged. The aim is a coherent, imaginative 35mm identity with direct film access and a complete mobile composition. Nyfane is a reference for coherence, not its palette or typography. This surface extends the existing carbon/silver, Barlow Condensed and Instrument Sans world rather than establishing another visual identity.

The signature is a displaced cut derived from the supplied mark: three offset work frames, notched image edges, uneven service scales and a short offset studio statement. The work triptych gives Ilden puster liv, The team and Pauserommet different starting heights. Pointer or keyboard attention expands a desktop field; the image is already a direct film action. Titles sit on opaque carbon strips, while category and case links stay outside the picture. At 700px and below, three complete alternating frames replace the flex composition; every film is open and directly playable without selecting or expanding it first.

The silver service field pairs a large Hoang still with smaller Overhand and portrait Helt texyy examples. Each service title links to its detail page and each still plays the real film. Clip image contents inside the frame, leaving the parent link's focus outline visible. A secondary carbon plane holds the Grillz still and “Et eget blikk.” studio passage. A short starting sentence leads into the existing footer. The seven distinct nonhero works and their roles are recorded in `src/lib/home-program.ts`; compositional preview crops do not change full-film ratios or source color.

Attention is bounded to one ambient preview. Local pause freezes the work previews and their transitions; global pause/reduced motion also govern automatic motion. Desktop attention is an enhancement, never a prerequisite for a title, case link or playback. Service stills stay still until the explicit film action; their small hover enlargement is disabled with reduced motion. Keep native scrolling, existing language support and the shared player/menu behavior.

Current source authority is `kryssklipp.tsx` and `kryssklipp.css` under `src/components/directors-cut/`. `somesuch-home.tsx` mounts this body by default; `work-studies.tsx` retains the other studies. [The revision report](docs/KRYSSKLIPP-REVISION.md) records viewport, interaction and code checks, including the resolved focus-clipping and redundant studio-label findings. Evidence is in `docs/kryssklipp-evidence/`; it contains viewport captures, not a full-page certification. Physical devices and OS motion-preference switching were not tested.

## Retained authority — corrected Dybde / Splitt direction, 19 September 2026

This record governs the retained visual identity and unchanged inner routes. Its homepage hero, navigation treatment and work allocation are historical; the selected Kryssfelt surface above now governs the homepage. Historical sections below do not override that selection.

The user explicitly corrected the previous interpretation: use Somesuch for how the site is built up, **not its colors, fonts or visual style**. Build on the earlier Dybde version with Splitt header/menu. This instruction supersedes the earlier literal Somesuch visual-transfer contract and its moss/lilac/expanded-heavy treatment.

The actual prior Splitt component has been extracted from the navigation lab into `navigation.tsx`. The public site uses it with review controls omitted. The comparison routes retain their functionality. Do not replace Splitt with a Somesuch top sheet. Its asymmetric header, four image bands, condensed spacing, original menu type and motion are the approved starting point from the user's correction.

## Historical homepage hero and retained visual language

The approved Bildefelt depth hero remains: same Barlow title, composition, stills, silent selection video and timing. In-picture playback/fullscreen controls remain; the separate Se video CTA does not return. The only targeted wide-screen correction moves the small film caption away from the onward link at widths >=1700px/heights <=1000px.

Body, archive and inner pages use Dybde/Bildefelt carbon, silver, muted photographic planes, Barlow Condensed headings and Instrument Sans explanations. Unbounded remains in the selected Splitt menu and in the inner studio route's statement at its original light Dybde weight; the Kryssklipp homepage studio heading uses Barlow Condensed. Bronze is a restrained existing accent. No moss/lilac theme, orange brand wall or cobalt service wall. Film images retain their own colors.

The theme is isolated under `.dy-system.ss-system` in `dybde-system.css`; `.ss-content` is the structural boundary and excludes the hero. The `somesuch-*` source names now describe retained editorial scaffolding, not current visual authority.

## Retained functionality and historical homepage structure

- Work immediately after the retained hero, with direct archive access. The earlier Pauserommet/The team/Overhand allocation is superseded on the homepage by Kryssklipp above.
- Titles follow films closely; unequal widths and original ratios give the archive a useful rhythm.
- Real services: Film, Campaign, Social content. Index, service details, studio and case pages share the identity.
- Contact retains editable starting context. Kryssklipp presents idea, brief and footage as one short sentence before the footer rather than three homepage choices.
- Server-rendered archive, meaningful filters/search/list and 24-item pagination. No video source is loaded per archived item.
- Context-aware archive return, real fullscreen, pause/audio/seek, focus/scroll restoration, accessible image fallbacks and honest email drafts are retained.

Native Splitt dialog supports Escape, visible close, focus wrapping and scroll lock. Opening suspends background video; only the active menu preview plays. Reduced motion disables menu choreography and automatic preview playback. All destinations and useful information remain available without hover.

## Evidence

[Somesuch observations](docs/SOMESUCH-REFERENCE.md) remain research evidence. Their earlier visual proposals are superseded. [Dybde/Splitt correction and QA](docs/DYBDE-SPLITT-REVISION.md) and the Kryssklipp report preserve those stages; the Kryssfelt record above covers the current homepage. Historical sections are context only, even where older wording says current or selected.

## Historical Montasje contract — September 18

Montasje previously placed brass, copper and petrol service/evidence compositions below this same approved hero, with a lateral menu and changing starting-point recommendation. Those body, shell, palette and interaction decisions are superseded. [MONTASJE-DIRECTION.md](docs/MONTASJE-DIRECTION.md) and [MONTASJE-QA.md](docs/MONTASJE-QA.md) preserve that implementation and its scoped evidence; its old check results do not certify Somesuch.

## Historical design contract — earlier Bildefelt body, September 18

This earlier record describes the monochrome body retained in the review alternatives. Its references to a recommendation, current authority or a separate video action describe that earlier state only. The approved hero remains the baseline; the Somesuch contract above supersedes this body and shell, as well as the later Montasje iteration.

The baseline is the normal Dybde experience at `http://localhost:3000/`, as clarified by the user. Ramme is a historical direction, not the baseline. The root now implements the recommended Bildefelt continuation. The current authority is [BILDEFELT-DIRECTION-2026-09-18.md](docs/BILDEFELT-DIRECTION-2026-09-18.md); prior records below do not override it.

One visual idea connects the site: a picture finds its place within a frame and a larger sequence. The short depth opening uses native scroll and photographed planes; its company typography, practical positioning and video action stay stationary. A real 15.25-second silent montage spans four productions. Mobile has a separate vertical composition and smaller perspective change, with short-screen and static motion-preference layouts. Do not restore the former single-project Ilden opening or empty architectural planes as the brand presentation.

Barlow Condensed 600 carries uppercase display, project and menu typography; Instrument Sans 400/500 carries practical copy and controls. Carbon, green-black and silver form the site palette, with a restrained warm accent for focus. Square image frames, offset fine rules and unequal native formats establish rhythm. The carbon Hoang production wall is the recommended treatment. Silver and warm alternatives, the aperture opening and the previous Dybde remain available through `/utforsk/bildefelt` as comparable local previews.

The homepage assigns a distinct job to each source: the four-production montage in the opening; Hoang for Creative production; The team, Helt texyy/JØNK and Overhand for selected work; Pauserommet for the collaboration explanation; Lokern for the menu. Keep the authored colour of works where it carries character. Grayscale belongs to specific photographic surfaces, not an automatic treatment of every project. Archive, project frames and full-film playback preserve native aspect ratios.

«Hva har dere å starte med?» has three interactive entry points: an idea or need, a clear brief, or existing material. Labels and frame offsets explain development into agreed film, campaign content and reels. The real Pauserommet still is explicitly finished-work evidence, not fabricated process documentation. Services explain use and scope with relevant work; cases separate overview, project context and explicit playback. The menu provides four direct main links: Work, Services, Studio and Contact, with a calm still and separate language/motion preferences.

Current implementation authority: `bildefelt.tsx`, `bildefelt.css`, `bildefelt-inner.css`, `bildefelt-shell.css`, `site-content.tsx` and `shared.tsx` under `src/components/directors-cut/`. `src/app/layout.tsx` loads the public typefaces. The frontmatter above documents current tokens; retained former tokens appear at the end as a historical record. This contract describes implemented design rules, not final user approval, verified build/QA or deployment.

## Historical design records — September 17 and earlier

The following sections preserve prior decisions and verification claims in their original context. Their references to “current”, “selected”, source authority or earlier palettes apply to those historical stages only.

## Historical selected direction — Dybde across the site, September 17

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


## Historical token record — before September 18

These former frontmatter tokens are retained for the older direction previews. They do not define the current public Bildefelt interface.

```yaml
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
```
