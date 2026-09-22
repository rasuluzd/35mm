# Dybde videreført: Bildefelt — 18. september 2026

This is the current design contract for the local public 35MM routes. It supersedes the September 17 Dybde implementation described in `SITE-DIRECTION.md`, and earlier Ramme, Utsnitt and Monolith contracts. The baseline was the normal Dybde homepage at `http://localhost:3000/`, as clarified by the user. Ramme was not the baseline. Bildefelt is the implemented recommendation for this revision; it is not a claim of final user approval or deployment.

## One idea: a picture finds its place

The name 35MM informs the relationship between a single picture, its frame and a larger sequence. Depth resolves into a precise image plane; stills, project frames, the menu and explicit playback continue that relationship. Square edges, thin offset rules, unequal native picture sizes and restrained changes in distance give the site structure. Empty rectangles, repeating service cards and decorative camera equipment do not define the identity.

Barlow Condensed at weight 600 carries the large uppercase company, section, menu and project typography. Instrument Sans at 400/500 carries prose, practical descriptions and controls. The current palette is deep green-black `#101b1e`, silver `#dce2df`, muted silver `#aab9b9`, a rule colour `#506365` and a restrained warm focus accent `#d4aa75`. The photographic production wall uses carbon `#202c2e`; light explanatory sections use silver with dark `#192729` text. Current active type and surfaces replace the older Unbounded/cobalt/rounded-action system. Historical experiments retain their own assets and styles.

## Opening and responsive choreography

The root renders `BildefeltExperience` with the `depth` opening and `carbon` production treatment. The company headings, description and actions stay stationary while the image plane rotates gently into register. Two photographic side planes from Ilden and Japan fade into the main composition; saturation returns to the picture. The main image is the real 15.25-second silent montage across Solstreif, Grillz, Ilden and Japan, with a complete 16:9 source picture. The visible action is «Se video», labelled as a 15-second selection without sound. It opens that montage, not an individual project presented as a company reel.

Scrolling remains native. A sticky stage occupies a 165svh opening on larger screens and 150svh on mobile, giving the transition a short resting interval. Mobile uses a vertically composed title, image, description and controls; it reduces perspective and hides the large secondary logo. Short laptop and landscape screens have separate fitting rules, including ordinary flow at the shortest heights. Reduced motion or the user's pause preference removes the sticky sequence and leaves the content and video action available. These describe implemented rules, not hardware certification.

## Page sequence and material allocation

The homepage moves from company opening to the photographic offer, three selected works, collaboration explanation and contact invitation. The selected works are The team, Helt texyy/JØNK and Overhand, separate from the four hero sources. The team's poster is the finished orange graphic composition at 19.7 seconds; a blurred portrait candidate was rejected. Hoang's escalator still belongs to Creative production, Pauserommet's overhead still to the collaboration explanation, and Lokern's night facade to the menu. The footer uses type and useful links.

The carbon Hoang treatment is the recommended production wall: photographic diagonals support the type, with service links and descriptions beside it. The same image and content can be compared in silver and warm treatments at `/utforsk/bildefelt?surface=silver#approach` and `/utforsk/bildefelt?surface=warm#approach`. Carbon remains at `/utforsk/bildefelt?surface=carbon#approach`. The alternative aperture opening is retained at `/utforsk/bildefelt?hero=aperture`; the recommended depth version is at `?hero=depth`. `/utforsk/bildefelt` is the comparison index and links to the previous Dybde at `/utforsk/dybde`. Retained alternatives are not selected defaults.

## Collaboration, services and work

«Hva har dere å starte med?» offers three keyboard-operable entry choices: an idea or need, a clear brief, or existing footage. Each changes the practical explanation and the labels/offsets in a shared composition, from starting point through development to agreed content. The Pauserommet image is explicitly labelled as a still from finished work. The labels are an explanation of collaboration, not fabricated brief, storyboard, BTS or client documentation. Deliverables can include films, campaign content and reels as agreed.

The archive keeps search, filters and grid/index navigation inside an offset programme of still frames. Project ratios remain native: 16:9, 391:270, 5:4, the actual vertical 9:16 work and Pauserommet's active 64:27 picture. A project image leads to its case; a separately named video action leads to playback. Cases open with one complete still frame and an explicit «Se video» action, then source-grounded context, useful metadata, a relevant service and related work. Services explain need, scope and collaboration, with relevant project examples rather than another copy of the archive. New projects belong in the content model and need no change to the hero choreography.

The shared menu has four direct destinations: Arbeid, Tjenester, Studio and Kontakt. Large condensed type shares the panel with the quiet Lokern still; language and motion preferences remain accessible. The shared native-dialog player identifies the selected film or montage, suspends ambient media, preserves full-film proportions and provides deliberate playback controls and a clear close action. Montage and project playback are distinct from silent previews in the page composition.

## Source authority and limits

Current implementation: `src/components/directors-cut/bildefelt.tsx`, `bildefelt.css`, `bildefelt-inner.css`, `bildefelt-shell.css`, `site-content.tsx`, `shared.tsx`, the archive components and `src/lib/original-films.ts`. Public typography is loaded in `src/app/layout.tsx`. Media provenance and decisions are recorded in [the media audit](BILDEFELT-MEDIA-2026-09-18.md); actual reference observations and their limitations are in [the research note](BILDEFELT-RESEARCH-2026-09-18.md).

The existing contact form prepares a local email draft; it does not send a message through a backend. No client results, crew/year records, team biographies or process evidence should be invented. Nyfane was not changed. This contract does not assert a passing build, completed browser QA, final approval or publication; those require their own observed verification records.
