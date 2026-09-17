# 35MM
<!-- impeccable:product-schema 1 -->

## Current implementation — Dybde across the site, September 17

The user selected **3 / Dybde**, then requested a complete, coherent site using that opening. The public routes now share Dybde: `/`, `/work`, all fifteen project pages, `/services` and its film/kampanje/sosialt pages, `/studio` and `/contact`. The shared menu links directly to Work, Services, Studio and Contact; footer, invitation and full-film player continue the same system. `/capabilities` permanently redirects to the services index, retaining relevant legacy query destinations. Historical experiments remain available outside public navigation; no deployment was performed.

Ilden puster liv is the fixed hero and the opening's only filmed plane; empty architectural frames form the room. Its factual caption, native scroll, arrival and resolved holds remain. No hero film selector, duplicate navigation or floating pause icon. The contained mobile logo fades without growing beyond the viewport. A quiet reduced-motion preference remains inside the menu, alongside the device preference.

The homepage uses three unique edits: Ilden, The team and Helt texyy. Each has a defined editorial job. Film service pairs Pauserommet with Spiller for å vinne; campaign pairs Overhand with Grillz; social pairs Helt texyy with Brødre. Each service explains relevance, scope, possible delivery and process without claiming undocumented results. The overview, studio, contact and footer use no footage. The archive deliberately exposes all fifteen works; each project has one main film, source-grounded copy, actual ratio/duration, a relevant service and title links to separate work. Copy is concise and bilingual.

Contact retains the existing local email-draft workflow addressed to interim film@35mm.no, with no sending backend. Approved names for Grillz/Japan/Solstreif, client/crew/year records, documented results, team imagery and biographies remain unsupplied. See `docs/SITE-DIRECTION.md` and `docs/SITE-CONTENT-MAP.md` for the current contract and allocation. `docs/SITE-DELIVERY.md` records passing build/check, seven tests, 31 route/content checks and the scoped final review: three homepage findings corrected and rechecked, disposition **ship**. This is not a whole-site browser or hardware certification.

## Focused Utsnitt / Dybde pass — September 17, historical stage

The user now prioritizes **1 / Utsnitt and 3 / Dybde** from the second round. Both remain complete, distinct comparison routes. `/utforsk` presents these two first; Anslag and all earlier concepts remain accessible as references. The root continues to mount Utsnitt as a recommendation, not a final user selection. No deployment was performed.

Both journeys now contain nine curated works in ordinary document flow and a permanently visible, directly playable programme of all fifteen works. Film, campaign, product, short social formats, music/culture and production have different compositions and contextual contact links. The permanent three-step production passage replaces the shared offer tabs in these two routes. The placement register is `src/lib/home-program.ts`; `/utforsk/innhold` maps every work to both journeys, its original format and its project route. No supplied work has been silently removed.

Openings use native scroll with arrival, transformation and resolved holds. Actions stay outside animated image masks. Dybde exposes all five room films through stationary HTML controls, fits the selected source ratio to the viewing area and animates only the chosen preview. Across each complete page, one viewport-selected ambient preview moves at a time. Full playback starts muted and pauses the ambient experience; the player uses a viewport-sized flex layout, including safe areas, so controls remain available on low laptops and mobile. Menu section links transfer keyboard focus to their destination.

Implementation and actual verification limits are recorded in `docs/FOCUSED-CUT-DIRECTION.md` and `docs/FOCUSED-CUT-DELIVERY.md`. Physical phone browser chrome, touchpad inertia and OS reduced-motion switching are not certified by desktop viewport tests. Source approvals, crew credits, production years and final names for the three descriptive working titles remain unprovided.

## Second-cut implementation — September 17, historical stage

The user preferred **1 / Ramme, 4 / Fortekst and 5 / Projeksjon**, then requested several substantially bolder, complete builds. The local root now presents **Utsnitt**, the recommendation for review, not a final user selection. `/utforsk` is a noindex comparison index with three new journeys followed by all six first-round concepts. The original Monolith remains at `/retninger/monolith`, and root `?header=…` / `?hero=…` links still open the retained experiments. This second-cut state supersedes the historical homepage choices below. No deployment or publication was performed.

The three builds have different openings and page structures. **Utsnitt** at `/utforsk/utsnitt` turns the supplied logo into a film aperture before a large Ilden screening and asymmetric campaign, portrait and product work. **Anslag** at `/utforsk/anslag` opens with opposing title bands, then a horizontal film sequence and an idea passage. **Dybde** at `/utforsk/dybde` opens a Three.js room of five native-format film planes, with HTML controls selecting three featured films, before a frontal screening and cobalt production wall. Each continues through a three-choice commission surface, studio passage, full work index and contact invitation. See `docs/SECOND-CUT-DIRECTION.md`.

