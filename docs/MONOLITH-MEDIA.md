# Media workflow for Monolith

## Curation
All 17 source files have been reviewed. See `assets/footage-audit/EDITORIAL-AUDIT.md` for descriptions, exact ranges and composition restrictions. The homepage is an authored sequence, independent of catalog length; adding a file never automatically appends a homepage card.

1. Put the original in `Downloads/35mm_material` or pass a source directory.
2. Add a manifest record to `scripts/monolith-media.json`: stable ID, exact source filename, preview start/length, poster/detail timestamps and portrait flag. A montage uses `segments` with explicit source ranges. Its poster is sampled from the first source and its detail from the final source.
3. Run `python scripts/encode-monolith.py [source-directory] [optional-id]`. `--previews-only` and `--full-only` limit the stage. Requires imageio-ffmpeg. Source and edit fingerprints invalidate stale files; unchanged full exports are retained when only a preview edit changes. Originals are read only.
4. Add or revise `src/lib/original-films.ts` with the actual aspect ratio and precise descriptions of selected preview/detail imagery. Add Norwegian translations in `src/lib/language.ts`.
5. Deliberately place work in the homepage when it benefits the edit. Set archive feature order and related work independently. Add approved client/crew/year data only when supplied.

## Native composition
Only the food source is 9:16. Preserve 391:270, 5:4 and 16:9 elsewhere. Pauserommet alone has confirmed baked black bars removed with `crop=3840:1620:0:270`, giving 64:27. No subject crop, reframing, speed change or invented shot.

## Deliveries
- `id.mp4` / `id-mobile.mp4`: short silent previews, 24fps, desktop/mobile dimensions.
- `id-full.mp4` / `id-full-mobile.mp4`: complete edits with source soundtrack; fetched after explicit playback.
- `id.webp` / `id-mobile.webp` / `id-detail.webp`: sampled, intentional stills.
- `passages`: four supplied travel shots assembled into a silent 345-frame montage (14.38s at 24fps).
- `the-team-opening`: an optional additional silent street excerpt; no duplicate full export.
- `provenance.json`: original filenames, SHA-256 fingerprints, output hashes, dimensions, timing, codec and edit settings.

The current delivery contains 103 assets: 30 previews, 45 stills and 28 full exports. All 17 originals were hash/size/mtime verified as unchanged. All previews were decoded end to end; delivery aspect ratios, duration, audio policy and faststart placement were checked. The retained report is `docs/CURATED-MEDIA-VERIFICATION.json`.

## Playback
Responsive posters load first. Visible players acquire sources only when playback is allowed; offscreen or hidden-tab players pause and release sources after twelve seconds. Mobile hero side planes remain still. Only the chosen late screening mounts a preview. Full playback suspends ambient motion and restores focus on close. Reduced motion/data-saving suppress ambient video; deliberate full playback remains available.
