# Street subject extraction study — rejected

12 September 2026. An AI-assisted website compositing study based on PNW Production's [licensed Pexels footage](https://www.pexels.com/video/man-posing-and-looking-at-the-camera-7326111/), using `public/media/street-opening.webp`. This is not a commissioned 35MM production or evidence of 35MM's delivered VFX work.

Two built-in imagegen edits requested background extraction with true transparent alpha, unchanged subject identity and original canvas registration. Both produced 1672 × 941 RGB PNGs with painted checkerboards. Sharp confirmed 3 channels and `hasAlpha: false`. The model also regenerated subject details; the first attempt changed scale substantially.

`street-subject-rejected.png` retains the second result for review only. Do not reference it from the website or describe it as a transparent cutout. No `public/media/street-subject.png` was created because neither output met the alpha or fidelity requirements. The original source photograph is unchanged.

`provenance.json` records the exact prompts, generation mode, source credit, output locations and SHA-256 hashes. The original source/licence record remains in `docs/TEMP-MEDIA-SOURCES.md`.

The built-in tool did not deliver usable alpha in this attempt. No CLI fallback was used.
