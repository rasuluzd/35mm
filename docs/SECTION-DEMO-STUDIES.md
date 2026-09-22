# Two section prototypes — 35mm

Scope: separate noindex preview routes at `/utforsk/filmrom/utenfor-rammen` and `/utforsk/filmrom/gjennom-bildet`. Reuse the existing hero and navigation, then show only the proposed next section. No changes to the public homepage or existing sections. Visitor mode: Experience.

## Direction contract

THESIS: One image becomes an immersive world; another reveals its constructed layers. Two separate experiences to evaluate, not a merged final solution.

OWN-WORLD: Existing petrol #101b1e / #243739, silver #dce2df, Barlow Condensed and Instrument Sans, cinematic blue lighting and photographic depth.

STORY: See the current hero, discover a crafted visual event beneath it, directly compare the other direction.

FIRST VIEWPORT: Reused hero. The next section owns a dominant cinematic image, large condensed title, purposeful motion and always accessible demo controls.

FORM: User requested demos of the two recommended concepts. Utenfor rammen opens an image into a world; Gjennom bildet separates a composite into spatial planes. Native scroll, responsive frames, static reduced-motion composition.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance. Documentation is scoped here; the main site's DESIGN.md is deliberately untouched for these unselected studies.

## Media

New illustrative photographic assets are generated concept images, not client work or captured footage. Original Blender architectural studies are separate authored CGI material. Generated-image prompts and source paths live alongside the assets; source Blender scene/script lives under `assets/section-demos`. No claim of delivered client VFX is implied by a demonstration layer.

## Verification — 2026-09-21

- `npm run typecheck`, scoped ESLint for the demo components/routes, and `npm run build` pass.
- Browser checks at 1440 × 900 and 390 × 844 cover both compositions, first/final world states, five-second sequence playback, manual layer separation/reassembly, Blender scene selection, comparison links, hero anchors, and the existing global reduced-motion preference. Mobile controls remain visible without horizontal overflow. Screenshots are in `docs/section-demo-evidence`.
- SHA-256 comparison confirms that the homepage entry point, existing hero component, and current Kryssklipp component/CSS retain their pre-task contents. Existing unrelated worktree changes were left alone.
- Impeccable context and detector launchers could not execute on this Windows host (`The system cannot execute the specified program`). No detector pass is claimed.

## Prototype limits

These are designed interaction studies for selection. Utenfor rammen animates image framing, depth, type, and atmosphere around a generated still; it is not a finished camera-travel film. Gjennom bildet moves raster planes in perspective and resolves to a finished image. The car extraction is approximate and the Blender layers are illustrative geometry isolates, not an exact additive VFX reconstruction. A selected production direction would require its final footage/CGI sequence and compositing work.

All eight new raster assets include embedded prompt/origin metadata. Sidecars are available in `public/media/section-demos` and source provenance is in `assets/section-demos`.
