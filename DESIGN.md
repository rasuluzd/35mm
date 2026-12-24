---
name: 35MM
description: Retained Kryssfelt hero and Klippet film programme, extended with an editing-grammar system: services mixer, CGI studies, editorial archive, film-like project pages and a shared shell with diagonal page cuts. Petrol/silver, Barlow Condensed and Instrument Sans.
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
  studio: "Barlow Condensed title and names, Instrument Sans lead; no Unbounded"
spacing:
  gutter: "clamp(22px,4vw,76px); 22px mobile"
---

# Design System: 35mm

## Current surface — 23 December 2026 (homepage: selected work)

The credit roll of every film title ("Alt arbeid") is gone from the homepage. In its place, after the film programme, "Utvalgt arbeid" (`work-split`): four works on one screen, Lalux, Utøya, Operation Deichman and Pauserommet, and one round button, "Se alt arbeid", to `/work`.

- **The divide**: the upright divide is the 35mm seam, from 56 % at the top to 44 % at the foot, crossing the level divide in the middle. From 701 px the four fill the window under the header (never taller than 16:9 each); on phones they stay two by two.
- **Stills first**: each work stands still on a frame the owner chose. Under the pointer, or on keyboard focus, its passage plays from the top, the other three step back and the play disc shows at the outer edge, clear of faces; when the pointer leaves, the still is back at once (a hard cut). A phone has no pointer, so it keeps the stills and fetches no video.
- **The button** stands on the crossing at every size: one paper disc, two words over two lines, an arrow and a single hairline ring that closes in under the pointer. A turning film reel with perforations and edge print was tried and dropped: the owner wanted it simpler and more professional.
- **Titles** keep to the four outer corners, so the crossing is free. A press plays the film.
- **Passages** are the owner's choice, cut by frame number in `scripts/encode-work-split.py`, so no loop opens or closes on a sliver of the next shot. Lalux leaves out its film's shutter frames (half black, double exposed), which read as faults in a small window.

## Current surface — 13 November 2026 (service pages: whole campaigns, one system)

Owner's feedback on the research-led rebuild, the same evening: the campaign page sold placements, not campaigns ("it should be about a full-fledged campaign, creative, from idea to a full marketing campaign"); music videos are not to be sold; the social page should not be only JØNK; everything should be consistent; the graphics were too simple; show campaigns such as Oskar og Mathea, the World Cup campaign and PUMA. The 3D page (`cgi-page`) stayed untouched then; on 25 December 2026 it joined the same system. This supersedes the research-led entry that stood here and the **Service pages** and **Services index** bullets in the entry below.

**One system, colour from the work.** The film, campaign, social and 3D pages share 35MM's ink ground, petrol for a change of band, the same tabs, type and ask (`service-system`). Colour beyond that comes only from the work: on the campaign page each campaign stands in its client's colours, sampled from its videos.