GSAP drives the document's scroll choreography; Web Animations opens the menu and reveals the player from the clicked frame; Three.js owns the spatial canvas. Scrolling remains native. Motion/data preferences supply static layouts and suppress ambient playback. Manual pause exposes Anslag's directly scrollable rail; dialog suspension pauses motion without that layout change. Clipped calls to action become visible on keyboard focus. Dybde provides a selected-film fallback if its renderer fails. These records describe implemented behavior, not measured performance or browser/accessibility certification.

The shared native-dialog player retains deliberate full playback, seeking, volume/mute, fullscreen, replay, next film, project links and history; shared film URLs open paused. Full films retain their original color and proportions. Opening montages may be clipped within the authored composition. The existing 18-source / 15-work register, original project routes, archive, studio, capabilities and local email-draft enquiry remain available. The enquiry's interim recipient remains film@35mm.no; there is no sending backend and no claim of successful delivery.

## First-cut implementation — September 17, historical stage

The first brief authorized a creative reset of the whole experience, including six complete, comparable concepts. The local homepage then presented **Ramme**, the independently recommended direction, not a final user selection. `/utforsk` initially compared Ramme, Lysrom, Kontaktark, Fortekst, Projeksjon and Flater. All six remain accessible. The original Monolith and the earlier header/hero experiments were retained.

Ramme turns the original 35MM mark and a moving viewing frame into the opening, then connects mixed-format work, three need-based collaboration choices, a full work index and contact. All fifteen supplied-work project routes continue this world with native-format film, source-grounded context, related independent works and the same player. Archive, studio, capabilities and the existing email-draft form now share its dark screen palette and typography. No production deployment is authorized.

Three new, silent editorial montages use the real supplied footage: a 25-second opening, a 15-second sequence and a 19.75-second mobile composition. The 18-source / 15-work register remains the factual source of truth. Sources and full films are preserved. See `docs/DIRECTORS-CUT-MEDIA.md` for shot selection, provenance and maintenance; see `docs/DIRECTORS-CUT-DIRECTION.md` and `docs/DIRECTORS-CUT-RESEARCH.md` for the design and research record.

The native-dialog player supports deliberate playback, pause, seeking, volume/mute, fullscreen, replay, next film, project links and browser history. Shared URLs open paused. Menu and player suspend ambient media; a persistent control pauses automatic motion. Full films receive no design grading or destructive crop. The mobile opening has an authored portrait composition; landscape source images remain intact inside it. Sound is used only after an explicit film action; silent edits remain silent.

## Platform
web

## Users
Brands, agencies, artists and marketing teams commissioning campaigns, ongoing content and larger productions. Mobile entry from social profiles and shared work is the primary use case; the user estimates 90% mobile visitors.

## Product Purpose
Combine brand experience, useful positioning and selected work so customers understand the range of collaboration and can start a production conversation.

## Positioning
35MM is a creative production company. It develops and produces visual work for brands, agencies and artists, from a single release to an ongoing collaboration. Preserve the secondary endorsement “A Syntax production company.” The user's latest direction explicitly replaces the narrower Film + VFX positioning. Creative direction is guidance for decisions, never copy to paste into the website.

## Brand Commitments

Current commitments are the supplied 35mm.svg paths, real footage, native full-film ratios, Norwegian/English content, deliberate sound, truthful credits and clear access to work and contact. Dybde is the selected world for the public site: midnight, pale blue, cobalt, architectural frames and purposeful film placements. The second-cut alternatives remain historical references. No invented clients, crew, years, results or successful enquiry delivery.

**Historical Monolith commitments:**

Preserve the supplied 35mm.svg paths and the selected Monolith identity: monumental Unbounded type, heavy/light contrast, perspectival screens, dark ink and the original cool blue-grey hero light. Editorial is selected. Continue that palette smoothly through the page; purple, pastel sections and the light-grey collaboration panel were rejected. The current brief authorizes a full commercial, structural and editorial review while preserving this world. Feelm.no is the principal reference; the similarly named Feelming is explicitly excluded. Learn from structure and positioning without copying wording. No invented clients, awards, team size, offices, outcomes, years or production credits. No loading gate, scroll hijack, automatic sound, custom cursor or service-card homepage.

