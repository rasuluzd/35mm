"use client";

import { useContext, useEffect, useId, useRef } from "react";
import type { MediaAsset } from "@/lib/projects";
import { MotionMedia } from "../motion-media";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Attention, FilmField } from "./film-field";
import { DirectorsShell, Mark } from "./shared";
import { SplitNavigation } from "./navigation";
import { KlippetWork } from "./klippet-work";
import { loadScrollMotion } from "./scroll-motion";
import "./kryssfelt-home.css";

// The hero is the studio's front-page reel, silent; phones get a centred 9:16 crop. Cut by scripts/encode-films.py.
const reel: MediaAsset = {
  src: "/media/films/showreel.mp4", poster: "/media/films/showreel.webp", mobileSrc: "/media/films/showreel-mobile.mp4", mobilePoster: "/media/films/showreel-mobile.webp",
  aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%", alt: "", status: "final",
};

/** The scroll withdrawal holds still while the menu, the player or a manual pause has the screen. */
function holdScroll(timeline: gsap.core.Timeline | null, playing: boolean) {
  const trigger = timeline?.scrollTrigger;
  if (playing) trigger?.enable(false, false);
  else { trigger?.disable(false, false); trigger?.getTween()?.pause(); }
}

function KryssfeltOpening() {
  const { t } = useLanguage();
  const { playing, reduced } = useMotion();
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const playingNow = useRef(playing);
  const slot = useId();
  const active = useContext(Attention) === slot;

  useEffect(() => {
    if (!root.current || reduced) return;
    let context: gsap.Context | undefined;
    let cancelled = false;
    void loadScrollMotion().then(gsap => {
      if (cancelled || !root.current) return;
      context = gsap.context(() => {
        // The hero completes its own composition before the film programme starts.
        timeline.current = gsap.timeline({ scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom 24%", scrub: .25,
        } })
          .to(".kf-opening-mark", { yPercent: -32, scale: .86, opacity: 0, duration: .6, ease: "power1.in" }, 0)
          .to(".kf-opening-caption", { y: -18, opacity: 0, duration: .32, ease: "power1.in" }, 0)
          .to(".kf-opening-pictures", { yPercent: 12, duration: 1, ease: "none" }, 0)
          .to(".kf-opening-media", { scale: 1.055, duration: 1, ease: "none" }, 0);
      }, root);
      holdScroll(timeline.current, playingNow.current);
    });
    return () => { cancelled = true; context?.revert(); timeline.current = null; };
  }, [reduced]);

  useEffect(() => {
    playingNow.current = playing;
    holdScroll(timeline.current, playing);
  }, [playing, reduced]);

  return <section className="kf-opening" ref={root} aria-label={t("35MM, film and VFX studio", "35MM, film- og VFX-studio")}>
    <div className="kf-opening-frame" data-preview-slot={slot}>
      <div className="kf-opening-pictures" aria-hidden="true">
        <MotionMedia media={reel} active={active} priority className="kf-opening-media" />
      </div>
      <div className="kf-opening-shade" aria-hidden="true" />
      <h1 className="kf-opening-mark"><Mark /><span className="sr-only">{t("Film and VFX studio", "Film- og VFX-studio")}</span></h1>
      <div className="kf-opening-caption"><p>{t("Commercials, social content and 3D. For every industry.", "Reklamefilm, sosiale medier og 3D. For alle bransjer.")}</p><a href="#work">{t("Watch the work", "Se arbeidet")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></a></div>
    </div>
  </section>;
}

export function KryssfeltExperience() {
  return <DirectorsShell concept="second fc-cut fc-dybde bf-site ss-system dy-system kf-site kf-front" navigation={<SplitNavigation concise />}>
    <FilmField className="kf-home"><KryssfeltOpening /><KlippetWork /></FilmField>
  </DirectorsShell>;
}
