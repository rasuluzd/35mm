# Klippet: the refined continuation after Kryssfelt

Date: 2026-09-22. Status: refinement implemented and verified after the final lighting/material adjustment; independent scoped review **ship**, with no material findings.

## User selection and scope

The user retained Kryssfelt and selected Klippet, then requested better transitions, a more fitting third film, human project names and a visible model-building progression. The hero concept and existing 35mm identity remain. This refinement supersedes the initial hard cuts, portrait Helt texyy and rotating/revealed logo treatment, as well as the older overlapping Arbeid heading and slanted first-work edge.

This is an Experience surface: see the studio's actual work, open a film or project, then discover a relevant service and make an enquiry. There is no new slogan, invented project, client result or undocumented CGI credit.

## Composition and scroll contract

- The hero completes its own composition before the new section begins. Its two photographic planes and supplied master logo remain; scroll withdraws the mark within the hero. A short petrol gap gives the first film a clean entrance without negative-margin overlap.
- **Pauserommet → Overhand → Operation Deichman** (`pauserommet`, `megamo`, `hoang`). The third film retains its full 391:270 architectural composition. `display-film-title.ts` and `original-films.ts` agree on the researched public title. Short bilingual descriptions identify woodland/city short film, sport/apparel inside the boxing ring and portrait film at Deichman. Direct playback and explicit project links remain.
- At widths >=901px and heights >=600px, with reduced motion and manual pause off, native sticky supplies the stage. The work section is `calc(280svh - var(--kf-header))`; the stage is `calc(100svh - var(--kf-header))`. Reversible diagonal windows **.23–.43** and **.60–.80** overlap incoming and outgoing compositions, using GSAP scrub **.45**. No wheel interception or snapping.
- At most two body previews play during transition and one at a settled hold. Offscreen, menu, player and motion suspension remain. Only the current composition exposes its controls to keyboard/accessibility navigation. Mobile, short viewports, reduced motion and manual pause show all films in normal linear flow. Full playback preserves original delivery and proportions.
- An archive link releases the film sequence into production. Large Film type, a separate dimensional logo stage, campaign/social entries and direct contact replace the previous body structure.

## Media and 3D truth

[KLIPPET-MEDIA.md](KLIPPET-MEDIA.md) is the source/edit record for the three new silent previews. The edits were selected from supplied masters, with no recolouring or retiming. Their transitions create changes of rhythm, scale and subject; they are not claimed as action-matched cuts. Full-film playback continues using the existing full deliveries.

The 3D heading precedes the model on mobile and stays sticky beside it on desktop. A real document-flow spacer supplies **80svh desktop / 65svh mobile**, keeping the sticky stage visible through a fixed three-quarter construction view: empty **0–6%**, traced outline **6–33%**, volume **32–62%**, blue-silver surface/material **61–88%**, then a completed hold. It does not simply rotate an already finished model.

**Three.js extrudes the actual master SVG**, using `path.toShapes()` and corrected winding. The geometry is genuinely three-dimensional; it is the studio's own logo study, not a Blender-authored asset or a client case. Rendering is lazy and demand-driven. Reduced motion or unavailable rendering retains a static original-vector fallback without the construction runway.

The user-authorized service is described as **3D modelling in Blender, materials, lighting and animation**. It is discoverable from both the homepage and service index, with its own `/services/3d-modellering` page using the retained SiteFrame language. The enquiry preselects `3D modelling` at `/contact?type=3D%20modelling`. The established form only prepares an editable local email draft; it does not send a message.

## Source authority

- `src/components/directors-cut/kryssfelt-home.tsx` and `.css`: retained hero and current mount.
- `src/components/directors-cut/klippet-work.tsx` and `.css`: film programme and archive exit.
- `src/components/directors-cut/klippet-tail.tsx` and `.css`: production and contact continuation.
- `src/components/directors-cut/klippet-model.tsx` and `.css`: true dimensional master-logo study.
- `src/components/directors-cut/modelling-service.tsx` and `.css`: factual standalone service content and scoped inner-page styling.
- `src/app/services/3d-modellering/page.tsx`: static route and bilingual metadata.
- `src/components/directors-cut/site-content.tsx`: service-index discovery; existing service catalog remains intact.
- `src/lib/display-film-title.ts`, `original-films.ts` and `home-program.ts`: consistent public project naming and current allocation.

The former `kryssfelt-body.tsx`/`.css` and first Klippet hard-cut/Texyy contract are historical, not homepage authority. [PRODUCT.md](../PRODUCT.md), [DESIGN.md](../DESIGN.md) and `.impeccable/design.json` record the refinement.

## Validation state

The final production build passed with **105 generated pages**, along with scoped ESLint and **3/3 site-content tests**, after the last fixes. Source-media validation and the exact 8.25-second Deichman edit are recorded in KLIPPET-MEDIA.md.

Current viewport evidence is **`docs/klippet-refinement-evidence`**, at **1280×720 desktop** and **390×844 mobile**. Browser verification confirmed continuous diagonal film handoffs, correct native Operation Deichman framing, empty/outline/full-colour model phases visible through the sticky runway, and no horizontal overflow. The scoped review's low-contrast model finding was corrected with brighter lighting and a blue-silver surface; `05-model-complete-desktop.png` and `08-model-complete-mobile.png` were replaced with the final rendered state.

Final independent review returned **ship**, with no material findings. Fresh manual Reduce motion verification confirmed `paused=true`, `cinema=false`, all videos paused, canvas opacity 0, SVG fallback opacity .9 and the model's `::after` flow spacer removed. The temporary QA preference was restored afterward.

Fresh full-film playback verification opened the correctly titled Operation Deichman dialog using `/media/films/hoang-full.mp4`: `readyState=4`, playback advancing at 6.46 seconds, approximately 20-second full duration. The motion preference and browser viewport were restored and the temporary QA tab closed. Earlier edit-time Turbopack CSS/HMR reload errors were historical; none accompanied this final inspected playback.

The first Klippet release passed TypeScript, scoped ESLint, 3/3 content tests and an independent ship review after media-fit/winding corrections. Its player, service/enquiry, language, motion and no-overflow checks remain historical evidence; that verdict does not silently certify this later refinement. The older `docs/klippet-evidence` images are historical for replaced work/model states. OS reduced-motion switching was not hardware-emulated. No deployment or physical-device certification is claimed.
