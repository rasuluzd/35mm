# 35MM
<!-- impeccable:product-schema 1 -->

## Current implementation — refinement: Film → CGI, services, archive and project pages, September 22

The user kept the Kryssfelt hero and Klippet film programme and asked for everything around them to be pushed further, delegating creative decisions. The hero gains one caption line; the programme is unchanged. Below it the homepage now runs: a credit roll of all 15 films with a hard-cut monitor, **Samme vegg. Nytt bilde.** (a four-stage CGI breakdown built into the Pauserommet wall plate: Opptak, Modell, Lys, Ferdig bilde), **Det vi lager** (Film, 3D og CGI, Sosialt, Kampanje, each in its own picture grammar), then the contact close. The previous extruded-logo model and its construction runway are retired; Three.js no longer loads on public pages.

/work is an editorial reel in native ratios with hover/centre playback; project pages run title → screening → context → production type → real frames with timecodes → next film. /services is a chapter index with a production pipeline; each service page leads with its own grammar; /services/3d-modellering is presented as **3D og CGI** around the interactive breakdown. All pages share the homepage header and close; route changes cut on the diagonal and archive frames morph into the screening.

The CGI study is original studio work, labelled as such ("Egen studie, ikke et kundeprosjekt"); its plate is supplied Pauserommet footage and every CG element is authored in `assets/cgi-study/cgi_study.py`. Supporting project frames are decoded from the supplied full films. No roles, clients, years or results were added. See [the refinement record](docs/REFINEMENT-2026-09-22.md).

## Historical implementation — Kryssfelt hero and Klippet continuation, September 22

The user explicitly retained the liked **Kryssfelt hero** and selected **Klippet** for a complete replacement of the content below it. `/` still mounts `KryssfeltExperience`, now with `KlippetWork` and `KlippetTail`. The hero's two autonomous film planes, supplied master logo, petrol palette, Barlow Condensed and Instrument Sans remain the visual anchor. The next section begins after the hero in ordinary document flow; the previous overlapping Arbeid heading and tilted first-work edge are removed.

The refined Klippet programme presents **Pauserommet, Overhand** (`megamo`) and **Operation Deichman** (`hoang`). The latter replaces Helt texyy and preserves its full 391:270 landscape composition. The public title helper and original-film registry both use the researched human project title; short Norwegian/English descriptions identify each film without invented client or crew credits. On viewports at least 901px wide and 600px high, with reduced motion and manual pause off, a native sticky stage occupies `calc(280svh - var(--kf-header))`. Reversible diagonal transitions overlap the outgoing and incoming compositions over scroll progress .23–.43 and .60–.80, with GSAP scrub .45. At most two previews play during a transition and one during a settled hold; wheel input is not intercepted. Mobile, short viewports, reduced-motion mode and manual pause expose all three films in linear flow. The selected silent edits remain separate from full playback; see [the source and edit record](docs/KLIPPET-MEDIA.md).

Production follows the films and archive link: oversized Film, a dedicated 3D-modelling stage, campaign and social services, then direct contact. The 3D title precedes the model on mobile and stays beside it on desktop. The visible sticky model holds a fixed three-quarter view while scroll builds the exact master: empty to 6%, outline 6–33%, volume 32–62%, blue-silver material 61–88%, then a finished hold. A real flow spacer supplies 80svh on desktop and 65svh on mobile. Three.js extrudes the supplied SVG; this is a studio logo study, **not a Blender-authored asset or a client CGI case**. The factual Blender offering is explicit: modelling, materials, lighting and animation. `/services/3d-modellering` and the service index expose that offering; its enquiry uses the existing editable, explicitly unsent email-draft workflow with `3D modelling` selected.

Current source authority remains the scoped `kryssfelt-home`, `klippet-work`, `klippet-tail`, `klippet-model` and `modelling-service` TSX/CSS files, the static service route and service index, with project naming in `src/lib/display-film-title.ts` and `original-films.ts`. The old `kryssfelt-body` layout and initial Klippet hard-cut/Texyy contract are superseded. [The Klippet contract](docs/KLIPPET-DIRECTION-2026-09-22.md) records final production build (105 pages), scoped ESLint and 3/3 content tests passing after the last fixes. Current browser evidence at 1280×720 and 390×844 in `docs/klippet-refinement-evidence` confirms continuous film handoffs, native Deichman framing, visible empty/outline/finished model stages and no horizontal overflow. Earlier service, player, language and reduced-motion checks remain separately recorded. No physical-device certification or deployment is claimed.

