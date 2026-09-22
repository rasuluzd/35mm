"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilm } from "@/lib/original-films";
import { MotionMedia } from "../motion-media";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Attention, FilmField } from "./film-field";
import { DirectorsShell, Mark } from "./shared";
import { SplitNavigation } from "./navigation";
import { KlippetWork } from "./klippet-work";
import "./kryssfelt-home.css";

const openingFilms = ["ilden", "the-team", "solstreif"] as const;
const openingMedia = openingFilms.map(id => {
  const media = originalFilm(id).media;
  return { ...media, mobileSrc: media.src, mobilePoster: media.poster };
});

type Plane = "main" | "companion";
type Programme = { main: number; companion: number; outgoing: { plane: Plane; index: number } | null };

function KryssfeltOpening() {
  const { t } = useLanguage();
  const { playing, reduced } = useMotion();
  const [programme, setProgramme] = useState<Programme>({ main: 0, companion: 1, outgoing: null });
  const nextPlane = useRef<Plane>("companion");
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const slot = useId();
  const active = useContext(Attention) === slot;
  const running = active && playing;

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(timer);
      if (document.hidden) return;
      timer = setInterval(() => {
        const plane = nextPlane.current;
        nextPlane.current = plane === "main" ? "companion" : "main";
        // Change one field at a time; the other anchors the composition.
        setProgramme(previous => ({
          ...previous,
          [plane]: 3 - previous.main - previous.companion,
          outgoing: { plane, index: previous[plane] },
        }));
      }, 8000);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", sync); };
  }, [running]);

  useEffect(() => {
    if (!root.current || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      // The hero completes its own composition before the film programme starts.
      timeline.current = gsap.timeline({ scrollTrigger: {
        trigger: root.current, start: "top top", end: "bottom 24%", scrub: .25,
      } })
        .to(".kf-opening-mark", { yPercent: -32, scale: .86, opacity: 0, duration: .6, ease: "power1.in" }, 0)
        .to(".kf-opening-caption", { y: -18, opacity: 0, duration: .32, ease: "power1.in" }, 0)
        .to(".kf-opening-pictures", { yPercent: 12, duration: 1, ease: "none" }, 0)
        .to(".kf-plane-main", { scale: 1.055, duration: 1, ease: "none" }, 0);
    }, root);
    return () => { context.revert(); timeline.current = null; };
  }, [reduced]);

  useEffect(() => {
    const trigger = timeline.current?.scrollTrigger;
    if (playing) trigger?.enable(false, false);
    else { trigger?.disable(false, false); trigger?.getTween()?.pause(); }
  }, [playing, reduced]);

  function planeMedia(plane: Plane) {
    const outgoing = running && programme.outgoing?.plane === plane ? programme.outgoing.index : null;
    const indices = outgoing === null ? [programme[plane]] : [outgoing, programme[plane]];
    return indices.map(index => <div key={openingFilms[index]} data-film={openingFilms[index]}
      className={`kf-reel-frame${outgoing !== null && index === programme[plane] ? " is-entering" : ""}`}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && index === programme[plane]) {
          setProgramme(previous => previous.outgoing?.plane === plane ? { ...previous, outgoing: null } : previous);
        }
      }}>
      <MotionMedia media={openingMedia[index]} active={active} priority className="kf-opening-media" />
    </div>);
  }

  return <section className="kf-opening" ref={root} aria-label={t("35mm — film and creative production", "35mm — film og kreativ produksjon")}>
    <div className="kf-opening-frame" data-preview-slot={slot}>
      <div className="kf-opening-pictures" aria-hidden="true">
        <div className="kf-plane-main">{planeMedia("main")}</div>
        <div className="kf-plane-companion">{planeMedia("companion")}</div>
      </div>
      <div className="kf-opening-shade" aria-hidden="true" />
      <h1 className="kf-opening-mark"><Mark /><span className="sr-only">{t("Film and creative production", "Film og kreativ produksjon")}</span></h1>
      <div className="kf-opening-caption"><p>{t("Film and VFX studio for brands, agencies and artists.", "Film- og VFX-studio for merkevarer, byråer og artister.")}</p><a href="#work">{t("Watch the work", "Se arbeidet")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></a></div>
    </div>
  </section>;
}

export function KryssfeltExperience() {
  return <DirectorsShell concept="second fc-cut fc-dybde bf-site ss-system dy-system kf-site" navigation={<SplitNavigation concise />}>
    <FilmField className="kf-home"><KryssfeltOpening /><KlippetWork /></FilmField>
  </DirectorsShell>;
}
