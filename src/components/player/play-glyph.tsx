import "./play.css";

/** The one play mark on the site: a filled triangle with softened corners, optically centred in its box.
 *  Its centroid (12.19) and the centre of the circle through its corners (11.86) sit within 0.2 of the box centre,
 *  so whatever holds it centres the box and adds no nudge of its own. */
export function PlayGlyph({ className = "" }: { className?: string }) {
  return <svg className={`play-glyph ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M7.6 5.6v12.8c0 1 1.1 1.6 1.9 1.1l10.1-6.4c.8-.5.8-1.7 0-2.2L9.5 4.5C8.7 4 7.6 4.6 7.6 5.6Z" fill="currentColor" />
  </svg>;
}

/** The round play button for a picture: 52 (small), 64 or 84 (large), or any size through --disc. */
export function PlayDisc({ size, className = "" }: { size?: "small" | "large"; className?: string }) {
  return <span className={`play-disc${size ? ` play-disc-${size}` : ""} ${className}`}><PlayGlyph /></span>;
}

export function PauseGlyph({ className = "" }: { className?: string }) {
  return <svg className={`play-glyph ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="6.5" y="5" width="3.6" height="14" rx="1" fill="currentColor" /><rect x="13.9" y="5" width="3.6" height="14" rx="1" fill="currentColor" />
  </svg>;
}

/** Sound on: shown beside a runtime so a visitor knows the film plays with sound. */
export function SoundGlyph({ muted = false, className = "" }: { muted?: boolean; className?: string }) {
  return <svg className={`play-glyph ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3z" fill="currentColor" />
    {muted ? <path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      : <path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}
  </svg>;
}
