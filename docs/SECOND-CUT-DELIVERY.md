# 35MM — second cut, September 17

Three new, implemented journeys develop the user's preferred first-round variants 1, 4 and 5. This is a local comparison, not a published site or a final user selection.

| Route | Raw material | Implemented idea |
| --- | --- | --- |
| `/utforsk/utsnitt` | 01 Ramme | Actual 35MM SVG as a moving aperture; an independent strip expands into footage; title enters the frame; Ilden takes the screen before an asymmetric campaign/portrait/product selection. |
| `/utforsk/anslag` | 04 Fortekst | Opposing monumental type bands open a film; differently proportioned works move through a horizontal sequence on desktop, with native horizontal scrolling on mobile. |
| `/utforsk/dybde` | 05 Projeksjon | Three.js camera and native-format film planes; HTML film selection moves the selected plane into the centre; a large screening, cobalt commission section and asymmetric film duet follow. |

`/utforsk` introduces the new three and retains the original six below. `/` now presents Utsnitt as the recommendation. The six original routes, Monolith and earlier query-based header/hero experiments remain accessible.

## Recommendation and comparison

Utsnitt most directly makes the supplied identity part of how the films are seen. It carries the brand from aperture to screening to an intentionally oversized invitation. Anslag is strongest in typography and lateral rhythm; Dybde makes the largest spatial departure. Each is an actual working page, not a screenshot or a recoloured hero. Shared production choices, the complete work index and working player are common primitives.

## Implementation

- GSAP ScrollTrigger owns the score, scoped and cleaned up with responsive matchMedia. Native document scrolling is retained.
- SVG/CSS masks use the original mark paths. Web Animations opens the player from the clicked frame's measured bounds and reveals the navigation sheet. Native dialogs keep Escape and focus behaviour.
- Three.js is dynamically imported for Dybde. Canvas is scenery, while selection and playback controls remain HTML. The selected preview alone plays on narrow screens; other planes retain posters. Ambient clips pause offscreen, on tab hiding, during dialogs, and with motion/data preferences. Renderer, media and observers are disposed on unmount. HTML poster/media fallback remains for renderer failure.
- OS reduced motion and the existing Save-Data/2G preference select a static layout. Explicit user pause is distinct from temporary dialog suspension and makes the Anslag rail natively scrollable. Keyboard focus reveals otherwise masked action blocks.
- All three have Norwegian and English copy, production choices with matching previews and preselected contact URLs, all fifteen original works, studio context and a large contact invitation. Actual films, original playback proportions and existing facts remain the source of truth. No fabricated credits or clients.
- No Motion, Lenis, Rive or Spline runtime was added. The rationale and official documentation consulted are in `SECOND-CUT-DIRECTION.md`.

## Verification performed

The integrated browser was used for screenshots and interactions with requested desktop, narrow-window and mobile viewport settings (1440×900, 1000×780, 390×844). The host's viewport/zoom determines the rendered CSS size; these are tool settings, not physical-device certification.

Observed: all three openings; logo expansion and type reveal; Dybde's actual video room and selection change; deliberate portrait film playback with advancing time; Escape and focus/history return; desktop and mobile menu; production selector and the resulting `Løpende innhold` contact preselection; Norwegian/English opening and invitation; manual horizontal access to later Anslag films while paused; visible keyboard focus in the masked Utsnitt CTA; updated comparison page. No WebGL/console errors were recorded in the inspected log snapshot.

Material corrections from inspection: mobile control collisions, text/navigation contrast in Anslag, English invitation fit, and a landscape composition for narrow desktop panes. An independent read-only reviewer identified three further code issues: data-preference static layout, film access during manual pause, and focus in concealed links. Its final disposition was `ship` **only for those three corrected code findings**. Visual inspection remained with the parent agent; there is no independent screenshot certification.

Final `npm run build` passes, including TypeScript. `npm run lint` exits successfully with zero errors and six `@next/next/no-img-element` warnings in the comparison page and existing shared film components. No new low-value implementation-mirroring tests were added.

Not measured: physical iOS/Android playback, GPU/memory or performance profiling, OS/Save-Data emulation, and forced WebGL context loss. Reduced/data and fallback paths were reviewed in code, not claimed as observed device tests. The Impeccable seed/detector launcher was attempted but printed “The system cannot execute the specified program”; no successful automated design scan is claimed.

No publishing, deployment, paid service, external form submission or contact message was performed. Contact continues to prepare a local email draft for `film@35mm.no`.
