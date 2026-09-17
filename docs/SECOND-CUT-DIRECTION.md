# Second cut — 35MM

User steering: variants 1, 4 and 5 are the preferred raw material. The new task explicitly authorizes several complete, bolder developments and structural replacement. Keep the six prior variants intact. Build three new routes before choosing the recommendation. No deployment.

Mode: Persuade through Experience. A brand, agency or artist should feel an authored film identity and understand that they can commission a film, campaign or ongoing content. The original mark, actual footage, Norwegian/English content, native full-film ratios and deliberate sound remain commitments.

## Three contracts

**Utsnitt / /utforsk/utsnitt** — the mark becomes an aperture. First viewport: the original 35MM master at almost the whole width, footage visible through its shapes, a narrow independent film opening and scattered functional navigation in the margins. On scroll the aperture opens, the wordmark vacates the frame, and a huge title enters the image. One strong cultural film leads into an asymmetric campaign/portrait encounter, an interactive commission surface, a complete work index and a typographic invitation. Graphite #10181d, cool paper #e8efea, projection blue #264451, pale gold #d8bb95. Unbounded carries the mark's physical scale; Barlow Condensed carries sequence titles; Instrument Sans makes the offer explicit.

**Anslag / /utforsk/anslag** — a title sequence that becomes the architecture. First viewport: three enormous, offset type bands and film caught between them; navigation is composed with the type. Scroll separates the bands into opposing directions and admits a wide image. A horizontal editorial run of independent films, a large verbal commission selector and a quiet studio passage lead to contact. Ink #15151a, pale yellow #e8deb5, claret #542739. Barlow Condensed dominates; restrained Instrument Sans carries the concrete language. No compulsory intro.

**Dybde / /utforsk/dybde** — film as spatial scenery. First viewport: a real Three.js room of native-format video planes at different depths, one large original mark and an offset production statement; no hero row. Document scroll moves the camera through the planes into a frontal film. HTML controls select and open actual films. The continuation alternates a large screening surface, an open commission wall, a deliberately small quiet film and an invitation at monumental scale. Midnight #0b1325, pale blue #d8e5f1, cobalt #294bdf. Physical camera movement gives the surprise; essential navigation remains HTML.

Common motion grammar: hold → separate → admit → settle. Two owning systems: GSAP for scroll choreography; Web Animations for menu/player state changes. Three.js owns only its canvas. Do not tween the same element with two engines. Native scrolling, cancellable interactions, a static reduced-motion composition, and no audio outside deliberate full playback.

Player: keep working media, history, controls and native dialog, but animate the viewing window from the actual clicked frame. Fullscreen film remains ungraded and uncropped. Menu: asymmetric typographic sheets with a large preview; always usable during entry. Three new journeys share these primitives, not the old section scaffold.

## Technology investigation

- GSAP ScrollTrigger / matchMedia: explicit scrubbed sequences, responsive cleanup, real layout measurements. https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
- Three.js VideoTexture / WebGLRenderer: actual perspective, camera movement and footage planes for Dybde. Use real source proportions and dispose resources. https://threejs.org/docs/pages/VideoTexture.html ; https://threejs.org/docs/pages/WebGLRenderer.html
- SVG/CSS masks: preserve the original logo paths and make them an aperture in Utsnitt. No replacement wordmark.
- Web Animations: interruptible entry from a measured frame and menu reveal. https://developer.mozilla.org/en-US/docs/Web/API/Element/animate
- Motion considered for shared layout transitions; not added because GSAP plus native WAAPI already own those jobs. Rive and Spline need an authored asset/scene to justify a runtime; the spatial scene here is built directly in Three.js. Lenis considered but native scroll preserves direct control over the score. No duplicate scroll owner or decorative subscription dependency.

Impeccable's concept-seed launcher was attempted and returned “The system cannot execute the specified program.” The user's explicit direction and request to implement several routes govern the code-led comparison; no seed result is claimed. Current local reference screenshots and product evidence were inspected before building.
