---
name: 35MM
description: Retained Kryssfelt hero and Klippet film programme, extended with an editing-grammar system: services mixer, CGI reel and studies, editorial archive, film-like project pages and a shared shell with diagonal page cuts. Petrol/silver, Barlow Condensed and Instrument Sans.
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

## Current surface — 26 September 2026

- **Copy density:** a block is a display heading, at most one line of Instrument Sans at lead size (18–40 px, #dce2df) and an action. Process steps are a number, a name and one line beside their figure; figures have no captions; lists are short noun phrases on rules. The close opens with one question ("Har dere noe på gang?") at lead size above KONTAKT.
- **Studio (`studio-page`):** the page title and one lead line; "Folka bak 35MM" on petrol, a cast list on phones (4:5 portrait at 42 % beside the name in display type, rules between) and three portraits side by side from 700 px; until a portrait is set, the frame is #172226 with the 35MM diagonal as a hairline and the initials in #2f4447; then "Det vi lager" as four display links on rules. No film and no Unbounded on the page.
- **Contact lines:** the phone (paper) and the address (amber) in Instrument Sans at 25–44 px on the contact page; the same pair follows "Start et prosjekt" in the close, under a film's ask and at the foot of the menu.
- **Page order:** a project page is the title and facts, the screening, "Vil dere ha noe lignende?" with the three contact actions, the next film and the compact footer. The services index is the chapter index and four chapters (title, one line, link); the pipeline is gone. A service page is the title and lead, the lead film, "Det dere får", "Bak kulissene" (three figures), "Se også" and the other services, then the close.
- **Share cards:** the default card reads FILM. / REKLAME. / CGI. with the mark; a film's card is its own JPEG picture (public/media/social) under a dark gradient with the title, "Film- og VFX-studio" and the film's category and length.
- **Favicon:** "35" from the mark with no plate behind it: the mark is a clapperboard, so the top is opened 7° around its own hinge, and the hinge is amber. Ink on light tabs, paper on dark (`app/icon.svg`). Raster files can't switch scheme, so `favicon.ico` sits on an ink disc; `apple-icon.png` is full-bleed ink for iOS to mask.

## Current surface — 25 September 2026

- **Services mixer (`services-mixer`):** "Det vi lager" is a vision mixer, with a programme monitor (PGM tally, source, format, running timecode) and four source rows. Each source keeps its own picture grammar inside the monitor: Film letterboxed to 2.39:1, Kampanje as the 16:9 / 4:5 / 9:16 format family, Sosialt as a pillarboxed 9:16, and 3D og CGI as the reel at 4:5. Changes of source are straight cuts. On phones the monitor holds under the header and the row crossing the middle of the space below it is on air; on wider screens hover or focus cuts, and otherwise an amber hold line runs six seconds before the next source. It replaces both the services board and the separate CGI section.
- **CGI (`cgi-media`, `lib/cgi.ts`):** everything is 4:5 video; the only stills are frame-0 posters. The reel is six 4 s shots in one file, so each change of shot is a cut in the picture. Its index fills as each shot plays and jumps to a shot when pressed. Study breakdowns cut model → light → final (no seam wipes), and the stage buttons show progress and jump.
- **3D page:** a poster-like hero (back link at the top, outline title and copy low, the reel beside it; on phones the reel comes right after the title), then the three studies alternating sides (number, title and one line beside the breakdown loop), and "Brukes til" as four short rules. (Since 26 September: no "Slik jobber vi", "Leveres som" or separate ask.)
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
- **Truth:** real footage only, native ratios, no invented clients, crew, years or results. The CGI cases (Produkt, Logo, Miljø) are called studies, which is all the page says about them; no disclaimer lines. Process steps are drawn figures, not film stills.
