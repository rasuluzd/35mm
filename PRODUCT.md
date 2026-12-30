# 35MM
<!-- impeccable:product-schema 1 -->

> **25 December 2026:** the owner went through the whole site. `/work` holds all the work on one page, by kind (Reklame, Kortfilm, Reels, Reise, 3D), with no filters and no second page. The services index lights one service at a time on the site's own dark ground, with one calm take each; nothing there changes by itself (26 December: fewer transitions, fewer colours). The film and social pages are new and no longer rows of films: a script beside the scene it became ("Fra ord til film."), and a feed that stops on three reels ("Stopp tommelen."). The homepage's three films stand in one picture. View counts are off the whole site, films are filed only as commercials or short films (never music), Iskaldt is removed and In the Matrix is new. The reels on `/work` are JØNK's alone. The campaign page has a new headline and is otherwise as it was. The studio page is off the site at the owner's request, and with it the names and portraits of the people behind 35MM; `/studio` leads to the homepage. The 3D page was new too, and was made again on 28 December: a showcase under "Se nærmere.", one work at a time in its own colour, with no words about what is real or how it is made. On 29 December the owner's ad for a perfume took the place of the studio's own perfume, which is off the whole site, and the page's headlines gave way to the brands' logos. See DESIGN.md, "25 December 2026".
>
> **13 November 2026, later the same day:** the film, campaign and social pages and the services index were rebuilt again from research, then revised on the owner's feedback: the campaign page now shows four whole campaigns (Oskar mot Mathea, Vinner Norge vinner du, Everybody wants a pair, Motionview × Festningen), music videos are no longer sold, the social page is not only JØNK, and the three pages share one ground and one ask (see DESIGN.md, "service pages: whole campaigns, one system"); the 3D page was left untouched at the owner's request. What the research said buyers look for first, and what the pages now answer: is the work like mine (films in the opening of every page), what exactly do I get (the kinds of film, the campaign divided into its deliveries, the kinds of social video and a month's loop), what decides the price and what you need from me (the ask on each page), and how to reach a person (the phone number in the tabs, the opening and the ask). Not on the pages because the owner has not supplied them, and they must not be invented: a floor price or price range, typical delivery times, the number of revision rounds, and who owns the films (usage, actors, music). The research ranks price and ownership among the first things a buyer looks for; add them as a short line in each page's ask when they exist.
>
> **13 November 2026:** the homepage's projects are one chapter (a shelf of three: JØNK, PUMA, Guangzhou; taken off the homepage on 24 December 2026), PUMA's page lives at `/work/everybody-wants-a-pair` (the old address redirects), and every service page is rebuilt around one demonstration on real footage. The drawn service figures described below are retired. See DESIGN.md.

## Current implementation — Flamme, Lalux and PUMA with sound, November 25

- **Flamme** (Espoil Hope: a burning newspaper, the crew on the steps at night) and **Lalux** (the Lalux shop, grillz, rings, the street) get archive pages; both 4:3.
- **Glans stays.** The owner asked to keep the earlier Lalux film beside the new one under its own name; both are filed as Jewellery / Lalux and link to each other.
- **PUMA's film has sound:** `PUMA.mp4` replaces the silent draft for the player and preview (1:17). The page's two loops are still cut from the draft.

## Current implementation — campaign pages, November 11

Owner request: refine the JØNK page and give the PUMA campaign, "Everybody wants a pair", a page of its own. During the work the owner added: JØNK must keep its own JØNK style and character, only properly made; PUMA gets its logo, its own campaign page and its own section.

- **JØNK (`/work/jonk`)** keeps its look and loses the rough edges: name tags, price sticker and green shadow are JØNK's own devices from the videos, sized to the page; titles moved under the phones as menu lines (name, dots, running time), so nothing covers a clip's own graphics; each chapter shows its count and total running time.
- **PUMA (`/work/pakken`)** is a campaign page instead of the standard film page: the line EVERYBODY WANTS with the film as its object (it grows to the full screen on scroll on wide screens), the pickup code and shop from the film's notice, the chase, then A PAIR. with the box opening and PUMA's mark. The film is still titled Pakken in the archive, the player and link previews. Two extra loops (the chase, the box) are cut by `scripts/encode-films.py` (`LOOPS`) and checked by a test.
- **Homepage:** a PUMA band follows the JØNK band. The mark is taken from the film's end card; showing a client's logo is the owner's decision.

## Current implementation — front-page reel and new films, November 14

The owner supplied a front-page reel and six more videos (loose in Downloads) and asked for the reel as the hero and the rest on the site.

- **The hero is the reel** (`showreel.mp4`, cut from `frontpage syntax.mp4`): one full-bleed silent film in place of the two-plane rotation, looping, with a centred 9:16 crop for phones. The rotation logic (`opening-reel.ts`) is gone; the five hero cuts stay because the service pages use them.
- **Osaka** (Dotonbori by day and night) and **Utøya** (two men on the island, roses on the rocks; silent) get archive pages.
- **The JØNK wall gets a fifth chapter, Burgerne:** Gunshot (a guest and the menu), Kjøkkenet, Burgerbygg and Brettet (4:3; its phone loop is a centred crop, the player shows it whole). Rows are laid out five wide, so the four-clip chapter keeps phones the same size.

## Current implementation — new films, November 10

The owner supplied 25 new videos (Downloads/nye videoer) and asked for them on the site, sorted and shown creatively rather than as 25 identical film pages, with the new car film replacing the old one.

- **Six films join the archive** with their own pages: Fairlane (ford.mp4, the car's name is on its body), Pakken (the PUMA film; it opens on a PUMA parcel notice and ends on the PUMA logo), Savastan (the name is on the jackets and the end card), Grasrota (title card in the film; the 8 s of black at the end are trimmed), Glans (jewellery) and Gatelys (night portrait). The titles come from what is visible; no clients or credits are claimed.
- **Grasrota replaces Motionview in the hero** (owner, 11 November): its edit is the changing-room scene, the coach (Hadaoui) and the boys together: whiteboard, a boy listening, the talk, boys with hands up, the throw, the whole room with hands up, the bench with new balls. No shot may show the balls' plastic bags (owner: they read as bags of grass). Motionview keeps its archive page and the services mixer's campaign card.
- **Fairlane replaces Avreise** everywhere Avreise was: the hero rotation (new edit: headlight, Fairlane script, steering-wheel hub, the driver's smile), the archive and the menu. Avreise's media is deleted; the id `solstreif` is gone.
- **The JØNK wall** (`/work/jonk`, `src/lib/jonk.ts`, `jonk-wall.tsx`): 19 vertical JØNK clips plus Helt Texas in four chapters (Oskar mot Mathea, Vinner Norge vinner du, Åpninger og events, Menyen). Each clip is a phone that loops silently while on screen with a story-style bar; a press plays it whole with sound, and the player runs on through the wall. The archive shows the wall as one card with a montage of one-second cuts. The clips are unlisted (not in the archive or sitemap) but playable.
- Media is cut by `scripts/encode-films.py` (previews, posters as frame 0, full films capped near the existing rates) and recorded in `public/media/films/provenance.json`.

## Current implementation — copy and studio pass, September 26

Owner request: remove everything that reads as AI-written or as explanation, remove all test disclaimers, keep the site short, cool and selling, rebuild the studio page (it looked out of place, the statement was hard to read, and it did not show who is behind 35MM), and stop leaning on Syntax.

- **Copy:** the programme, credit roll, services mixer, service pages, 3D page, project pages, contact page and the close keep headings, one short line and actions. Gone: the programme descriptions, the mixer's intro, every service intro and "occasion" paragraph, the evidence notes under the films, the figure captions, the services pipeline, the 3D page's process, study bodies and build lists, the ask paragraphs, the project notes on the page, the archive lede and the form's hints. `src/lib/work-notes.ts` now only feeds link previews and search results.
- **No disclaimers:** "not client projects", "drawn from a scene", "a guide, not a price list", "licensed motion study" and the like are gone. The CGI work is still called studies, so nothing claims it was commissioned. The four licensed Pexels studies that sat unlisted in the catalog (with licence notes) are retired from the site; their files stay in `public/media` for provenance only (docs/TEMP-MEDIA-SOURCES.md).
- **Syntax:** no marketing copy, metadata description or share image mentions Syntax. The one exception is the law: the company that runs the site, Syntax Studio AS (org. no. 837 577 632 MVA, Heimdalsgata 34B, 0561 Oslo, confirmed by the owner on 2026-09-26), is named in the last lines of every page (name and org. no. with the privacy notice, the address in the row above) and in the privacy notice (ehandelsloven § 8, foretaksregisterloven § 10-2). The structured data carries it as `legalName`.
- **Nyfane (2026-12-25):** every page ends with "Designet og utviklet av Nyfane", linked to nyfane.no, the same block as at the foot of syntaxstudio.no (the owner's wish).
- **Legal (2026-09-26):** checked what a Norwegian B2B studio site needs. Required and built: the privacy notice (`/privacy`) and the company line. Not needed, so not built: terms of use (no accounts, sales or user content; production terms belong in each offer), a cookie banner (only storage the visitor's own actions need; a test fails if a tracker is added), a separate cookie page and an accessibility statement (public sector only). Enquiries go through Formspree and bookings through Cal.com (cal.eu keeps the data in the EU); Cal loads only on request.
- **Studio:** rebuilt here with the people behind 35MM, and taken off the site again on 25 December 2026 at the owner's request. The Unbounded statement font is gone from the site.
- **Contact:** post@trettifem.no (35mm.no is another company's domain and receives no mail; an environment value on that domain falls back) and 944 43 355 (dialled as +47), shown on the contact page, in the close on every page, under the film ask and in the menu.
- **Share images:** every film link previewed with a 500 because next/og cannot draw the WebP posters. `scripts/social-images.mjs` cuts one 1200 × 630 JPEG per film into `public/media/social/`, the film previews read only that folder, and the default card says "Film. Reklame. CGI." with no Syntax line.
- `tests/site-content.test.mjs` fails if a retired phrase (film@35mm.no, Syntax taglines, study and licence notes) returns to `src/`, or a film loses its preview.

## Current implementation — pass 4, September 25 (player, play buttons, service figures)

- **The player** (`src/components/player/screening.tsx`) replaces both earlier film dialogs. A press on any play button opens the film and starts it with sound; only if a browser refuses sound does it start muted, with a "Trykk for lyd" button. Fullscreen puts the picture itself on the whole screen (the phone turns to the film's orientation where the browser allows it; an iPhone uses its own player). On a portrait phone the title sits above the picture and the controls below it; in landscape, fullscreen and on desktop they lie over the picture and fade while it plays. It has a scrubber with buffer and time preview, ±10 s buttons, double-tap to skip on touch, and keyboard control. The end of a film offers "Se igjen", the next film, and "Vil dere ha noe lignende? Start et prosjekt" (with the film's service type and the film named in the enquiry). Films always play the full-resolution encode.
- **Play buttons:** one play mark (a centred, filled triangle) in two forms, a glass disc over pictures and a solid pill ("Spill filmen · runtime · sound") for text actions. Both are spans inside the link or button, so page-level link resets never reach them.
- **Service figures:** each service page follows one of its own films through three tools, with that film's own footage playing in them (`src/components/directors-cut/illustrations/`, media in `public/media/process/`, cut by `scripts/encode-process-media.py`). Film: a storyboard drawn from a scene in Pauserommet, the camera monitor on the last take of that scene (a live waveform read from the picture, audio meters driven by the film's own sound), and an editor that plays the scene exactly as the film cuts it, with its sound on request, the real clips and waveform on the timeline, a playhead that can be dragged and review comments pinned to the cut. Kampanje (Overhand): a brief whose message is the line printed on the garment, one open-gate take reframed live for 16:9, 4:5 and 9:16, and the delivery files. Sosialt (Svarte hansker): a week planned from one shoot day, the film in a phone with the app's safe area measured, and the 18-second cut playing in a vertical editor. These replace the pass-2 scenes, which used unrelated stills. Invented results (likes, views) are not shown. (Since September 26 the figures carry no captions.)
- **Service pages:** the lead film has a "Spill filmen" pill with runtime and sound, and the second example is a live preview instead of a still.

## Current implementation — pass 3, September 25

- **Performance, with the experience unchanged:** Lighthouse on a production build went from 75 to 89 on mobile and from 96 to 98–99 on desktop for the homepage. The CSS is about a third smaller: rules for classes that no longer exist are gone, and nothing visible changed (computed styles compared element by element on every route). The 255 KB Unbounded font is no longer preloaded on every page; the one text set in it (the studio statement) uses a 23 KB subset that only /studio preloads. The unused serif font is gone. Body and display fonts ship as woff2. GSAP loads on demand. Hidden and off-screen images no longer load before the first screen. Programme posters wait for hydration. Each services route loads only its own page module.
- **Services on the homepage:** the separate "Laget i 3D." section is gone. 3D og CGI is now the fourth source in "Det vi lager", a vision mixer with one programme monitor and four rows (Film, Kampanje, Sosialt, 3D og CGI) that cuts between them. On phones the monitor holds under the header and the rows scroll past it; on wider screens it cuts on hover and otherwise moves to the next source every six seconds.
- **The 3D page** (/services/3d-modellering) opens on a 24 s reel of six shots: the three study loops plus three new camera moves rendered in Blender (a macro of the can, a low detail of the machined mark, a drift past the bronze sphere). Every change of shot is a straight cut, with no sliding. The three studies each get a breakdown loop that cuts model → light → final, stage buttons that jump there, and the story of what was built. Then come how we work, uses and formats. There are no still images.

## Current implementation — outreach pass 2, September 25

On top of the September 24 outreach pass:
- The film-strip section dividers are removed site-wide.
- The service process illustrations are rebuilt as refined production-tool interface scenes: storyboard, on-set monitor, edit timeline, brief, formats, delivery, content calendar, safe zones and vertical edit. They live in `illustrations/`, use only the studio's own CGI renders, and scale by container query.
- The homepage programme is Overhand, Onitsuka Tiger, Ilden puster liv (Operation Deichman's layout is gone). On phones each film is a full-screen screening with a "Spill filmen" action and diagonal scroll-driven handoffs.
- The hero rotates Dør til dør, Avreise and Døgnåpent (Tokyo, slowed with frame interpolation; see scripts/encode-klippet.py).
- /work is restructured: one-row category chips and consistent full-width films in native ratio.
- Seven films have new display titles (see Evidence on Hand).
- The three CGI studies were rebuilt for realism: a newly designed can with lid detail and condensation, a machined metal logo, and an arcade with volumetric light. The scenes were built in the live Blender over MCP.

See [the outreach pass](docs/OUTREACH-PASS-2026-09-24.md).

## Platform
web

## Users
Brands, agencies, artists and marketing teams commissioning campaigns, ongoing content and larger productions. Mobile entry from social profiles and shared work is the primary use case; the user estimates 90% mobile visitors.

## Product Purpose
Combine brand experience, useful positioning and selected work so customers understand the range of collaboration and can start a production conversation.

## Positioning
35mm is an independent film and VFX studio. It develops and produces visual work for brands, agencies and artists, from a single release to an ongoing collaboration. It belongs to the Syntax family, but since 2026-09-26 the owner wants that left out of the public copy: Syntax appears only in the structured data. The site does not name the people behind it: the owner took the studio page down on 25 December 2026. Concrete service scope comes from `src/lib/services.ts`; VFX positioning comes from the user's current factual brief. Do not infer per-project VFX authorship or other unprovided credits from that studio-level positioning.

## Brand Commitments

Current commitments are the supplied `public/brand/35mm.svg` paths, real footage, native full-film ratios, Norwegian/English content, deliberate sound, truthful credits and direct access to work/contact. The Kryssfelt hero carries the diagonal seam that the rest of the site uses as its editing grammar; the Splitt menu is the shared navigation. Petrol/carbon, silver, Barlow Condensed and Instrument Sans continue the existing identity; film imagery keeps its own color and original inner pages retain their established treatment. Nyfane's coherence and Somesuch's editorial structure are reference qualities, not permission to copy either visual identity. No orange identity, rejected blue wall, global desaturation, invented clients/crew/years/results or false enquiry delivery. Historical palette statements below describe retained experiments only.


## Evidence on Hand
The first 17 videos in C:/Users/rasul/Downloads/35mm_material were inspected through sampled frames and edit-point checks. The newly added eighteenth source was inspected through twelve sampled frames, recorded in assets/footage-audit/shadows-audit.json. Fourteen source edits become individual work entries. Four short Japanese travel shots become one editorial montage, Japan, with no claimed client commission. The full inventory, framing decisions and selection rationale are in assets/footage-audit/EDITORIAL-AUDIT.md. Encode provenance records source and output SHA-256 hashes.

Only Svarte hansker (id texyy) is native vertical (9:16). Five sources are 391:270, two are 5:4, and other footage is 16:9. Pauserommet has fixed baked black bars; removing only those gives an active 64:27 picture. Composition must be preserved on mobile, including in archive and project frames. Never treat matching card dimensions as a reason to crop.

Visible end cards support the names Overhand and Pauserommet and the project context Motionview × Festningen and JØNK. On 2026-09-25 the owner asked for new names where the supplied ones were weak. These display titles are editorial and chosen from what is visible in each film: Dør til dør (id the-team), Svarte hansker (texyy), Stille passasjer (passages) and Døgnåpent (tokyo); Avreise (solstreif), Øyekontakt (oslo) and Iskaldt (jewels) have since been taken off the site by the owner. In the Matrix (in-the-matrix) is also the owner's choice of name, not a title from the film. Ids, slugs and media paths keep the working names. Do not revert these titles to the old edit names. These visible names do not establish client contracts, outcomes or production credits. Approved client records, crew and production years have not been supplied; omit them. Four older licensed stock studies were retired from the site on 2026-09-26; their files and licence record remain (see docs/TEMP-MEDIA-SOURCES.md).

## Stack
Next.js 16.3.4 App Router, TypeScript and React 19.3.0. GSAP ScrollTrigger (loaded on demand) drives the hero and film programme; React ViewTransition handles page cuts and film morphs. The CGI study is rendered offline in Blender (assets/cgi-study). Read the bundled Next docs before changing framework code. Deploys run through Vercel from pushes to `codex/initial-site`.

## Principles
- Let actual work, selection and pacing convey taste and breadth.
- Short, precise copy; functional labels; no repeated slogans explaining the images.
- A heading, one line and an action per block. No paragraphs that explain the process, no disclaimers, no notes about how a picture was made. Truth is kept by what the copy leaves out (no invented clients, roles or results), not by caveats.
- Source composition outranks component consistency.
- Curation is editorial, never an automatic list of every file.
- Show campaign and ongoing-content relevance without becoming a service catalog.
- Keep project access, playback, contact and keyboard focus obvious.