Final independent review returned **ship**, with no material findings. A fresh manual Reduce motion check confirmed linear work flow, all videos paused, a hidden canvas, the visible SVG fallback and removal of the model's scroll spacer.

## Historical implementation — selected Kryssfelt homepage before Klippet, September 22

The user selected **Kryssfelt** and authorized a cleaner implementation on the main homepage, combining its diagonal film composition with the original 35mm identity and a complete flow below the hero. `/` now mounts `KryssfeltExperience`. The supplied logo, Barlow Condensed, Instrument Sans and petrol/silver palette remain; generic filler, incidental labels and extra studio/starting-point sections are removed. Splitt has a simpler homepage treatment; original inner pages and their navigation remain connected.

Ilden, The team and Solstreif form an autonomous hero programme: both photographic planes play in the same attention slot, and one field changes every eight seconds, alternating sides through an 850 ms diagonal reveal. At most three hero video elements exist during the brief handover. The master logo is white, smaller and more centered, with the additional layout tilt removed. The hero has no title, film link, pause, next or layout controls; films remain directly playable in the work below. The menu retains the Reduce motion preference, and shared motion/data settings, visibility and menu/player suspension govern playback and rotation.

Pauserommet leads the body, followed by Overhand (`megamo`) and Helt texyy in unequal formats; Hoang anchors the petrol production composition before direct contact. Film, campaign and social links open the existing service pages. One 3D/VFX capability description mentions Blender and links to `/contact?type=VFX%20%26%20post`, selecting the existing editable, explicitly unsent email-draft workflow. No supplied film is credited with undocumented CGI work.

Current authority is `kryssfelt-home.tsx`/`.css` and `kryssfelt-body.tsx`/`.css` under `src/components/directors-cut/`, with the [Kryssfelt direction and verification record](docs/KRYSSFELT-HOMEPAGE-2026-09-22.md). The initial homepage passed build, TypeScript, scoped ESLint and three site-content tests; its manual hero-control checks are historical after the autonomous refinement. The refinement also passes the production build, TypeScript and scoped ESLint. Current mobile/desktop captures and browser checks confirm both planes playing, automatic programme changes, no hero controls or overflow, stable reduced-motion state and offscreen/menu suspension. No deployment was performed. Earlier homepage selections and the six-study selection status below are historical.

## Historical exploration — six hero studies, September 21

This exploration rejected the Beyond the Frame Blender showcase as the homepage direction and provided six distinct, functioning hero alternatives to rank, with mobile composition first, the actual 35mm identity and restrained factual copy. **Negativ, Kontaktark, Sidespor, Kryssfelt, Panorering and Forskyvning** remain separate studies at `/utforsk/heroer`; Kryssfelt was subsequently selected for the homepage above. The gallery provides real mobile previews, browser-local ordering and a copy-ranking action. The studies use existing films and the shared player, with direct work/contact links.

At that stage the homepage retained the approved Bildefelt hero and Splitt navigation with the restored Kryssklipp body and seven-film programme. The current Kryssfelt implementation supersedes that homepage state. [Scope, implementation and verification](docs/HERO-EXPLORATIONS-2026-09-21.md) preserve the six alternatives and their bounded mobile/desktop review. No deployment was performed.

## Historical implementation — selected Kryssklipp homepage, September 21

The user selected **Kryssklipp** and asked for a more personal, imaginative 35mm identity with fewer clicks, especially on mobile. Nyfane informs the ambition for a coherent identity; its colors and fonts are not the design direction. The approved Bildefelt hero and actual Splitt navigation remain unchanged. The public homepage and `/utforsk/etter-hero?variant=kryssklipp` now use the same selected body; Lysbord and Utsnitt remain available as comparison studies.

Three directly playable films lead the body: Ilden puster liv, The team and Pauserommet. Desktop pointer or keyboard attention gives a film more room without adding a selection step; mobile shows all three frames in normal flow. Film names, categories and project links remain readable without hover. Full playback takes one activation. A local preview pause and the existing global motion controls govern ambient playback.

Three asymmetric, still-led service passages use Hoang, Overhand and Helt texyy. A short studio passage uses Grillz, followed by a simple idea/brief/footage sentence and the existing contact footer. These seven distinct nonhero works are recorded in `src/lib/home-program.ts`; the real film registry, native full-film ratios and separate hero montage remain intact. Service headings open service pages; their images directly play the example film. The existing archive, case routes, language controls and explicitly unsent local email draft remain connected.

Source authority is `src/components/directors-cut/kryssklipp.tsx` and `kryssklipp.css`, mounted by the default `SomesuchHomeBody`. [Kryssklipp revision and verification](docs/KRYSSKLIPP-REVISION.md) records the scoped checks and evidence. Desktop browser viewport testing does not certify physical devices or OS motion-preference switching. No deployment was performed.