## Evidence on Hand
The first 17 videos in C:/Users/rasul/Downloads/35mm_material were inspected through sampled frames and edit-point checks. The newly added eighteenth source was inspected through twelve sampled frames, recorded in assets/footage-audit/shadows-audit.json. Fourteen source edits become individual work entries. Four short Japanese travel shots become one editorial montage, Japan, with no claimed client commission. The full inventory, framing decisions and selection rationale are in assets/footage-audit/EDITORIAL-AUDIT.md. Encode provenance records source and output SHA-256 hashes.

Only Helt texyy is native vertical (9:16). Five sources are 391:270, two are 5:4, and other footage is 16:9. Pauserommet has fixed baked black bars; removing only those gives an active 64:27 picture. Composition must be preserved on mobile, including in archive and project frames. Never treat matching card dimensions as a reason to crop.

Visible end cards support the names Overhand and Pauserommet and the project context Motionview × Festningen and JØNK. The team and Helt texyy retain supplied edit names, and Grillz/Japan/Solstreif are descriptive working labels. Solstreif is the newly supplied edit; its filename is not a display title. These visible names do not establish client contracts, outcomes or production credits. Approved client records, crew and production years have not been supplied; omit them. Older licensed studies remain unlisted and attributed, and no longer furnish active studio/capability demonstrations.

## Stack
Next.js App Router, TypeScript and React, with GSAP ScrollTrigger, native Web Animations and Three.js for the second cut. Read bundled Next documentation before implementation. The user handles deployment; this work remains local. Use the integrated browser for interaction and responsive checking, without Playwright.

## Header exploration — September 15, historical stage

September 16 follow-up: the user also requested access to the three earlier hero proposals again. Header and hero now have independent choices in the same review panel. The default hero remains original Editorial; optional `hero=cinemascope|titles|cut` enables Cinemascope, Title sequence or Final cut while preserving the `header` parameter. All three headers can combine with all four hero choices.

The user clarified that the request for three cinematic headers concerns the topbar with the logo and navigation. The original Editorial hero text, composition and Unbounded typography are restored. Three topbar proposals share the dark blue-grey world: Filmstripe (Barlow Condensed), Fortekst (Instrument Serif), and Søker (Archivo Black). Filmstripe is the initial comparison view; no final user selection is inferred. A small fixed chooser at the bottom and the retained `?header=cinemascope|titles|cut` URLs provide review access. The header retains its original 84px desktop and 70px mobile heights, with a native dialog for the mobile menu. All displayed project names remain uppercase, and the restrained supporting motion below the hero remains. IDs, source spelling, credits and descriptions remain intact. See docs/CINEMATIC-HEADERS.md.

## Monolith experience — historical stage
Home and /retninger/monolith default to the user-selected Editorial concept. Desktop keeps the split title and three native-format images. Mobile recomposes the opening around a two-line title, one large 5:4 campaign image and a work link in normal document flow. The team, Helt texyy and Solstreif come before positioning. Solstreif sits naturally in a wider 16:9 frame with an ordinary caption, not a separate highlight. The dark collaboration section offers Campaign, Content and Production with a relevant preview and preselected enquiry. Ilden, the studio note with Japan and the contact invitation complete the page. All fifteen work entries remain available in the archive.

The archive and projects use real supplied footage and native framing. Featured order is independent of entry order and catalog size. All 15 work entries have an archive entry, project route and deliberate full playback. Campaigns lead the archive as well as the homepage. Titles and brief context replace long project explanations.

The existing chalk/burgundy inner-route system remains. Studio and capabilities use supplied work. Ideas, Production, Post and Content are the four concise capability choices. Ongoing content is available in the enquiry, including via a preselected URL.

The user supplied film@35mm.no as the interim enquiry address. It appears on contact and both footers; NEXT_PUBLIC_CONTACT_EMAIL may override it. The enquiry prepares, copies and downloads a brief locally and opens an email draft addressed to that recipient. No backend delivery is configured. Never claim a brief was sent.

## Monolith media behavior — historical stage
Poster-first, responsive previews; only visible allowed players acquire sources. Offscreen or hidden-tab players pause and release sources after twelve seconds. Mobile hero side planes are hidden; only the campaign is shown. Explicit full playback suspends ambient motion and loads sound only after a click. Motion/data preferences, keyboard controls, metadata, OpenGraph and an indexing guard remain implemented. These are behavior records, not performance or accessibility certifications.

## Principles
- Let actual work, selection and pacing convey taste and breadth.
- Short, precise copy; functional labels; no repeated slogans explaining the images.
- Source composition outranks component consistency.
- Curation is editorial, never an automatic list of every file.
- Show campaign and ongoing-content relevance without becoming a service catalog.
- Keep project access, playback, contact and keyboard focus obvious.
