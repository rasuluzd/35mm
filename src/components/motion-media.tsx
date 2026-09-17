"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { useMotion } from "./motion-provider";
import { useLanguage } from "./language-provider";
import { localizedText } from "@/lib/language";
export function MotionMedia({ media, active = true, priority = false, mobilePlayback = true, className = "", sizes = "100vw" }: { media: MediaAsset; active?: boolean; priority?: boolean; mobilePlayback?: boolean; className?: string; sizes?: string }) {
  const root = useRef<HTMLDivElement>(null); const video = useRef<HTMLVideoElement>(null); const { playing } = useMotion();
  const { locale, t } = useLanguage();
  const [ready, setReady] = useState(false); const [failed, setFailed] = useState(false);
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
      if (!visible || document.hidden || !active || !playing || (!mobilePlayback && mobile.matches)) {
        player.pause();
        // Keep a short return-to-frame buffer, then release decoder/network resources.
        if (!visible || document.hidden || !playing) releaseTimer = setTimeout(release, 12000);
        return;
      }
      if (player.getAttribute("src") !== source) { player.src = source; player.load(); }
      player.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.08 });
    observer.observe(element); document.addEventListener("visibilitychange", sync); mobile.addEventListener("change", sync);
    return () => { observer.disconnect(); clearTimeout(releaseTimer); document.removeEventListener("visibilitychange", sync); mobile.removeEventListener("change", sync); player.pause(); };
  }, [media, active, playing, mobilePlayback]);
  return <div ref={root} className={`motion-media ${className} ${ready && !failed ? "media-ready" : ""}`} style={{ "--media-position": media.position, "--mobile-position": media.mobilePosition, "--media-ratio": media.aspectRatio } as CSSProperties}>
    <picture>{media.mobilePoster && <source media="(max-width: 700px)" srcSet={media.mobilePoster} />}
      {/* Pre-encoded responsive video poster. */}
      <img src={media.poster} alt={localizedText(media.alt, locale)} sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
    </picture>
    {media.src && <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => { setReady(true); setFailed(false); }} onLoadStart={() => setReady(false)} onEmptied={() => setReady(false)} onError={() => { if (video.current?.hasAttribute("src")) setFailed(true); }} />}
    {failed && <span className="media-fallback">{t("Still frame / motion unavailable", "Stillbilde / avspilling utilgjengelig")}</span>}
  </div>;
}
