# Utenfor rammen — homepage section

**Discarded by the user on 21 September 2026.** Removed from the homepage. The original Kryssklipp work section is restored. The source and Blender assets are retained as an inactive study; the records below describe the rejected direction, not the current site.

Selected by the user on 21 September 2026. Supersedes the earlier two section demos only for the homepage's first section below the hero. It does not change the hero, navigation, production, studio, starting passage, footer or inner pages.

## Direction contract

THESIS: Watch a film frame become a world. The actor and camera move inside one authored Blender shot, while the website reveals the space outside the original boundary.

OWN-WORLD: The retained Dybde/Splitt identity: petrol #101b1e, secondary petrol #243739, pale #dce2df, Barlow Condensed display and Instrument Sans supporting text. Blue cinematic light belongs to the filmed world, rather than a new site palette.

STORY: The visitor leaves the current hero and meets “Vi bygger verdener.” at the left of a contained film frame. Scroll advances the shot and opens the frame. A performer crosses the old boundary into the world. The final composition holds; a compact film title and “Se filmen” remain available.

FIRST VIEWPORT: The site's hero is unchanged. Within the section's own first viewport, the heading occupies the left edge and the scene sits toward the right. Mobile places the heading above the scene. Native scrolling remains the only navigation mechanism.

FORM: User-selected implementation, not a new direction-choice round. One Blender-authored six-second CGI shot, a paused video mapped to scroll, CSS clipping that reveals its environment, one film action, and an optional pause. The existing player provides modal playback and focus/scroll restoration.

## Integration

`KryssklippHome` mounts `BeyondTheFrame` in its first work slot. All subsequent JSX remains the existing Kryssklipp content. The new section owns `id="work"`; the hero's anchor continues to work. The old `KryssklippWork` and standalone demos remain available in source/study routes.

## Media truth

The implemented film is an original Blender CGI sequence, including a procedural animated human silhouette. No planned live-action performer footage was supplied. It illustrates the selected location-extension concept but is not represented as filmed talent or a commissioned client production. The interface labels it an original CGI film. The source scene, scripts and provenance live under `assets/beyond-frame`; browser assets live under `public/media/beyond-frame`.

## Motion and fallbacks

The video never autoplays behind the page. Scroll determines the requested timestamp; serialized seeks discard obsolete intermediate destinations. Stopping holds the shot. A local pause preserves the composition, and the existing global motion setting suspends the section while a menu or player is open. Reduced motion shows the final composition with explicit film playback still available. The rendered poster remains behind the video while it loads, and the film downloads only near the viewport.

## Verification

Pending final rendered media and desktop/mobile browser review.
