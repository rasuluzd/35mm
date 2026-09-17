# Dybde selected — September 17, 2026

The user chose direction 3, requested Ilden puster liv as the fixed hero focus, fewer controls, no film selector or bottom pause icon, contained mobile branding, smoother typography and stronger contact/play actions. This is a refinement of the existing Dybde world.

Implemented:

- Dybde is now the local root. Both comparison routes remain.
- Ilden puster liv is fixed in the spatial hero. Surrounding stills are subdued scenery; they have no selection controls. One stable, named action opens the full film.
- Removed the hero selector, onward link, duplicate vertical navigation, menu film promotion and floating pause control. The menu retains a labelled reduced-motion preference; choosing it presents a static opening and disposes the spatial renderer. Device reduced-motion support remains.
- Logo fits between mobile side margins and fades with a small vertical movement, without expanding beyond the viewport. Landscape mobile has its own composition, with logo, intro and film action visible together.
- Contact, menu, play and enquiry controls have consistent spacing and meaningful hierarchy. Mobile targets are at least 44px; larger social films keep their native ratios. Their explanatory copy uses the full reading width.
- Existing self-hosted fonts remain. Mobile prose is 16px with more comfortable leading; metadata is smaller and deliberate. Display weights, tracking, wrapping and font synthesis are controlled. No claim that CSS can make all platforms rasterize fonts identically.
- All nine curated works and all fifteen programme/archival works remain. The placement table now correctly records Ilden as the only featured hero film.

Browser review used the integrated browser, without Playwright. First review covered the low laptop composition, 390 × 664 mobile, social content, contact and full Ilden playback. Ilden played muted; Escape returned to the source action. Menu and its reduced-motion checkbox were exercised. That pass found a landscape composition issue; a dedicated layout corrected it. Confirmation at 320 × 568 and 640 × 390 showed the complete mark and film action within the viewport. Physical device input, mobile browser chrome and GPU performance were not measured.

Typecheck and lint pass, with six existing image-element warnings and no errors. The supplied Impeccable detector could not execute on this Windows installation (`The system cannot execute the specified program.`); visual and source checks were used. All four existing scoring/content tests and the production build pass. The root route was confirmed to expose the named Ilden action and contact link, without the film selector or floating pause button. The temporary viewport override was reset. No deployment or message sending was performed.