## Historical implementation — Dybde / Splitt, September 19

This stage established the retained identity and navigation. The selected Kryssklipp body above supersedes its homepage composition and three-choice starting section; unchanged inner routes retain this contract.

The user's latest correction is authoritative: retain the Dybde/Bildefelt visual identity and adopt the existing Splitt header/menu. Somesuch contributes page structure, prioritization and media presentation only. The literal Somesuch-inspired palette, broad heavy headings and top-sheet navigation were rejected.

The public site uses the approved depth hero, actual Splitt navigation without comparison UI, Barlow Condensed titles, Instrument Sans information and carbon/silver photographic planes. Work comes before services. The rebuilt archive, service index and three service pages, fifteen real project pages, studio and contact remain connected. 35mm is the film/VFX practice in the Syntax family; no undocumented VFX credits or client results are attributed to cases.

The archive remains server-rendered with real filters/search, image/list modes, 24-item pagination and saved return context. Film remains one click from a case with native fullscreen support where available. The three customer starting situations carry context into the existing editable email-draft form; nothing is sent by the website. No new framework, database or deployment was introduced.

Current visual source: `dybde-system.css` and the existing Splitt component extracted into `navigation.tsx`. Source filenames prefixed `somesuch` retain structural scaffolding but are not authority for the current visual style. See [correction and verification](docs/DYBDE-SPLITT-REVISION.md).

## Historical implementation — Montasje beneath the approved hero, September 18

This section preserves the earlier stage and its scoped verification. Somesuch above replaces its body, palette, navigation and starting interaction; “current” in this historical record refers to that earlier stage only.

The public root keeps the approved Dybde/Bildefelt hero: its imagery, typography, colors, geometry and animation remain pinned. The separate **Se video** action is removed; preview pause and actual-fullscreen controls sit inside the existing picture. The hero's silent four-production montage remains distinct from the work shown below it.

The homepage body now joins service explanation and evidence in three different compositions: brass film production with Pauserommet, copper campaign content with The team, and petrol social content with Helt texyy. Overhand opens the archive route. A warm starting-conversation section and copper footer complete the page. This replaces the prior monochrome production wall and separate work grid. Copper surfaces use the corrected dark foreground `#081013` (approximately 4.60:1 contrast).

The menu opens as a short lateral cut with direct Work, Services, Studio and Contact links. Three starting choices—idea, brief or footage—change a practical recommendation and carry a validated `?start=` value into the editable contact form and prepared email text. The draft remains local and explicitly unsent. Fullscreen uses the browser or native-video API; ready native Safari hero video is reused within the tap, while a cold fallback exposes loading, readiness and a second fullscreen tap. No CSS expansion is presented as fullscreen.

Current authority is [MONTASJE-DIRECTION.md](docs/MONTASJE-DIRECTION.md), [DESIGN.md](DESIGN.md) and [MONTASJE-QA.md](docs/MONTASJE-QA.md). Build, TypeScript, lint, content tests and route checks passed within that recorded scope; the two finish-review code findings were resolved. Physical-device Safari testing and independent visual certification are not claimed. Inner routes retain Bildefelt framing, and prior alternatives remain under `/utforsk`, including `/utforsk/bildefelt`. No deployment was performed.

## Historical implementation — earlier Bildefelt body, September 18

The following record describes the earlier monochrome homepage and its review alternatives. Its references to current authority, recommended carbon treatment and a separate video action apply to that stage only; the corrected Dybde/Splitt contract above governs the current public website.

The normal Dybde homepage on `http://localhost:3000/` was the baseline for this revision, as clarified by the user. Ramme was not the baseline. The public root now renders the recommended **Bildefelt** continuation: a short native-scroll depth transition resolves into a real, silent 15.25-second montage across Solstreif, Grillz, Ilden and Japan. Company typography, the practical offer and the explicit «Se video» action stay stationary. Mobile uses its own vertical composition and reduced perspective; short screens and motion preferences have separate fitting/static rules.

The same picture-frame language continues through `/work`, all fifteen project routes, `/services` and its three detail pages, `/studio`, `/contact`, menu and player. Barlow Condensed and Instrument Sans replace the former active Unbounded/cobalt/rounded-action treatment with carbon, silver, square edges and purposeful photographic planes. Creative production uses the curated Hoang escalator still and clear service links. The homepage work selection is The team, Helt texyy/JØNK and Overhand, separate from the hero's four sources. The collaboration section offers three interactive entry points: an idea or need, a clear brief, or existing footage. Its diagram is explanatory; its Pauserommet still is labelled as finished work, not invented process documentation.

