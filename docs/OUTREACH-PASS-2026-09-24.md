# Outreach pass: copy, CTAs, still frames and new CGI

Date: 2026-09-24. The site is used for cold calling and outreach from the next day, mostly opened on phones. The user asked for unclear copy and weak CTAs to be fixed, for the still frames placed around the site to be replaced with something original, and for the CGI (a film cartridge composited into a Pauserommet frame) to be replaced with cleaner work shown as cases. The new CGI was built live in Blender over the Blender MCP socket (port 9876). Kryssfelt hero and the Klippet programme are unchanged.

## Conversion

- **Header:** the header action is now a filled "Start et prosjekt" button on every page, including phones.
- **Hero line:** "Film, reklame og CGI for merkevarer, byråer og artister." The offer is stated before the studio label.
- **Close (every page):** a clear lead ("En lansering, en kampanje eller innhold på gang? …uforpliktende prat."), the large KONTAKT word, then a filled "Start et prosjekt" button, the email and, when configured, a phone number.
- **Project pages:** the "Inne i filmen" frame strip is replaced by "Vil dere ha noe lignende?" with a button that opens the form with the service preselected and the film named in the message (`/contact?type=…&ref=<film>`).
- **Service pages:** each ends with its own ask (the service's `contact` line from `services.ts`, which was previously unused) and a button carrying the service type.
- **Contact form:** one step. Name, email, optional phone ("hvis dere heller vil bli ringt") and a few sentences; everything else is folded under "Gi oss litt kontekst". "Send forespørsel" opens the visitor's email app with the enquiry filled in. The fallback panel says plainly that it has opened in their email app and offers copy/download. Nothing claims the enquiry was delivered.
- **Phone:** `NEXT_PUBLIC_CONTACT_PHONE` shows a tap-to-call number on the contact page and in the close. No number was supplied, so nothing is shown until it is set.

## Copy

- "Åpne arkivet" → "Se alle filmene"; the archive filter "Stemning" (the Japan visual essay) → "Reise".
- The services index CGI chapter and the 3D page are rewritten around what 3D is used for (products without a shoot, logos, sets that don't exist, CGI in footage).

## Still frames replaced

- Service process steps no longer use decoded frames with timecodes. Each step has a drawn, animated figure (`figures.tsx`): storyboard, camera on set, edit timeline, brief → key image, one subject in 16:9/4:5/9:16, a week of posts from one shoot, a phone with platform safe zones. They animate only while on screen and stop for reduced motion.
- Project pages drop the frame timeline. Studio shows the Operation Deichman loop instead of a frame. The Film tile rests on the artist on the stairs from Spiller for å vinne, not the car.
- `EditTimeline`, `ShotList`, `ShotFrame`, `RatioGuides`, `WeekRhythm`, `SafeZone`, `film-frames.ts` and `shot-notes.ts` are removed.

## CGI cases

The Pauserommet cartridge study, its component and its media are retired. The replacement is three clean studio studies, each an 8 s loop at 864×1080 that runs **Modell → Lys → Ferdig** with the site's diagonal seam between passes:

| Case | What it shows |
| --- | --- |
| Produkt | A lathed 330 ml can in lacquered petrol with the 35MM mark in bare metal, turning on a plinth |
| Logo | The supplied 35MM mark as brushed metal on a reflective floor, a strip light sweeping across it |
| Miljø | A plaster hall with four arches; the sun swings through them and the light travels across the floor |

- Scenes: `assets/cgi-cases/common.py`, `product.py`, `logo.py`, `space.py` (run inside Blender), saved to `cgi-cases.blend`.
- Render: `render-all.cmd` → `render_case.py` (Cycles/OptiX, 64 samples, final/clay/wire passes).
- Packaging: `package.py` composites the breakdown and encodes `public/media/cgi-cases/` with a manifest of hashes.
- On the site: `cgi-cases.tsx`, on the homepage ("Laget i 3D."), on the services index and on /services/3d-modellering. On phones the three cases swipe sideways, one at a time. The stage buttons jump to that pass. Each is labelled "Egne studier laget i Blender. Ikke kundeprosjekter."
- The services board 3D tile uses the Miljø study (wireframe at rest, final render when live).

## Pass 2 (2026-09-25)

Owner feedback on pass 1:
- The drawn SVG figures were too dry and looked amateur. Make much better illustrations, not photoreal renders.
- The Blender ideas were good, but they should be far more realistic, with a better can design.
- Rename the weakly named films.
- Replace the Operation Deichman structure on the homepage with Ilden puster liv.
- Improve how the three films read when scrolling on a phone.
- Check the work page structure.
- Remove the film-strip ("rull") section dividers.

The work ran as one orchestrated workflow with nine tracks. Each track went through build → independent art-director critique → revise, twice.

- **Dividers:** `FilmEdge` and the old graphics module are removed.
- **Illustrations (`src/components/directors-cut/illustrations/`):** a shared base (`base.tsx/css`: container-query stage, grain, tokens) plus three sets.
  - Film: storyboard board, on-set monitor with running timecode and scopes, NLE timeline.
  - Kampanje: brief to key visual, format crops with outputs, a delivery tool.
  - Sosialt: content calendar, phone safe zones, vertical edit with the next shoot.
  - Imagery comes only from the studio's CGI renders.
- **Programme:** Pauserommet, Overhand, Ilden puster liv. On phones each film is a full-screen screening (counter, title, line, "Spill filmen", "Om prosjektet"), with diagonal handoffs through CSS scroll-driven animation and a plain fallback. The hero now rotates Døgnåpent (Tokyo, slowed by frame interpolation to hold its shots), Dør til dør and Avreise. `scripts/encode-klippet.py` recuts every programme and hero loop and checks each poster against frame 0 (`public/media/klippet/provenance.json`).
- **Work:** one-row category chips with counts, compact search and list toggle, full-width films in native ratio with solid captions, and a filtered/empty state with a way back. It is ordered strongest first (Ilden puster liv, Dør til dør, Avreise, Overhand, Iskaldt …).
- **Names:** Dør til dør (the-team), Svarte hansker (texyy), Avreise (solstreif), Iskaldt (jewels), Stille passasjer (passages), Døgnåpent (tokyo), Øyekontakt (oslo). Ids and URLs are unchanged, and metadata titles use natural casing.
- **CGI:**
  - The can has a new designed label (HTML → texture, `product_label.mjs`), accurate lid, tab, rivet and seams, condensation and two run-off drips.
  - The logo is machined metal with real bevels, micro-scratches and a honed floor.
  - The arcade has volumetric shafts, plaster, terrazzo, a bronze sphere and a travertine plinth.
  - The wire pass now draws modelled edges as tubes instead of render triangulation.
  - All three scenes were built in the live Blender over MCP, saved to `cgi-cases.blend` and rendered at 1080×1350.

## Pass 3 (2026-09-25): performance, services, 3D page

Owner request: raise the Lighthouse score without notably changing the experience. Then organise the 3D part as one of the services rather than its own section, and show the whole service section more creatively. Then redo the 3D page so each case is shown better and the work is explained, with no still images and more videos in the hero, and no sliding when the next video comes up.

### Performance

The owner's report came from `next dev`, which ships unminified code and dev tooling. Every number below is Lighthouse 13.5 on a production build (`next build` + `next start`), median of 3–5 runs.

| Page | Mobile before → after | Desktop before → after |
| --- | --- | --- |
| / | 75 → 89 (LCP 7.1 s → 3.8 s) | 96 → 98–99 |
| /services/3d-modellering | — → 92–96 | — → 100 |
| /services | — → 93 | — → 100 |

What changed, all invisible:
- **Fonts:** the 255 KB variable Unbounded was preloaded on every page, but only the studio statement uses it. That text now uses a 23 KB static subset (weight 350, Latin; `public/fonts/unbounded-350-latin.woff2`) that only /studio preloads, with next/font's own fallback metrics. The unused Instrument Serif is removed. Instrument Sans and Barlow ship as woff2 (identical outlines and metrics; the .woff stays for next/og).
- **CSS:** rules whose classes appear nowhere in the source are removed, about 36 % of the stylesheet source, from earlier experiments. Computed styles were compared element by element on 13 routes × 2 viewports × reduced/full motion, plus the open menu; the only difference was the studio statement's font family name.
- **Images:** the hidden legacy menu image and the credit roll's monitor are lazy. Programme posters are left out of the server HTML and requested after hydration (`MotionMedia deferPoster`). The old CGI section's `<video poster>` images (eager whatever their position) are gone. Only the hero's main plane asks for high fetch priority.
- **JavaScript:** GSAP and ScrollTrigger load on demand (`scroll-motion.ts`). /services and the 3D page no longer load the service pages' illustrations (`services-parts` + one module per route).
- Tried and dropped: `experimental.inlineCss` (same score, 90 KB larger HTML, because the styles also go into the RSC payload).

### Services on the homepage

`services-mixer` replaces the services board and the separate "Laget i 3D." section. There is one programme monitor, and four sources (Film, Kampanje, Sosialt, 3D og CGI), each in its own picture grammar. Changes of source are straight cuts. Phones scroll the sources past the held monitor; wide screens cut on hover and otherwise hold each source six seconds. The films shown are unchanged (Spiller for å vinne, Iskaldt, Svarte hansker); the 3D source is the reel.

### The 3D page

- **Hero reel:** six 4 s shots in one file, so each change of shot is a straight cut in the picture: product loop, arcade drift, logo sweep, can macro, arcade loop, machined-mark detail. Three are new camera moves (`assets/cgi-cases/hero_cameras.py`), built in the live Blender over MCP, saved to `cgi-hero.blend` and rendered headless (`render-hero.cmd` → `render_shot.py`, 64 samples, 1080×1350). A shot index fills as it plays and jumps on press.
- **Studies:** each breakdown loop now cuts model → light → final (the seam wipes are gone). Stage buttons follow the picture and jump. The copy says what was built (from product.py, logo.py and space.py), what it is used for, and that these are the studio's own studies, not client work.
- **Also:** how we work (five steps), uses, formats and the ask. There are no still images; the posters are the videos' own first frames, checked by `package.py`.
- `/services` shows the reel in its CGI chapter instead of the sliding cards.
- The old final-only loops and the wire/clay stills moved to `tmp/retired-media/cgi-cases/`.

## Pass 4 (2026-09-25): hero

Owner request: no animation when the next hero film comes in, five films instead of the same three, the best ones, audited for the half-screen planes.

- **Straight cuts:** the diagonal clip-path wipe (`kf-film-cut`) is gone. The incoming film mounts underneath the one it replaces, and the old one is removed the moment the new one is playing (capped at 2.5 s if autoplay is refused), so no loading poster ever shows.
- **Five films:** Døgnåpent, Dør til dør, Avreise, Operation Deichman, Dårlig taper. Every 8 s the plane that has held its film longest takes the next film in the queue, so each film appears in both planes over the cycle, and all five come round in 40 s. (The 8 s timer is replaced in pass 5.)
- **Audit:** on wide screens each plane shows about a 1:1 window from the middle of the frame (roughly source x 0.23–0.81 for 16:9); on phones the planes are portrait. Kept out: Øyekontakt (brand posters, including a Haaland eyewear ad), Lokern (mostly black at half size), Brødre (motion blur), Stille passasjer (overlaps Tokyo), and every film already placed on the homepage.
- **Hero edits:** `scripts/encode-klippet.py` cuts `<id>-hero` and `<id>-hero-mobile` (720×1080 portrait reframes of the same shots) for the four new films, using only shots with the subject mid-frame and no subtitles, title cards or end slates. They play in real time; only Tokyo is retimed.

## Pass 5 (2026-09-25): no repeats in the hero, one play button

Owner request: a hero film must not loop back to back. The play buttons should fit: some were oval, some odd, and the triangle was not centred.

### Hero: each film plays once
- A film plays from its first frame to its last and is then cut; it never restarts in place. The timing comes from the videos themselves: each frame the hero reads how much of each plane's film is left.
- The next film loads underneath 3 s before its cut, holding its first frame (`MotionMedia cue`), and starts on the cut. The finished film covers it until the new one is moving (about 20–30 ms in testing; at most 2.5 s). Hero videos have `loop` off and are never restarted from their last frame.
- One plane changes at a time: if both films would end within 1.6 s of each other, the one due first is cut early. With the current lengths (5.4–7.4 s) that never happens; a plane changes on average every 3.4 s (2.0–5.0 s apart), instead of every 8 s. Each film is on screen once per turn, for its own length.
- If autoplay is refused (for example iOS Low Power Mode), the planes step through the posters, one about every 8 s.
- The logic is in `src/lib/opening-reel.ts`. `tests/opening-reel.test.mjs` runs it for an hour of simulated time with the real edit lengths and checks four things: no film runs past its end, cuts are at least 1.6 s apart, no film is in two layers at once, and every film comes round in order.
- Checked in headless Chrome at 1440×900 and 390×844, and in these cases: steady running, autoplay refused, scrolling away and back, the player open for 5 s, and reduced motion. There were no restarts and no blank frames.
- After 12 s off screen, the videos unload as before, so a visitor who comes back sees the current film start again from its first frame.

### Play buttons
- Measured before (centre of the triangle vs centre of its disc): the programme, project pages, service examples and the player's centre disc were 2 px right of centre. Each added its own `margin-left` on top of a glyph that is already centred. The play button beside the lead film on the Film, Kampanje and Sosialt pages was 33×52 px, an oval with the triangle 2 px left of centre. Two rules caused it: `.sd-hero-caption a` (`width: fit-content`) also matched the play link, and `.dc-film-trigger > svg` added `margin-right: 8px`.
- `PlayGlyph` is drawn centred: its centroid (12.19) and the centre of the circle through its three corners (11.86) are within 0.2 of the 24-unit box's centre. Nothing adds an offset to it.
- There is one round button, `PlayDisc` (`player/play-glyph.tsx`, `.play-disc` in `player/play.css`): 52, 64 or 84 px, or any size through `--disc`. It carries the look, hover and focus. The programme's cinema button, the project page button, the service examples and the player's centre use it. Their own copies of the circle are removed.
- The programme's phone action "Spill filmen · 1:15" puts the triangle in the pill's dark disc, inset evenly on three sides (9 px at 52 px, 7 px at 44 px).
- After: every play triangle on every route and in the player is 0.1–0.2 px from centre, and every disc is a circle.
- The unused `Play` icon in `icons.tsx` (a second, uncentred triangle) is removed.
- The service pages, the player and the shell are now another session's work, so the split is recorded here. The service hero caption now uses a play pill from that session, and it measures centred.

## Pass 6 (2026-09-25): the player and the service figures

Owner request: a more premium, clean player that works well on phones, real fullscreen, sound on when play is pressed, all play buttons fixed; the service cards (the process figures) showed random pictures and should instead show, practically and realistically, what each service delivers, with a video editor that actually plays a cut. Run alongside Pass 4–5 in a second session; the split of files was agreed between the sessions (this session: player, shell, service pages and figures; the other: hero, programme and project-page buttons).

### Player
- `src/components/player/screening.tsx` replaces both earlier dialogs (the shell's player in `shared.tsx` and `film-player.tsx` on the licensed studies). The old `.dc-player*` and `.film-dialog*` rules (about 12 KB in six stylesheets) are removed; nothing else in those files changed.
- Sound: every step from the press to `play()` runs inside the press, so the film starts with sound. If the browser still refuses, it plays muted with a "Trykk for lyd" button. Tested in headless Chrome with the real autoplay policy (no override flag) and real input events: phone, landscape phone and desktop all start unmuted.
- Fullscreen: the picture's own stage goes fullscreen (not the page or the dialog chrome); on phones the orientation is locked to the film's (landscape for landscape films) where the browser allows it; iPhone falls back to the system player (`webkitEnterFullscreen`). Escape leaves fullscreen before it closes the film.
- Layout from the screen and the film's ratio: controls below the picture when there is room (portrait phones, scope films), over it otherwise, fading after 2.6 s of play (4.2 s the first time). Scrubber with buffer and time preview, ±10 s, double-tap to skip on touch, keys (space/K, F, M, arrows, J/L).
- End card: "Se igjen", the next film (in the site's own order), and "Vil dere ha noe lignende? Start et prosjekt" to `/contact?type=<service>&ref=<film>`.
- Films always play the full-resolution encode: the `-full-mobile` files are 960 px wide and too soft in fullscreen.

### Service figures
- One production per service, followed through three tools with its own footage, cut from the source masters by `scripts/encode-process-media.py` (cut points measured on the master, waveforms from the real soundtrack, posters checked against frame 0; `public/media/process/provenance.json`, checked by `tests/site-content.test.mjs`). About 4.3 MB in all, loaded per figure: pictures once a figure is within 1.5 screens, footage when it is on screen.
- Film (Pauserommet, the handover scene at 24.1–40.3 s): a storyboard whose four panels are drawn from the scene's frames (difference-of-Gaussians ink, three marker values, hatching, a red marker where the light is red), captioned as drawn from the film; the camera monitor on the scene's last take, with a live luma waveform read from the picture, audio meters driven by the film's own sound and a clock that runs on across takes; an NLE that plays the scene as it is cut in the film (seven clips at their real lengths, the real waveform, a playhead you can drag, review comments that light up as the playhead passes them, sound on request).
- Kampanje (Overhand): a brief whose message is the line printed on the garment ("Heavy hands only."), next to the key visual (a slowed push-in on that print); one open-gate (1.44:1) take with 16:9, 4:5 and 9:16 frame lines and the three versions cut live from the playing take; a delivery window (ProRes main film, two H.264 cutdowns, stills, sizes computed from the codecs).
- Sosialt (Svarte hansker): a week planned from one shoot day (a week grid on wide screens, an agenda on phones); the film in a phone under a short-video interface with its safe area measured (no invented likes or views; a neutral account name); the 18-second cut playing in a vertical editor (nine clips at their real lengths, the poster graphic at the end, the real waveform, exports for the week's three placements, the next shoot).
- Service pages: the lead film has a "Spill filmen · runtime · sound" pill, and the second example is a live preview instead of a still. The service previews on `/`, `/services` and the service pages carry `data-film-id` again, so `scripts/site-content-audit.mjs` matches the content register on those routes (the audit's `/work` checks still predate the current archive and fail there).
- Lighthouse, production build, mobile, median of three: /services/film 90 (86 before the figures' pictures were deferred), /services/kampanje 93, /services/sosialt 95, / 90, /services 92.

## Pass 7 (2026-09-26): copy, disclaimers and the studio page

Owner request: remove all signs of AI-written and explanatory text, remove every test disclaimer, make the site cool and selling with little text, clean up the studio page (out of place, did not show who is behind 35MM, statement not readable) and stop leaning on Syntax.

- Copy cut to a heading, one line and an action per block across the homepage, services, service pages, 3D, project pages, contact and the close. The removed and rewritten lines are listed in PRODUCT.md (Current implementation, September 26).
- Disclaimers removed; the unlisted Pexels studies retired; Syntax only in the structured data.
- Studio page rebuilt in the service pages' system: title and one lead line, "Folka bak 35MM" (Khamzat Dudaev, Rasul Uzdijev, Gunder Rollufson; initials until portraits arrive), "Det vi lager". The Unbounded statement and its preload are gone. The menu's Studio tile shows the CGI reel instead of a film subject.
- Contact: post@trettifem.no (film@35mm.no pointed at another company's domain with no mail server) and 944 43 355 everywhere the site asks for contact.
- Film link previews answered 500 on the live site (next/og cannot draw WebP posters). They now use JPEGs from `scripts/social-images.mjs`, and the preview route bundles 15 small pictures instead of all of `public/`.

## Not done / needs input

- Portraits for the studio page (Khamzat Dudaev, Rasul Uzdijev, Gunder Rollufson) and, if wanted, their roles.
- Enquiries still go through the visitor's email app. Server-side delivery (e.g. a form service) would remove that step but needs an account and a key.
- Client credits remain unsupplied and are not shown.
- Every route renders dynamically because the language comes from a cookie. On Vercel that means a server render per request, in one region, for every visitor. Serving static pages per language (a proxy rewrite to a `[lang]` segment) or pinning the function region near Norway would cut time to first byte for real visitors. It is not done: it changes the routing and deployment.