- **Shared (`service-system.tsx/.css`)**: the services as tabs with the phone number (from 760 px); `Sequence`, a page opening as a title sequence (the kinds as a list, a screen of fixed height that plays one passage per kind once and cuts, each masked to its own ratio; `shape="tall"` for upright passages); `Frame` (a film in its own ratio, its metadata as caption, opening like a gate once); `Loop` (a 3D loop in the same frame with a title and one line; it is all there is to see, so it is no link); `Phone` (a vertical clip with its length and Instagram views); `Together` (a row plays together); `Run` (work as one line; square, filled marks where the client has something to do); `Call`; and `Ask`, the same petrol close on every page (what decides the price, what we need to quote, then phone, email, meeting, form; the phone first, at the same size everywhere).
- **Film (`service-film`)**: Reklamefilm, Produktfilm, Kortfilm (music videos are no longer sold, so Spiller for å vinne is off the service pages; it stays in the archive). The opening passages are the programme cuts of Overhand and Pauserommet and the hero's detail cut of Fairlane. Then Overhand and Savastan; Iskaldt, Glans and Fairlane; Pauserommet edge to edge, Ilden and Grasrota; the production line; the ask.
- **Kampanje (`service-campaign`)**: the headline "Gi folk noe å bli med på." cut into a stair, the lead (a campaign is an idea people can be part of; we make everything it needs), then four campaigns, each with a device taken from the campaign itself:
  - *Oskar mot Mathea* (JØNK green `#075341`, yellow `#f5ab07`, cream `#fbeecc`, from its end card): the key visual is the end card's diagonal, and the name is cut by it (yellow on green, green on yellow; the same name is laid twice and clipped on one polygon). The five videos stand up into it from a cream shelf, on the campaign's line: Teaser, Lansering 8. april, Underveis, 8. mai.
  - *Vinner Norge, vinner du* (the red `#d01234` of the national shirt): the offer's line, then the five videos as a team sheet, outlined shirt numbers and positions (Tilbudet, Premien, Burgeren, Målet, Åpent til 02) on a drawn halfway line, and the terms as a strip.
  - *Everybody wants a pair* (paper and ink, PUMA's mark as a mask): the line, the film, the pickup slip, two passages.
  - *Dør til dør*, Motionview × Festningen (Motionview orange `#db7c06`): set as the magazine it was handed out as, a spread with running heads and folios, the film on one page and the campaign cut on the other.
  Every fact in the copy is read off the videos (dates, mechanics, terms); views are summed from `src/lib/jonk.ts` and rounded down. Then "Slik går en kampanje" (idea, plan, shoot, launch, under way) and the ask.
- **Sosialt (`service-social`)**: an upright title sequence (Lanseringer: a JØNK event; Sketsjer and Portretter: the hero's portrait reframes of Dårlig taper and Operation Deichman). Then JØNK's launches, events and menu as five phones with views; sketches and short fiction (Dårlig taper, Brødre, Lokern); portraits and places (Operation Deichman, Døgnåpent, Gatelys); a month as a dial (thirty days on the rim, plan, shoot, edit and out as arcs, the videos going out as upright marks, a hand that turns every sixteen seconds and lights the stretch it is in); the ask. JØNK's two campaigns are on the campaign page, not here.
- **3D (`cgi-page`)**: the same upright title sequence with square corners (Bilder: the perfume close up; Film: focus down to the iris; Effekter: the outfit that changes in the Lalux film). Each title says what it is and when it helps in one breath, and the picture proves it; no heading asks what 3D is or when to use it (the owner's wish, 24 December 2026).
  - *Bilder før produktet finnes*: from 900 px the words stand left of two 4:5 loops. One camera swing goes from line drawing to grey model to finished picture; the close shot changes colour every second.
  - *Film fra innsiden*: a lens goes together and comes apart, edge to edge in scope, and in an upright shot of its own on phones.
  - *Effekter ingen kan filme*: the four examples in one row, the lens, the perfume, the grillz and Lalux. Lalux is one tile with its three effects in one cut, never a section of its own (the owner's decision, 24 December 2026), and it opens the film.
  Then "Slik går en 3D-jobb" and the ask. There is no list that chooses what stands on a stage, no reel and no before/after seam (the owner's decisions, 24 December 2026).
- **Services index (`services-index`)**: four bands, ink and petrol in turn; each band's frames stand at one height (each takes width by its ratio): a scope frame; Oskar × Mathea and Pakken; a JØNK launch and two upright reframes; the four 3D examples (two and two on phones).
- **Widths**: phones first (rows of phones swipe, a third peeking in); a tier at 700 px; the full compositions from 900 px.
- **Removed**: `Shot`, `format-family`, `film-timeline.ts`, the per-page grounds (black, paper, petrol) and per-page asks. `scripts/film-timeline.py` and `public/media/films/pauserommet-{line,frames}.webp` are no longer used by any page.

## Current surface — 13 November 2026 (projects and services)

Owner's brief, 13 Nov: the projects sat on the homepage as loose bands; the service pages were one generic template with too much empty room. Both are rebuilt. This supersedes the service-page, services-index, "Service figures" and homepage-band notes further down.

- **Projects on the homepage**: the chapter "Prosjekter" (JØNK, PUMA and Guangzhou on a shelf) was taken off the homepage on 24 December 2026, the owner's decision. The three pages are reached from `/work`.
- **Addresses**: work stays under `/work/`. A page that carries its project's name takes that name as its slug (`src/lib/work-paths.ts`): PUMA is `/work/everybody-wants-a-pair`, and `/work/pakken` redirects there permanently (`next.config.ts`). The film inside is still Pakken (player, archive title). `/work/jonk` and `/work/guangzhou` are unchanged. Every link is built with `workPath(id)`.
- **Service pages**: no shared template. Each page is built around one demonstration of the service on real material; the three steps of each service are told with that material, not with drawings. Shared parts only (`service-kit`): a film in its own ratio with its credit (`Shot`), the play pill, "Det dere får" as one numbered strip of four, and the other services as one line. Titles are 56-176 px; no section is a heading alone.
  - **Film (`service-film`)**: screening black. The title in the bar, Pauserommet across the screen in its own 64:27 (the portrait reframe on phones), and the lead set where a film's subtitles stand. Steps one and two are two films interlocked (Ilden puster liv, Spiller for å vinne). Step three, the edit, is a whole film on one line: a sliver of the picture every half second (`scripts/film-timeline.py`); the pointer shows the frame at its place and a press plays the film from there. Then the strip, four more films in one row at one height.
  - **Kampanje (`service-campaign`)**: ink title, then PUMA on its own paper cut in on the seam as step one (the campaign's line is its message). Steps two and three are the format stage: one take (Iskaldt) running in 16:9, 4:5 and 9:16 at one height, each format's frame lines drawn on the master (the format under the pointer lights its lines amber), and under each frame what is handed over (ratio, use, pixels).
  - **Sosialt (`service-social`)**: petrol opening with the proof in display numerals (the count of JØNK videos and their Instagram views, summed from `src/lib/jonk.ts` and rounded down). Step one and three are two real series as rows of five phones with their views; only the row on screen runs. Step two is a clip with the app's zones drawn on it (name, caption, buttons) and a switch that lifts them.
- **Services index (`services-index`)**: four rows on rules, each the way in to its page and each showing the service in its own picture grammar: a scope frame, one take in three formats, five phones, and the three 3D studies side by side. Only the row on screen moves.
- **Removed**: the drawn tool interfaces (`illustrations/`), `services-parts`, `services-pages.css`, the homepage bands (`JonkFeature`, `PairFeature`) and the study stage loops on the 3D page. Their media (`public/media/process`) is no longer shown anywhere.

## Current surface — 13 November 2026 (Guangzhou)

Set as a Chinese book, in three materials: cinnabar `#c2331d` (the red of seals and lacquer), rice paper `#efe8d9` and ink `#17130f`. Supersedes the road-sign dress of 12 November (owner, 12-13 Nov: not special enough, the sign graphics read as low quality; it must feel like China and Guangzhou, the frames must belong to the page, and it must be smooth to move through. The placement of the frames stays).

- **The opening (`Gate` in `guangzhou-sheet`)**: a cinnabar sheet under the header with 广州 cut out of it, the archive loop running behind, so the footage plays inside the characters. Side by side on a wide screen, one above the other on a tall one (there the footage only fills the band the characters stand in). GUANGZHOU in paper-coloured display type bottom left, the count and the length bottom right. The opening stands still and the page scrolls straight on to the leaf (owner, 13 Nov: no zoom through the characters; a held zoom was built and removed). The characters are the system's heavy Chinese sans, each set by the middle of its measured ink, so the layout holds in any font.
- **The leaf**: rice paper ruled in fine cinnabar lines on the column lines the frames are set to (twelve from 900 px, six on phones), as the paper of a Chinese book is ruled; the rules run behind the frames from a heavy-over-fine head rule to a fine-over-heavy foot rule. The strip of all seventeen shots sits in the head. Every frame keeps 16:9 and its place and scale from `src/lib/guangzhou.ts`. No captions, names or numbers on any shot.
- **Movement**: a frame opens as it comes up the screen (the paper draws back from the top over 1.1 s while the picture settles from 114 %); the second frame of a row follows 120 ms after the first. One row plays at a time, its frames together, once, and the cut goes to the next row on screen; the pointer or keyboard focus takes the cut. The playhead is a 2 px cinnabar hairline under each running frame.
- **The seal**: 卅五毫米 (thirty-five millimetres) in reserve on a cinnabar square, turned 2 degrees, at the foot of the leaf where a painter signs. It and 广州 are the only Chinese text on the page.
- **The ask** closes the book in cinnabar with paper type; the next film is the shared part. **The viewer** is unchanged in behaviour (screening black, the strip as scrubber) with a brighter vermilion playhead.

## Current surface — 11 November 2026 (campaign pages)

A project may have a page of its own (`project-page.tsx` routes `jonk` and `pakken`); every other film keeps `project-film`. A client's page carries that client's own graphics, set with 35MM's type and grid (owner, 11 Nov: JØNK must keep its own style, "just proper, not cheap"; PUMA gets its logo, its own page and its own homepage section).

- **JØNK (`jonk-wall`)** supersedes the 10 November notes below where they differ. Ground is still petrol and ink with the green wedge. On it, JØNK's graphics from their videos: two stacked name tags (cream on green over green on yellow, the lower stepped left) as the hero's kicker; the name at 112-240 px with a .035 em green hard shadow; the montage tilted 3° with a keylined yellow price sticker for the count; chapter slates of a small yellow sticker number, the title (34-64 px, green shadow) and the count and running time on a green tag; and under each phone a menu line: name, dotted leader, running time in yellow where the price would be. Nothing is laid over a clip but the play disc. Phones swipe a rail up to 1000 px (56vw each), then five to a row. The homepage fan (`.jf`) keeps its captions over the picture.
- **PUMA, "Everybody wants a pair" (`pair-campaign`, `/work/pakken`)**: 35MM's two colours the other way round, paper ground and ink type, no accent. The campaign line is the layout. Hero: EVERYBODY / WANTS at a quarter of the measure per em (fills the width on every screen), and the film where the object of the sentence belongs. From 1000 x 620 px with motion allowed, the hero pins for 250svh and the film grows from a 16:9 slot after WANTS (cap height) to the whole screen while the line fades; the script only measures the slot and reports scroll, CSS does the rest. Phones, tablets, reduced motion and no script: the film stands under the line, full width, 16:9, never cropped. Then the pickup slip (the code and shop from the film's own notice, in display numerals) beside the chase loop, and ink cuts in on the seam for A PAIR. beside the box-opening loop, the play pill and PUMA's mark. Each loop plays the film from its own moment. The ask and next film are the shared parts (`FilmAsk`, `NextFilm`).
- **PUMA's mark** (`public/brand/puma.png`) is cut from the film's own end card and used as a CSS mask, so it takes the text colour. It appears in the page's meta row, at the end of the page and on the homepage band; nowhere else.
- **Homepage:** after the JØNK band, a paper band on the same seam (`PairFeature`): the mark, EVERYBODY WANTS A PAIR. and "Se kampanjen", with the film running off the left edge (full width under the line on phones).

## Current surface — 10 November 2026

- **A client's traits on a case (`jonk-wall.css`):** the JØNK wall stays in 35MM petrol and ink; JØNK shows only in accents sampled from their end cards (owner, 10 Nov: "not full colours screaming JØNK"). Their green `#05513e` is the wedge on the hero's seam and the ground of the chapter slates; their yellow `#f7c645` is only the price sticker, the slate numbers and the hover ring; display type gets their hard sticker shadow (.04–.05em, in green). The hero is petrol, the wall is ink with a 4 % dot grid (their shop windows), cut in on the seam, and the petrol ask cuts back in. No JØNK logo or typeface is reproduced.
- **The wall is a section per chapter** (owner, 11 Nov: a heading and its own section for each, no empty width). Each section: a hairline, JØNK's yellow number sticker, the title in display type with the green price shadow, the count; then one row of phones. The 20 clips are grouped five per chapter (Gulldressen and Intervjuet sit under Åpninger og events, being from the gold-suit event), so from 760 px every row is five equal phones filling the width; phones swipe a rail. Rows stop growing at 1640 px. Captions and discs scale with each phone's width (cqi). A test keeps the chapters equal. (A banner-in-the-row layout on 11 Nov was rejected as broken.)
- **Homepage:** after the programme, a petrol band cut on the seam top and bottom, JØNK's green wedge, JØNK in paper with the green sticker shadow, one line, "Se alle 20" (paper, green offset shadow) and a fan of five playing phones (a swipe rail on phones). It is the one place the homepage plays several previews at once.

## Current surface — 26 September 2026

- **Copy density:** a block is a display heading, at most one line of Instrument Sans at lead size (18–40 px, #dce2df) and an action. Process steps are a number, a name and one line beside their figure; figures have no captions; lists are short noun phrases on rules. The close opens with one question ("Har dere noe på gang?") at lead size above KONTAKT.
- **Studio (`studio-page`):** the page title and one lead line, the 35MM mark in 3D, then "Det vi lager" as four display links on rules. No film, no names and no pictures of people.
- **Contact lines:** the phone (paper) and the address (amber) in Instrument Sans at 25–44 px on the contact page; the same pair follows "Start et prosjekt" in the close, under a film's ask and at the foot of the menu.
- **Page order:** a project page is the title and facts, the screening, "Vil dere ha noe lignende?" with the three contact actions, the next film and the compact footer. The services index is the chapter index and four chapters (title, one line, link); the pipeline is gone. A service page is the title and lead, the lead film, "Det dere får", "Bak kulissene" (three figures), "Se også" and the other services, then the close.
- **Share cards:** the default card reads FILM. / REKLAME. / CGI. with the mark; a film's card is its own JPEG picture (public/media/social) under a dark gradient with the title, "Film- og VFX-studio" and the film's category and length.
- **Favicon:** "35" from the mark with no plate behind it: the mark is a clapperboard, so the top is opened 7° around its own hinge, and the hinge is amber. Ink on light tabs, paper on dark (`app/icon.svg`). Raster files can't switch scheme, so `favicon.ico` sits on an ink disc; `apple-icon.png` is full-bleed ink for iOS to mask.

## Current surface — 25 September 2026

- **Services mixer (`services-mixer`):** "Det vi lager" is a vision mixer, with a programme monitor (PGM tally, source, format, running timecode) and four source rows. Each source keeps its own picture grammar inside the monitor: Film letterboxed to 2.39:1, Kampanje as the 16:9 / 4:5 / 9:16 format family, Sosialt as a pillarboxed 9:16, and 3D og CGI as the lens at 4:5. Changes of source are straight cuts. On phones the monitor holds under the header and the row crossing the middle of the space below it is on air; on wider screens hover or focus cuts, and otherwise an amber hold line runs six seconds before the next source. It replaces both the services board and the separate CGI section.
- **Player (`player/screening`):** a near-black screening room (#030607) with the film in its own ratio. Two layouts, chosen from the screen and the film: *bars* when there is room around the picture (title and close above, a 4 px amber scrubber with buffer and time preview below, then a round paper play/pause, ±10 s, sound and fullscreen, then "Om filmen" and a "Neste film" card), *overlay* when the picture fills the screen (the same chrome over gradients, fading after 2.6 s of play). Fullscreen is the picture and its own controls only. The end card is "Se igjen", the next film and the ask in display type with an amber "Start et prosjekt". Sound starts with the press that opens a film.
- **Play buttons (`player/play-glyph`, `play.css`):** one filled triangle, centred in its box. `.play-disc` is a glass disc (blurred ink, 1 px paper ring, fills with paper on hover) at 52, 64 or 84 px; `.play-pill` is the paper action with an ink disc, the label and a runtime/sound meta. Both are spans inside the trigger.
- **Service figures (`illustrations/`):** the tools of one production per service, drawn as realistic interfaces with that film's own footage playing in them: a paper storyboard with marker panels drawn from the film (one red marker accent where the light is red), a camera monitor with frame lines, a live luma scope and meters, an NLE (program monitor, review panel, V1/A1 timeline with real clips, real waveform, red playhead), a brief document and key visual, an open-gate monitor with 16:9/4:5/9:16 guides and live reframes, a delivery window, a week planner (an agenda on phones), a phone with an app interface and measured safe area, and a vertical editor with exports and the next shoot. Each stage is 4:3 or 16:10 wide and a taller frame in a phone column, sized in cqi with pixel floors (9–13 px) for type. Tool colours are desaturated app colours: clip blue #3b6b8e, audio green #2c5b45, playhead #ff5a4a, markers amber.
- The 22 September "Film → CGI" and "Services board" entries below are superseded by the above.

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

## Graphic language — 23 September 2026

One set of film-production graphics runs through every page (`src/components/directors-cut/film-graphics.tsx` + `.css`):

- **FilmEdge**: a full-bleed strip of 35mm film edge (perforations drifting with the scroll, edge print: `35MM ▸ code · label · tail`). It marks chapter changes: homepage (02 credits, 03 CGI, 04 services), services index (01–05), `/work`, project pages (film, next film), service pages, and the top of every footer ("Slutt på rullen").
- **Viewfinder**: corner marks, optional thirds grid and a slate. Used on stills so they read as frames seen through the camera.
- **EditTimeline**: program monitor + one V1 track with the film's four decoded frames placed at their real timecodes; the playhead runs only when visible; each clip opens the film from that moment (`FilmTrigger start`).
- **ShotList / ShotFrame / RatioGuides / DeliverySheet / WeekRhythm / SafeZone**: the per-service process graphics. Stills carry shot size and subject from `src/lib/shot-notes.ts` (read from the picture, nothing inferred). Delivery sheet and week rhythm are labelled as examples.

Menu: opens on the current page's destination; on touch devices it rotates the previews every 3.6 s with a progress line. Work and Services have their own reels (`public/media/menu`, `scripts/encode-menu-reels.py`). The "reduce motion" toggle is gone; the OS setting is respected.

## Retained behaviour

- **Hero (Kryssfelt):** two real film planes meet at a diagonal seam under the supplied master mark; one field changes every eight seconds; scroll withdraws the mark. One caption line states what 35mm is.
- **Film programme (Klippet):** Pauserommet, Overhand and Operation Deichman with reversible diagonal wipes on a native sticky stage (>=901px wide, >=600px high); linear on phones, short screens, reduced motion and manual pause. Clip provenance: [KLIPPET-MEDIA.md](docs/KLIPPET-MEDIA.md).
- **Attention:** one ambient preview plays per attention field; menu and player suspend playback; hidden tabs pause.
- **Player:** the screening (see Current surface): sound from the press, true fullscreen, next film and the ask at the end; shared URLs (`?film=`) open paused; full films keep original colour and ratio and always play the full-resolution encode.
- **Archive:** server-rendered filters, search, list view and 24-item pagination; archive return position is restored.
- **Contact:** the phone (944 43 355), post@trettifem.no and a paper-coloured "Book et møte" button (Cal.com popup, dark theme) first, then a one-step form (phone required, email optional). "Send forespørsel" sends through Formspree and the form gives way to "Takk, den er sendt."; if it fails, the email draft and a copy of the message take its place. One line under the button links to the privacy notice.
- **Privacy (`legal-page.css`):** the studio page's petrol and type: a display title and the date, then six short sections on rules, the heading left from 900 px and one paragraph of at most 62ch beside it. The close ends with the company line in 12 px muted type and a "Personvern" link. Nothing is sent by the site. Header and every close carry a filled "Start et prosjekt" action.
- **Menu:** Splitt navigation (Work, Services, Studio, Contact) with language and Reduce motion controls.
- **Truth:** real footage only, native ratios, no invented clients, crew, years or results. The CGI cases (Objektiv, Parfyme, Grillz) are called studies, which is all the page says about them; no disclaimer lines. Process steps are drawn figures, not film stills.