The menu gives direct access to Work, Services, Studio and Contact beside a quiet Lokern still. The archive and cases preserve native project ratios and distinguish a case link from explicit video playback. New projects can enter the content model without redesigning the opening. Carbon is the recommended production treatment; silver, warm and an aperture hero remain comparable at `/utforsk/bildefelt`, alongside a link to the previous Dybde.

Current source authority is [the September 18 direction contract](docs/BILDEFELT-DIRECTION-2026-09-18.md), with [observed research](docs/BILDEFELT-RESEARCH-2026-09-18.md) and [media provenance](docs/BILDEFELT-MEDIA-2026-09-18.md). These supersede prior direction records below. Contact retains the local email-draft workflow and no sending backend. The implementation is a local recommendation; this record does not claim final user approval, deployment, a passing build or completed QA.

## Historical implementation — Dybde across the site, September 17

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
35mm is an independent film and VFX studio in the Syntax family. It develops and produces visual work for brands, agencies and artists, from a single release to an ongoing collaboration. Syntax is a secondary family connection, never the dominant identity. Concrete service scope comes from `src/lib/services.ts`; VFX positioning comes from the user's current factual brief. Do not infer per-project VFX authorship or other unprovided credits from that studio-level positioning.

## Brand Commitments

Current commitments are the supplied `public/brand/35mm.svg` paths, real footage, native full-film ratios, Norwegian/English content, deliberate sound, truthful credits and direct access to work/contact. The selected Kryssfelt homepage carries a diagonal hero seam, ordinary-scroll depth, unequal work formats and a simplified homepage-only Splitt menu. Petrol/carbon, silver, Barlow Condensed and Instrument Sans continue the existing identity; film imagery keeps its own color and original inner pages retain their established treatment. Nyfane's coherence and Somesuch's editorial structure are reference qualities, not permission to copy either visual identity. No orange identity, rejected blue wall, global desaturation, invented clients/crew/years/results or false enquiry delivery. Historical palette statements below describe retained experiments only.

**Historical Monolith commitments:**

Preserve the supplied 35mm.svg paths and the selected Monolith identity: monumental Unbounded type, heavy/light contrast, perspectival screens, dark ink and the original cool blue-grey hero light. Editorial is selected. Continue that palette smoothly through the page; purple, pastel sections and the light-grey collaboration panel were rejected. The current brief authorizes a full commercial, structural and editorial review while preserving this world. Feelm.no is the principal reference; the similarly named Feelming is explicitly excluded. Learn from structure and positioning without copying wording. No invented clients, awards, team size, offices, outcomes, years or production credits. No loading gate, scroll hijack, automatic sound, custom cursor or service-card homepage.

## Evidence on Hand
The first 17 videos in C:/Users/rasul/Downloads/35mm_material were inspected through sampled frames and edit-point checks. The newly added eighteenth source was inspected through twelve sampled frames, recorded in assets/footage-audit/shadows-audit.json. Fourteen source edits become individual work entries. Four short Japanese travel shots become one editorial montage, Japan, with no claimed client commission. The full inventory, framing decisions and selection rationale are in assets/footage-audit/EDITORIAL-AUDIT.md. Encode provenance records source and output SHA-256 hashes.

Only Helt texyy is native vertical (9:16). Five sources are 391:270, two are 5:4, and other footage is 16:9. Pauserommet has fixed baked black bars; removing only those gives an active 64:27 picture. Composition must be preserved on mobile, including in archive and project frames. Never treat matching card dimensions as a reason to crop.

Visible end cards support the names Overhand and Pauserommet and the project context Motionview × Festningen and JØNK. The team and Helt texyy retain supplied edit names, and Grillz/Japan/Solstreif are descriptive working labels. Solstreif is the newly supplied edit; its filename is not a display title. These visible names do not establish client contracts, outcomes or production credits. Approved client records, crew and production years have not been supplied; omit them. Older licensed studies remain unlisted and attributed, and no longer furnish active studio/capability demonstrations.

## Stack
Next.js 16.3.4 App Router, TypeScript and React 19.3.0. The preserved hero uses GSAP ScrollTrigger and photographic DOM planes; the new public body mostly uses static HTML/CSS and small intent-driven CSS transitions. Three.js remains in retained experiments. The typed repository catalog and existing bilingual/contact/player integrations remain. Read the installed Next documentation before implementation. This work remains local; deployment needs an explicit request. Use only the integrated browser for visual research and browser QA.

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
