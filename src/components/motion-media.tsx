"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { useMotion } from "./motion-provider";
import { useLanguage } from "./language-provider";
import { localizedText } from "@/lib/language";
import { onUserGesture } from "@/lib/user-gesture";
const noSubscription = () => () => {};
/** `loop={false}` plays a film once and holds its last frame; it is never restarted from there.
 *  `cue` loads an inactive film and holds its first frame, so it starts the moment it is made active. */
export function MotionMedia({ media, active = true, cue = false, loop = true, priority = false, deferPoster = false, mobilePlayback = true, className = "", sizes = "100vw", onVideo }: { media: MediaAsset; active?: boolean; cue?: boolean; loop?: boolean; priority?: boolean | "eager"; deferPoster?: boolean; mobilePlayback?: boolean; className?: string; sizes?: string; onVideo?: (video: HTMLVideoElement | null) => void }) {
  const root = useRef<HTMLDivElement>(null); const video = useRef<HTMLVideoElement>(null); const { playing } = useMotion();
  const { locale, t } = useLanguage();
  const [ready, setReady] = useState(false); const [failed, setFailed] = useState(false);
  // A deferred poster is left out of the server HTML and requested after hydration, so it never competes with the opening frame.
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const poster = !deferPoster || hydrated;
  // Components that follow the picture (a reel's shot, a breakdown's stage) get the element; the loading rules stay here.
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; onVideo?.(element); }, [onVideo]);
  useEffect(() => {
    const player = video.current; const element = root.current;
    if (!player || !element || !media.src) return;
    let visible = false; let releaseTimer: ReturnType<typeof setTimeout> | undefined; const mobile = window.matchMedia("(max-width: 700px)");
    const release = () => { if (player.hasAttribute("src")) { player.removeAttribute("src"); player.load(); } };
    const sync = () => {
      clearTimeout(releaseTimer);
      const source = mobile.matches && media.mobileSrc ? media.mobileSrc : media.src!;
      // A paused frame must still match the current composition after a breakpoint change.
      if (player.hasAttribute("src") && player.getAttribute("src") !== source) release();
      const allowed = visible && !document.hidden && playing && (mobilePlayback || !mobile.matches);
      if (allowed && !active && cue) {
        if (player.getAttribute("src") !== source) { player.preload = "auto"; player.src = source; player.load(); }
        player.pause();
        return;
      }
      if (!allowed || !active) {
        player.pause();
        // Keep a short return-to-frame buffer, then release decoder/network resources.
        if (!visible || document.hidden || !playing) releaseTimer = setTimeout(release, 12000);
        return;
      }
      if (player.getAttribute("src") !== source) { player.src = source; player.load(); }
      if (!loop && player.ended) return;
      player.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.08 });
    observer.observe(element); document.addEventListener("visibilitychange", sync); mobile.addEventListener("change", sync);
    // Where the phone refused to start the preview on its own, the visitor's next tap starts it.
    const stopGesture = onUserGesture(sync);
    return () => { stopGesture(); observer.disconnect(); clearTimeout(releaseTimer); document.removeEventListener("visibilitychange", sync); mobile.removeEventListener("change", sync); player.pause(); };
  }, [media, active, cue, loop, playing, mobilePlayback]);
  return <div ref={root} className={`motion-media ${className} ${ready && !failed ? "media-ready" : ""}`} style={{ "--media-position": media.position, "--mobile-position": media.mobilePosition, "--media-ratio": media.aspectRatio } as CSSProperties}>
    <picture>{media.mobilePoster && <source media="(max-width: 700px)" srcSet={poster ? media.mobilePoster : undefined} />}
      {/* Pre-encoded responsive video poster. */}
      <img src={poster ? media.poster : undefined} alt={poster ? localizedText(media.alt, locale) : ""} sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority === true ? "high" : "auto"} decoding="async" />
    </picture>
    {media.src && <video ref={attach} muted loop={loop} playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => { setReady(true); setFailed(false); }} onLoadStart={() => setReady(false)} onEmptied={() => setReady(false)} onError={() => { if (video.current?.hasAttribute("src")) setFailed(true); }} />}
    {failed && <span className="media-fallback">{t("Still frame / motion unavailable", "Stillbilde / avspilling utilgjengelig")}</span>}
  </div>;
}
