# Klippet: selected preview footage

> **25 December 2026:** this is the record of the first edits, from September. The homepage's three films are now Pauserommet, Overhand and Ilden puster liv, standing in one picture as `<id>-strip` loops (`scripts/encode-klippet.py`). The `pauserommet` and `megamo` loops below are no longer on the site; `hoang` is still in the folder but no page uses it. The rest of `public/media/klippet` is cut by `encode-work-split.py` (`split-*`), `encode-service-cards.py` (`*-card`, `*-feed`, `the-team-campaign`, `savastan-scene`) and `encode-services-stage.py` (`services-*`), and every loop is recorded in `public/media/klippet/provenance.json`.

Date: 2026-09-22. These are short, silent delivery edits of footage already supplied for 35mm. No synthetic imagery, invented production, recolouring, or retiming is added. Original source files remain unchanged. The current selection is **Pauserommet → Overhand → Operation Deichman**. The user rejected Helt texyy for this homepage sequence; its files remain historical assets, not the selected third film.

## Edit decisions

| Work | Original source file | In / out | Length | Output | Poster source time |
| --- | --- | --- | --- | --- | --- |
| Pauserommet | `uten tekst pr.mp4` | 57.000–64.000 s | 7.000 s | 1280 × 540, 64:27 | 58.350 s |
| Overhand | `megamo megamo4.mp4` | 13.875–18.875 s | 5.000 s | 1280 × 884, approximately 391:270 | 14.500 s |
| Operation Deichman | `hoang.mp4` | 0.250–8.500 s | 8.250 s | 1280 × 884, approximately 391:270 | 0.600 s |

The source directory is the existing, explicitly configured `Downloads/35mm_material`. Native full-film deliveries in `public/media/films` were inspected for shot selection; final previews were encoded directly from the supplied source masters to avoid another generation of compression.

Pauserommet is the quieter opening: a fixed wide wall, a pedestrian and a passing group. The chosen interval begins and ends on the empty wall, making a restrained looping return possible. The full film's opening credit and closing title are excluded.

Overhand introduces a change of energy and scale: a closer boxer portrait, red-gloved sparring and shadowboxing. The original editorial cuts are retained. The preview ends before the apparel-back closeup and does not include the film's black title card. This is a deliberately cut loop, not a fabricated seamless action cycle.

Operation Deichman closes on architecture and portraiture: the overhead escalator composition, a full portrait beside mint-lit windows, a closer moving escalator shot and a window portrait. This continues the hero's diagonal image language through actual photographed architecture. The selected edit ends before the next source shot, and excludes the long black source tail. It returns with a deliberate editorial cut, not a fabricated seamless loop. The source is landscape; preserve its 391:270 composition instead of inheriting the removed burger's 9:16 aperture.

The previous Helt texyy delivery was 7.500–13.250 s, 5.750 s total, with poster at 8.280 s and 720 × 1280 output. Its files and earlier contact sheets remain available as historical evidence only.

## Names, captions and selection evidence

| Public title | Recommended Norwegian caption | Recommended English caption | Evidence |
| --- | --- | --- | --- |
| Pauserommet | Kortfilm | Short film | The source closing title reads PAUSEROMMET; `docs/DDV-VIEWING-LOG.md` also links the published Pauserommet reel. |
| Overhand | Sport og bekledning | Sport and apparel | OVERHAND appears on the apparel and source closing card. Do not expose `megamo megamo4` as the work title. |
| Operation Deichman | Portrettfilm på Deichman | Portrait film at Deichman | The existing first-party viewing log, reviewed 2026-09-10, identifies the published reel as Operation Deichman and records performer handle `@hoanglarsen`: https://www.instagram.com/directorddv/reel/DbI8uU1McDp/ . |

The title and performer provenance for Operation Deichman comes from the existing project research, not an inference from the `hoang.mp4` export filename. A fresh web fetch of the Instagram source on 2026-09-22 was throttled, so it did not add independent verification. Keep public-facing credits limited to confirmed information; neither a location nor visible branding proves a client commission. In particular, the existing log notes that the full Overhand public post credits Mike Tyson footage to OverhandCL; do not claim sole authorship of every frame of that complete film.

The replacement selection was checked against the existing source contact sheets for Operation Deichman, Grillz, Spiller for å vinne, Lokern, Tokyo, Oslo, Brødre, Dårlig taper and all four shots grouped into Japan. Pauserommet and Overhand had already received dense frame review for this sequence. The current hero's Ilden, The team and Solstreif remain reserved for the hero. Operation Deichman wins here because its cool daylight, controlled portraiture and architectural geometry add a new register after street narrative and boxing. Grillz is strong product footage but its isolated pink/metal composition feels less continuous here. The other night films repeat the hero's darkness and often carry baked subtitles; the city/travel films provide less concentrated character presence.

## Assets

- `/media/klippet/pauserommet.mp4` and `/media/klippet/pauserommet.webp`
- `/media/klippet/megamo.mp4` and `/media/klippet/megamo.webp`
- `/media/klippet/hoang.mp4` and `/media/klippet/hoang.webp`

The full-film player should continue using the existing full-film assets. These clips are for the silent scroll preview only.

## Encoding and framing

2026-09-26: `scripts/encode-klippet.py` writes every loop at its master's constant frame rate (24, 24000/1001 or 25) as H.264 High level 4.0. The earlier cuts carried no frame rate. x264 read their microsecond time base as a million frames a second and labelled them level 6.2, and the last frame had no duration. Chrome played them, but iPhones could not decode them, so the hero stepped through its posters and the programme stayed on stills. `tests/site-content.test.mjs` now checks every MP4 on the site for level 4.1 or lower and for frames that have a duration.

H.264 (`libx264`, slow preset, CRF 23), 24 fps, `yuv420p`, no audio stream, fast-start MP4. Longest edge at most 1280 px, with even output dimensions. WebP posters use quality 86. Current video payloads are approximately 0.95 MB, 1.56 MB and 1.48 MB respectively (decimal MB).

Only Pauserommet's already verified, fixed black bars are removed using the existing pipeline crop `3840:1620:0:270`. Its active composition is unchanged. Overhand and Operation Deichman retain the full original image. Their minor ratio rounding is required for even H.264 dimensions.

## Verification evidence

`docs/klippet-media-evidence` contains broad and refined contact sheets, plus `edits.json` with precise edit decisions, output sizes and SHA-256 hashes for both sources and encoded MP4s. Each encoded file was checked for dimensions, duration, 24 fps video, absence of audio and complete decode. The posters and output endpoint contact sheets were visually inspected. The replacement has a 16-frame source review (`hoang-source-review.jpg`) and an eight-frame final export review (`hoang-encoded-review.jpg`). A first 8.5-second candidate was shortened by 0.25 s because endpoint review caught the start of the next source shot; the final duration is 8.25 s.

No claim of a shot-matched transition between projects is made. Their authored relationship is a change in pacing, scale and subject: street ensemble → sport → architectural portrait.
