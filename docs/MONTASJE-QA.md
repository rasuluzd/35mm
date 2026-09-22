# Montasje — implementation and verification, 18 September 2026

The public root on port 3000 keeps the approved Dybde/Bildefelt hero. Its separate Se video action is removed. Existing hero geometry, type, GSAP sequence and montage are retained; pause and native-fullscreen controls sit inside the existing picture.

## Implemented journey

- Three service compositions join the explanation and supplied evidence: Pauserommet / film, The team / campaign, Helt texyy / social. Overhand provides the archive entry. No film repeats within the body or overlaps the four-film hero montage.
- The menu uses brass/copper and a short lateral reveal, clear named destinations, a native modal dialog, Escape and restored focus. Mobile distributes the navigation through the available height instead of leaving an unused panel.
- A three-choice starting conversation replaces the earlier decorative interaction. The recommendation, useful preparation and CTA change together. `?start=` is validated server-side, editable in the contact form, and included in the prepared email text.
- Fullscreen calls `requestFullscreen({navigationUI:"hide"})`, or the native video `webkitEnterFullscreen` fallback. Fullscreen-only styles use `:fullscreen`; ordinary expanded CSS is never reported as fullscreen.
- On native-only Safari, the hero reuses an already-loaded inline video under the original tap. A cold shared-player fallback waits for metadata, announces readiness and requires another explicit tap. This follows the readiness/user-gesture constraints in [Apple's native fullscreen guide](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/Using_HTML5_Audio_Video/ControllingMediaWithJavaScript/ControllingMediaWithJavaScript.html); it does not claim physical Safari testing.

## Browser evidence

Integrated Chromium, normal pointer/keyboard navigation and scrolling, not just static renders:

- Hero, service spreads, menu and starting conversation visually inspected at desktop, tablet and phone sizes. DOM horizontal bounds checked at 320×740, 390×844, 430×932, 768×1024, 820×900, 1024×768, 1100×800, 1120×800, 1366×768, 1440×900 and 1920×1080; no horizontal overflow in the new body.
- Menu opens and closes, Escape returns focus, keyboard remains within the modal. Mobile menu's unused lower area corrected in the batched fix.
- Radio arrow-key selection updates the recommendation and CTA. Following the footage choice selected `Opptak å jobbe videre med` in the contact form. Preparing a dummy draft included that exact starting point. Nothing was emailed.
- A real film entered native fullscreen: `:fullscreen` matched and the event-derived native state was true. Top and bottom project/navigation panels measured zero height. Playback advanced from 0:12 to 0:20 across exit rather than restarting. Direct fullscreen from the hero also entered real native mode; exiting and closing returned focus to its control.
- Reduced-motion setting disables body reveals and automatic footage while preserving information and links.
- The homepage archive link, The team case, its player and the case-to-campaign-service link were followed in the browser. The case player played, paused and returned focus to its trigger.
- Screenshot captures were viewed inline. The browser's stitched full-page capture was invalid (repeated strips) and was discarded as evidence; individual viewport captures were used instead.

## Automated checks

- Production build passed.
- TypeScript passed; ESLint has zero errors and 12 existing img-element warnings.
- Seven content/sequence tests passed.
- Route audit passed on 33 routes/variants, including valid and invalid contact starting points and all 15 supplied works.
- Impeccable executable was attempted for context/seed/detection but could not execute on this Windows host. No detector result is claimed.
- Independent source/behavior finish review found two material issues: copper text contrast and native fullscreen metadata readiness. Both were corrected and scored resolved in its verdict pass. Copper text now uses #081013, measured at 4.60:1. The verdict is limited to those two fixes and does not certify the visuals or physical devices.

## Limits

Viewport resizing is not physical-device testing. iPhone Safari native-video fullscreen, Android hardware, rotation, browser chrome and safe-area behavior still require device verification. The native Safari fallback is implemented, not hardware-certified. No CSS fullscreen fallback is described as actual fullscreen. Independent finish review is scoped to source/behavior; browser images were not exported to it.
