"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { originalFilm, type OriginalFilm } from "@/lib/original-films";
import { Arrow } from "../icons";
import { FilmPlayer } from "../film-player";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { MotionToggle, useMotion } from "../motion-provider";

export type HeroDirection = "original" | "cinemascope" | "titles" | "cut";
export function heroDirection(value: string | null): HeroDirection {
  return value === "cinemascope" || value === "titles" || value === "cut" ? value : "original";
}

const culture = originalFilm("ilden");
const campaign = originalFilm("the-team");
const portrait = originalFilm("texyy");
const sunlit = originalFilm("solstreif");

function Frame({ project, priority = false }: { project: OriginalFilm; priority?: boolean }) {
  return <div className="c-frame" style={{ "--frame-ratio": project.ratio } as CSSProperties}>
    <MotionMedia media={project.media} priority={priority} sizes="(max-width: 700px) 90vw, 70vw" />
  </div>;
}

/** Optional hero proposals, selected independently of the navigation header. */
export function CinematicOpening({ direction }: { direction: Exclude<HeroDirection, "original"> }) {
  const { t, locale } = useLanguage();
  const { playing, reduced } = useMotion();
  const root = useRef<HTMLElement>(null);
  const introduced = useRef<string | null>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || !playing || reduced || !window.IntersectionObserver || !HTMLElement.prototype.animate) return;
    const animations: Animation[] = [];
    let pending = 0;
    let visible = false;
    const entrance = () => {
      if (introduced.current === direction || document.hidden) return;
      introduced.current = direction;
      element.querySelectorAll<HTMLElement>(".c-title-line").forEach((line, index) => {
        animations.push(line.animate([
          { clipPath: "inset(0 0 92% 0)", transform: "translateY(16px)" },
          { clipPath: "inset(0)", transform: "translateY(0)" },
        ], { duration: 720, delay: index * 80, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
      });
      element.querySelectorAll<HTMLElement>(".c-frame").forEach((frame, index) => {
        animations.push(frame.animate([
          { clipPath: direction === "cut" ? "inset(0 10% 0 10%)" : "inset(12% 0 12% 0)", opacity: .65 },
          { clipPath: "inset(0)", opacity: 1 },
        ], { duration: 780, delay: index * 60, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
      });
    };
    const update = () => {
      pending = 0;
      if (!visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--c-scroll", Math.min(1, Math.max(0, -rect.top / rect.height)).toFixed(3));
    };
    const schedule = () => { if (visible && !document.hidden && !pending) pending = requestAnimationFrame(update); };
    const visibility = () => {
      if (document.hidden) animations.forEach(animation => animation.finish());
      else { if (visible) entrance(); schedule(); }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { entrance(); schedule(); }
      else animations.forEach(animation => animation.finish());
    });
    observer.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect(); cancelAnimationFrame(pending);
      animations.forEach(animation => animation.cancel());
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", visibility);
      element.style.removeProperty("--c-scroll");
    };
  }, [direction, playing, reduced]);

  const title = <h1 className="c-title"><span className="c-title-line">{t("The full", "Hele")}</span><span className="c-title-line">{t("picture.", "bildet.")}</span></h1>;
  return <section className={`c-opening c-${direction}`} ref={root} id="opening" aria-label={t("Creative production by 35MM", "Kreativ produksjon fra 35MM")}>
    <div className="c-stage" key={`${direction}-${locale}`}>
      {direction === "cinemascope" && <>
        <div className="c-screen"><Frame project={culture} priority /><div className="c-screen-shade" aria-hidden="true" /></div>
        {title}
        <div className="c-screen-caption"><Link href={`/work/${culture.id}`}>{culture.title}</Link><span>{t("Culture / Film", "Kultur / Film")}</span></div>
        <div className="c-film-control"><FilmPlayer film={culture.film} title={culture.title} /></div>
      </>}
      {direction === "titles" && <>
        {title}
        <div className="c-title-screen"><Frame project={campaign} priority /><div className="c-title-screen-caption"><Link href={`/work/${campaign.id}`}>{campaign.title}</Link><FilmPlayer film={campaign.film} title={campaign.title} /></div></div>
        <p className="c-signature">A Syntax production company</p>
      </>}
      {direction === "cut" && <>
        {title}
        <div className="c-cut-frames">
          <div className="c-cut-side"><Frame project={campaign} /><Link href={`/work/${campaign.id}`}>{campaign.title}</Link></div>
          <div className="c-cut-main"><Frame project={sunlit} priority /><div className="c-cut-caption"><Link href={`/work/${sunlit.id}`}>{sunlit.title}</Link><FilmPlayer film={sunlit.film} title={sunlit.title} /></div></div>
          <div className="c-cut-portrait"><Frame project={portrait} /><Link href={`/work/${portrait.id}`}>{portrait.title}</Link></div>
        </div>
      </>}
    </div>
    <div className="c-opening-bottom">
      <p>{t("Campaigns, films and content.", "Kampanjer, filmer og innhold.")}<br /><span>{t("Conceived and produced by 35MM.", "Utviklet og produsert av 35MM.")}</span></p>
      <a href="#work" className="c-explore">{t("See what we can make", "Se hva vi kan lage")}<span><Arrow /></span></a>
      <MotionToggle />
    </div>
  </section>;
}
