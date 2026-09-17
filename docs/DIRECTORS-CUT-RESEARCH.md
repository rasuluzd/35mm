# Research translated into implementation

Inspected live on 17 September 2026 in the integrated browser. This records observations, not an assertion that the reference sites behave identically on every device or connection.

## Feelm

[feelm.no](https://feelm.no/) is the relevant Norwegian production company. Desktop starts with a large moving image and persistent brand/menu; the first scroll becomes a forceful typographic positioning statement. Work, expertise, company and contact are all explicit. The menu has its own graphic composition. [Golf](https://feelm.no/projects/golf) has a dedicated project page with service context, an embedded YouTube film, explanatory material and separate behind-the-scenes media.

Mobile was inspected at 390×844. It reorganizes the opening and reduces project captions. An initially empty opening and some delayed media appeared during this visit; the position statement later rendered. The useful lesson is to make the offering and navigation readable before media is ready. 35MM therefore keeps HTML copy, actual posters and named film actions available throughout. We borrow the connection between work and offering, not the typography, hand-drawn accents, claims or layouts.

## Somesuch

[Somesuch](https://somesuch.co/) pairs strong editorial headlines with actual project context and different media formats. Its identity persists even when the images change. For 35MM this supports unequal scale and short, useful context around the work. Credits, news and cultural claims on that site belong to Somesuch; none are transferred to 35MM.

## Division

[Division](https://www.division.global/) gives its selected films enormous screen space, preserves easy global navigation and enters a dedicated film surface with play, sound and fullscreen controls. Its [Maison Margiela project](https://www.division.global/videos/maison-margiela-anonymity) was opened in the integrated browser. The principle adopted is that the discovery composition can be theatrical while actual playback is quiet and legible. 35MM adds an explicit timeline, predictable return focus and browser-history handling.

## Technical choices, checked against primary documentation

| Tool / technique | Decision |
|---|---|
| [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [context](https://gsap.com/docs/v3/GSAP/gsap.context()/) | Used for Ramme's continuous aperture-to-offer timeline, scoped cleanup and responsive choreography. Installed GSAP is recorded in the lockfile. [Standard license](https://gsap.com/community/standard-license/) consulted. |
| FLIP / native Web Animations | Kontaktark uses actual bounding-box transitions as works reorder. No GSAP Flip runtime is claimed. |
| Native CSS masks, transforms, sticky positioning and perspective | Optical exposure, title cuts, film-window geometry and the genuine 3D projection surfaces. The geometry belongs to film surfaces, rather than an unrelated object. |
| [Three.js](https://threejs.org/docs/) | Evaluated. These scenes are planar projection surfaces with accessible film links; CSS 3D directly expresses the selected idea. No unused renderer installed. |
| [Motion](https://motion.dev/docs/react) | Evaluated. Native dialog states, CSS transitions, Web Animations and the one GSAP sequence have clear ownership; an additional state-animation runtime was unnecessary. |
| [Rive](https://rive.app/docs/runtimes/web/web-js) / Spline | Considered for authored identity assets. No approved authored `.riv` or Spline scene exists. The supplied SVG and actual CSS projection room are used; no empty runtime or borrowed demo is presented as completed design. Spline integration documentation did not load in this research session. |
| [Lenis](https://github.com/darkroomengineering/lenis) | Evaluated. Native scrolling keeps direct touch, hash links and reverse scrolling, while the scene responds continuously. No alternate scroll engine is needed for the choreography. |
| HTML video and native fullscreen | Full films have their own player state, real duration/seeking, sound level, retry path, keyboard controls, ended state and a calm image. Fullscreen targets an inner viewing element, because a dialog itself cannot be the fullscreen target. |
| FFmpeg | Used creatively for three silent, deliberately sequenced reels, posters, contact sheets and exact-duration verification. Full source films and grading remain unchanged. |

Implemented visual technologies are GSAP, native Web Animations, CSS and HTML video, with media authored in FFmpeg. No performance score was used to select the recommendation. No paid service, subscription or production deployment was created.
