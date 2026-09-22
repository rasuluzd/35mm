# Kryssfelt homepage

## Current direction

The user selected the Kryssfelt study and authorized its implementation on the main homepage, improved and cleaned up together with the original site's strongest traits, including the flow below the hero. This supersedes the previous unselected-six-studies status for the public homepage. The six studies remain available as historical comparisons.

This is an Experience surface, built directly in code from the selected working prototype. No raster comp is the authority. The user explicitly requests removal of generic filler, incidental microcopy and unnecessary decoration. Preserve the actual 35mm master logo, Barlow Condensed and Instrument Sans, petrol #101b1e / #243739, pale #dce2df and muted #aab9b9. Do not introduce a new font identity, a light services wall, or another Blender scene.

## Composition and motion contract

The first viewport carries two real photographic planes meeting at one diagonal seam, with the actual master logo crossing that seam. The follow-up makes the logo white, smaller and more centered, removes its additional layout tilt and gives it restrained shadow separation. Navigation is compact and uses the existing Splitt menu. The hero contains no film title, film link, play action, pause, next-film arrow or layout control. No durations, status kickers, service laundry list, comparison controls or sales slogan appear over the films. Deliberate full playback remains available through the work below.

The original site's sense of depth survives through a photographic stage that shifts slightly during ordinary scrolling. No pinned runway, wheel hijacking or required gesture delays access to work. Both hero planes now play within the same FilmField attention slot. One field changes every eight seconds, alternating sides; an 850 ms diagonal reveal brings in the third film while the other field anchors the composition. The outgoing film remains only during that handover, limiting the hero to three video elements transiently. The initial posters remain visible before autoplay is ready. Paused/reduced motion, data preferences, menu/player suspension and inactive attention stop automatic playback and rotation; hidden tabs also stop playback and the timer. The quiet Reduce motion preference remains in the menu. Body attention still selects one preview at a time.

The hero-to-work refinement overlaps the existing body into the opening, placing both Arbeid and part of Pauserommet in the initial viewport. The first film's picture starts with an 18% diagonal top edge and opens into a rectangle as the page scrolls. At the same time the master logo recedes and fades, and the photographic stage lingers slightly behind the incoming work. Only the picture is masked; its film link, focus outline, caption and case link remain intact. Preview-slot bounds stay stable for the attention controller. The transparent work lead returns to the ink background beneath the picture, while anchor spacing follows the actual header height. The autonomous film rotation is unchanged. Menu/player suspension and the motion preference hold the scroll effect; reduced motion retains the ordinary overlap with an unmasked picture and no scroll animation. No copy, controls, pinning or extra scroll runway were added, and the remaining body flow is unchanged.

The body progresses from Pauserommet as a wide featured frame to Overhand and Helt texyy in different proportions, then a unified petrol production/service composition and direct contact. Hoang supplies the photographic production anchor. These four body works are separate from Ilden, The team and Solstreif in the hero. The diagonal is the principal motif in the opening, not a decoration applied to every control and photograph.

## Copy and capability truth

Remove the old poetic bridges, repeated invitations, duration/category clusters and the extra studio/starting-point sections. Keep actual project names and useful links. Film, campaign and social routes remain valid; 3D/VFX is a capability explicitly requested by the user, described once with Blender and linked to contact. Do not attribute CGI work to the Hoang image or other supplied films without credit evidence. The previously rejected Blender scene stays inactive.

## Scope and verification

New homepage components are isolated under `.kf-site`; existing archive, service, studio, contact, historical demos and film-player behavior remain connected. The main route now imports KryssfeltExperience. The nonhero placements registry and its existing test are updated together.

Initial homepage browser evidence lives in `docs/kryssfelt-home-evidence/`: 390 × 844 mobile first, then 1440 × 900 desktop, covering hero, work, production, contact and the original Splitt menu in the cleaner homepage treatment. Those initial hero captures record the superseded manual-control version; the unchanged body remains applicable. Use the individual viewport captures; the browser's full-page screenshot feature produced invalid stitching, saved with an `invalid-stitch-` prefix and excluded from visual evidence. The menu's horizontal overflow was removed and the native scrollbar now matches the petrol surface. The production photograph has an accurate escalator-specific alternative description.

The initial homepage passed production build, TypeScript, scoped ESLint and all three site-content tests. Its browser checks covered the then-manual opening film change/play action, mobile Pauserommet playback, return-to-origin on player close, Escape to close the menu and absence of horizontal document overflow. The opening next/play checks are historical and do not describe the autonomous refinement. Impeccable's bundled context/detector executable remains unavailable on this Windows host, as recorded in the earlier exploration; direct browser evidence and independent review are used.

### Autonomous hero refinement verification

The production build passes with 104 pages; TypeScript and scoped ESLint also pass. Current hero captures are `docs/kryssfelt-home-evidence/hero-autoplay-mobile.png` and `hero-autoplay-desktop.png`. Browser checks observed both planes playing at readyState 4, programme changes across samples, no hero controls and no horizontal overflow. Enabling the menu's Reduce motion preference held the same film pair for more than eight seconds with zero playing videos. Menu suspension also worked. After resuming and scrolling the hero fully offscreen, its playing-video count returned to zero. No console errors were observed. The browser was restored to the desktop homepage afterward.

Independent review of the localized source and both current viewport captures found no blocking lifecycle or visual defect. The supplied mark is clearer, the diagonal composition remains intact on mobile and desktop, and removing the manual controls leaves the navigation and normal scroll path clear. These are browser viewport checks, not physical-device or performance certification.

### Hero-to-work transition verification

The localized transition implementation passes the production build with 104 pages, TypeScript and scoped ESLint. Source review confirms the sibling picture is targeted explicitly, the focusable film link stays outside the mask, preview geometry stays stable, and reduced motion restores the complete picture. The earlier autonomous-hero captures predate this overlap and are not current transition evidence.

No deployment or publication is part of this task.

The hero-to-work transition was checked at 1440×900, 390×844 and 390×667. The initial viewport exposes both the existing Work heading and real first-project imagery, without overlap between the logo and heading or horizontal overflow. The diagonal mask interpolates with matching percentage units and opens as the logo recedes. A direct `/#work` visit places its heading below the fixed header; Pauserommet still opens in the shared film player. Current captures use `hero-flow-` filenames in the same evidence directory. The remaining body and automatic film programme are unchanged.
