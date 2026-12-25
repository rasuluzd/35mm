# Temporary media sources

**Retired 2026-09-26.** The four studies below are no longer part of the site: no page renders them and `/work/<slug>` no longer resolves for them. The encodes stay in `public/media` and this record stays for provenance; delete both together if the files are ever removed.
Selected and licence-checked in the ChatGPT integrated browser, 11–12 September 2026. These are website motion studies, not 35MM commissions.

## Licence
[Pexels licence](https://www.pexels.com/license/): free website use and modification are allowed. Attribution is included even though not required. The models and creators are not represented as endorsing 35MM. Source logos/signage belong to the photographed scene. Stock is never used as the 35MM trademark.

| Study / replacement slot | Creator | Source page | Original file |
| --- | --- | --- | --- |
| Off duty — streetwear, opening, work film | PNW Production | [Man posing and looking at the camera](https://www.pexels.com/video/man-posing-and-looking-at-the-camera-7326111/) | [7326111-hd_1920_1080_24fps.mp4](https://videos.pexels.com/video-files/7326111/7326111-hd_1920_1080_24fps.mp4) |
| Full court — movement, opening, work film | Tima Miroshnichenko | [Man dribbling a ball on a basketball court](https://www.pexels.com/video/man-dribbling-a-ball-on-a-basketball-court-5586538/) | [5586538-uhd_1440_2560_25fps.mp4](https://videos.pexels.com/video-files/5586538/5586538-uhd_1440_2560_25fps.mp4) |
| Night shift — environmental wide, work film | Huu Huynh | [A street with cars driving under a bridge at night](https://www.pexels.com/video/a-street-with-cars-driving-under-a-bridge-at-night-17440181/) | [17440181-uhd_2560_1440_60fps.mp4](https://videos.pexels.com/video-files/17440181/17440181-uhd_2560_1440_60fps.mp4) |
| Between rounds — quiet portrait, studio, opening, work film | KoolShooters | [A man sitting on the corner of a boxing ring after removing his punching gloves](https://www.pexels.com/video/a-man-sitting-on-the-corner-of-a-boxing-ring-after-removing-his-punching-gloves-9944596/) | [9944596-uhd_2560_1440_24fps.mp4](https://videos.pexels.com/video-files/9944596/9944596-uhd_2560_1440_24fps.mp4) |

The exact MP4 URLs were exposed in each source page's public Edit in Canva link. Browser asset bundling failed in this environment; PowerShell downloaded those observed public URLs as file transfers. All source browsing and visual inspection used the integrated browser. No social-reference footage was ripped.

## Encodes
Files: public/media; keys: street, court, night, boxer.

- KEY.mp4: silent H.264, 24fps, CRF25, fast-start; 1280px landscape or 720px portrait.
- KEY-mobile.mp4: 540px-wide 9:16 encode. Landscape crops centre on the subject; the boxer uses a slightly left-of-centre crop.
- KEY.webp / KEY-mobile.webp: matching posters.
- KEY-detail.webp / KEY-last.webp: distinct frames from each source.
- KEY-social.jpg: 1200 × 630 extract for local OpenGraph rendering.
- Street uses 0–5s. Court and night use 0–9s. Boxer uses 19–28s, where he rests against the ring.
- Total delivery media is approximately 8MB across all desktop/mobile loops and posters. Each visitor loads only active visible loops.
- Rebuild with python scripts/encode-media.py; optional keys limit a rebuild, e.g. python scripts/encode-media.py boxer.
- Large originals remain in ignored tmp/media. Retired temporary assets remain in ignored tmp/retired-media, outside public.

Machine-readable attribution and asset hashes: assets/media-provenance.json. Raster metadata also carries the source origin. Existing generated stills and their original prompts are retained under assets/previous-direction and assets/image-provenance.json, not rendered by this site.

## Replace with final films
Update src/lib/projects.ts. Supply each film's hero/mobile files, posters, stills, approved title, client, director, year and credits. Set study false and media status final only when cleared. Optional alternate cuts, captions and BTS slots already exist. Empty slots do not render. Do not relabel the temporary source creators as 35MM crew.

## Fonts
Barlow and Barlow Condensed by Jeremy Tribby, obtained from @fontsource/barlow and @fontsource/barlow-condensed v5.3.0. Self-hosted files live in src/app/fonts. Barlow-OFL.txt contains the SIL Open Font License. WOFF2 serves the website; WOFF serves the server-rendered social image.

The credit at the foot of every page (src/app/fonts/credit-400.woff2, named "35MM Credit") is a subset of Mona Sans 2.000 Regular by GitHub and the Mona Sans Project Authors: Latin letters, digits and punctuation. "Mona" is a reserved name, so the changed file carries another. Mona-Sans-OFL.txt contains the SIL Open Font License.
