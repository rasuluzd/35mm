# Five hero directions — selection round

The user rejected Street Cut on 12 September 2026 and requested five entirely different, arresting hero experiences. No direction is selected yet. These prototypes are the current visual proposal; the previous Street Cut documentation is historical evidence, not approval.

## Scope and contract

- `/retninger`: a visual chooser linking five fully implemented hero routes.
- `/retninger/hard-cut`: maximal trailer composition, Archivo Black, editorial cut interruptions and a magenta printed ribbon. “Umulig å overse.”
- `/retninger/portal`: a light silver/lavender space, organic video lens with a real WebGL refraction shader, geometric and italic typography. “Ut av det vanlige.”
- `/retninger/street-press`: cobalt fly-poster wall, angled print frames, live central print and expressive Bodoni italic. “Lag litt støy.”
- `/retninger/monolith`: physical perspective and three independently offset live planes, unfolding in a spatial stage. “Tenk større.”
- `/retninger/obsession`: a slow monochrome title sequence, extreme crop, monumental Bodoni italic, dark negative space. “Noe blir værende.”
- The choice bar is review navigation outside the hero. There are no scene selectors, film-study buttons, media modals or playback controls in these hero experiences.
- A single contact action in each hero reaches the existing honest brief workflow. No client claims, awards or successful transmissions are invented.
- The main site remains separate while the user chooses a direction. This round does not replace the whole product or choose on the user's behalf.

## Media and motion

The silent 16.3-second reel is an authored edit of the four existing licensed Pexels reference studies. It is not represented as commissioned 35MM work. The chooser discloses that it uses licensed reference material. See `TEMP-MEDIA-SOURCES.md`, `../assets/media-provenance.json` and `../assets/concept-reel-edl.json` for origin and exact edit.

`scripts/encode-concept-reel.py` exports H.264 with fast start at 1280×720 (2.74 MB) and 540×960 (1.78 MB). No audio track. Hero video starts muted, inline and automatically. Poster renders first; the actual video source attaches only on intersection and when browser motion/data preferences allow it. Document visibility pauses playback. Failed playback keeps a poster. Gallery thumbnails do not download or play the reel.

Portal renders a video texture with radial distortion and subtle chromatic edge separation, at approximately 30fps and at most 1.5 device-pixel ratio. It retains native video if WebGL is unavailable, releases shaders/buffers/textures on cleanup and falls back to video on context loss. The other directions use native video and CSS transforms/clipping only.

Reduced-motion / save-data / slow 2G use composed poster states and disable animation. Those are static versions of each direction, not blank placeholders. Portrait layouts have their own framing and headline scale.

## Assets and implementation

Original 35MM logo geometry remains unchanged. New typefaces are local Archivo Black, Bodoni Moda italic and Unbounded from official Google Fonts repositories, with accompanying OFL licenses in `src/app/fonts`.

Components: `src/components/directions/direction-scene.tsx`, `reel.tsx`. Styles and locally scoped fonts: `src/app/retninger`. Content registry: `src/lib/hero-directions.ts`.

This is a code-led motion exploration explicitly requested as five free alternatives. No image comp has been approved. Existing visual-guide constraints do not limit the new alternatives. Impeccable's executable remains blocked by Windows Application Control; its written workflow is used without bypassing that control. Review judges structural distinction, composition, type, working playback, native fallbacks, usable contact links and responsive behavior.
