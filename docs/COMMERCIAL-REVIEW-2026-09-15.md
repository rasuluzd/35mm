# Commercial redesign — 15 September 2026

## Reference research
**Feelm.no is the main reference.** Reviewed its [home](https://feelm.no/), [About](https://feelm.no/about), [Commercials](https://feelm.no/expertises/commercials), [Salomon](https://feelm.no/projects/salomon) and [Contact](https://feelm.no/contact) in the integrated browser.

- The homepage connects a clear company position to selected work, named expertise, people and contact. The work does not carry every part of the sales explanation alone.
- Commercials offers one short proposition, relevant projects and contact. The useful pattern is the direct connection between a customer's need and evidence.
- The Salomon page supplies the commercial context, production scope and deliverables around the imagery. Borrow the discipline of giving useful context, not the wording or the unverified scale of another company's work.
- About identifies actual people and their responsibilities; contact is a straightforward next step. 35MM has no approved team directory or equivalent metrics, so the redesign uses only the Syntax endorsement and verified project context.
- Large type, strong spacing and concentrated imagery establish hierarchy. Some animated homepage areas rendered blank in the research browser; their copy and section order were available in the accessibility tree. About, expertise, project and contact layouts rendered for visual inspection.

Also reviewed [Builders Club's company presentation](https://builders-club.com/about-us): capability breadth is framed by a broad studio identity and an ordinary production enquiry. Earlier official research of CANADA, ICONOCLAST and Somesuch remains background context. The similarly named Feelming is excluded from the chosen direction following the user's clarification.

No reference marketing sentence was copied into 35MM.

## Editorial choice
Three working concepts were built and inspected in the browser, rather than just described. Monument wins on clarity, recognizable Monolith character and complete frame visibility. Editorial places too much footage before the proposition; Wordmark moves explanation ahead of enough evidence. The final order alternates purpose, proof and practical next steps. See MONOLITH-DIRECTION.md for the exact route and sequence contract.

Work leads with the actual fashion/campaign and food/social edits. Product work becomes evidence in the collaboration section. A larger cultural production arrives only after the customer has understood the range. The Japan edit serves a quieter studio passage. Remaining work is available in the archive, rather than extending the homepage into another long gallery.

Capabilities are three customer situations, not a large service inventory. The separate capabilities page explains the process and includes concrete delivery formats. Studio copy explains working directly with brands/artists or alongside an agency. The closing invitation and enquiry heading share the same language.

## Contact
The user supplied **film@35mm.no** as a provisional recipient. Direct mail links and generated enquiry URLs use it. A deployment can override the default in NEXT_PUBLIC_CONTACT_EMAIL. There is no direct email-sending backend. The user reviews the prepared brief and opens an email draft in their own email application.

## Validation
- `npm run build` passed: Next 16.3.4 production compilation, TypeScript and all 26 generated pages.
- `npm run check` passed: TypeScript and ESLint.
- Integrated browser: full home sequence at desktop size; mobile at 390×844 and 375×667; English and Norwegian headings, navigation, captions and collaboration text.
- Confirmed native 5:4 campaign, 9:16 food, 391:270 Overhand and 16:9 feature framing; mobile does not use the desktop sticky treatment.
- Collaboration choices switch the evidence and enquiry type. Enter collapses/reopens the active choice. Full playback opens, Escape closes it and returns focus to the trigger.
- Followed the ongoing-content CTA to the form. Fictional data produced the expected brief, selected project type and correctly encoded mailto recipient/subject/body. No message was sent.
- Contact verified on desktop and mobile. Capabilities and Studio checked on mobile with the revised copy.
- Read-only peer review reported no material code issues within its stated scope. Subsequent small changes corrected accordion collapse behavior and added already-verified end-card context; the accordion was checked directly in-browser.
- Server-rendered home returned HTTP 200. All 13 initial video tags had no `src`; full and ambient sources wait for their relevant triggers. The address is present in rendered HTML.
- Existing responsive exports reused. The first mobile campaign preview is 1,055,135 bytes, its mobile poster 33,684 bytes; the two mobile hero side frames do not autoplay. These are file/source checks, not a synthetic speed score or accessibility certification.

Media audit and source hashes remain in assets/footage-audit and public/media/films/provenance.json. No originals were modified or new footage manufactured.
