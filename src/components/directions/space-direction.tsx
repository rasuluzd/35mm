"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { projects } from "@/lib/projects";
import { categoryLabel, label, localizedProject } from "@/lib/language";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { MotionToggle, useMotion } from "../motion-provider";
import { Arrow } from "../icons";
import "./space-direction.css";

export function SpaceDirection() {
  const { locale, t } = useLanguage();
  const { playing } = useMotion();
  const localProjects = useMemo(() => projects.map((project) => localizedProject(project, locale)), [locale]);
  const [street, court, night, boxer] = localProjects;
  const nightSection = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = nightSection.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      const progress = Math.max(0, Math.min(1, (window.innerHeight - element.getBoundingClientRect().top) / (window.innerHeight * 0.8)));
      element.style.setProperty("--v-space-aperture", playing ? String(1 - progress) : "0");
      frame = 0;
    };
    const scroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      window.cancelAnimationFrame(frame);
    };
  }, [playing]);

  return <div className="v-space">
    <section className="v-space-opening" aria-labelledby="v-space-title">
      <h1 id="v-space-title" className="v-space-title">
        <span>{t("It happens", "Det skjer")}</span>
        <span>{t("between", "mellom")}</span>
        <span>{t("frames.", "bildene.")}</span>
      </h1>

      <figure className="v-space-street">
        <Link className="v-space-image-link" href={`/work/${street.slug}`} aria-label={`${t("View", "Se")} ${street.title}`}>
          <MotionMedia media={street.hero} priority sizes="(max-width: 700px) 78vw, 48vw" />
          <span className="v-space-image-arrow"><Arrow diagonal /></span>
        </Link>
        <figcaption className="v-space-caption">
          <Link href={`/work/${street.slug}`}>{street.title} <Arrow diagonal /></Link>
          <span>{categoryLabel(street.category, locale)}</span>
        </figcaption>
      </figure>

      <figure className="v-space-boxer">
        <Link className="v-space-image-link" href={`/work/${boxer.slug}`} aria-label={`${t("View", "Se")} ${boxer.title}`}>
          <Image src={boxer.hero.mobilePoster || boxer.hero.poster} alt={boxer.hero.alt} fill sizes="(max-width: 700px) 44vw, 23vw" unoptimized />
          <span className="v-space-image-arrow"><Arrow diagonal /></span>
        </Link>
        <figcaption className="v-space-caption">
          <Link href={`/work/${boxer.slug}`}>{boxer.title} <Arrow diagonal /></Link>
        </figcaption>
      </figure>

      <div className="v-space-opening-copy">
        <p>{t("A look. A pause. A feeling that stays. We make films with room for all three.", "Et blikk. En pause. En følelse som blir igjen. Vi lager film med plass til alt.")}</p>
        <div className="v-space-opening-actions">
          <Link className="v-space-text-link" href="/work">{t("Explore the films", "Utforsk filmene")} <Arrow /></Link>
          <MotionToggle className="v-space-motion" />
        </div>
        <span className="v-space-source-note">{label(street, locale)}</span>
      </div>
    </section>

    <section className="v-space-night" ref={nightSection} aria-labelledby="v-space-night-title">
      <div className="v-space-night-frame">
        <MotionMedia media={night.hero} sizes="100vw" />
        <div className="v-space-night-shade" />
      </div>
      <div className="v-space-night-content">
        <h2 id="v-space-night-title">{t("And then,", "Og så,")}<span>{t("a feeling.", "en følelse.")}</span></h2>
        <div className="v-space-night-bottom">
          <MotionToggle className="v-space-motion" />
          <Link href={`/work/${night.slug}`} className="v-space-night-link"><span>{night.title}<small>{label(night, locale)}</small></span><Arrow diagonal /></Link>
        </div>
      </div>
    </section>

    <section className="v-space-invitation" aria-labelledby="v-space-invitation-title">
      <div className="v-space-invitation-heading">
        <h2 id="v-space-invitation-title">{t("Something", "Noe")}<span>{t("worth feeling.", "å kjenne på.")}</span></h2>
        <p>{t("From the first thought to the last cut. 35MM is a film and visual production studio by Syntax.", "Fra den første tanken til det siste klippet. 35MM er et studio for film og visuell produksjon, en del av Syntax.")}</p>
        <Link className="v-space-text-link" href="/studio">{t("Meet the studio", "Bli kjent med studioet")} <Arrow /></Link>
      </div>
      <div className="v-space-selection">
        {[street, court, boxer].map((project) => <Link href={`/work/${project.slug}`} key={project.slug} className="v-space-selection-link">
          <span>{project.title}</span><small>{categoryLabel(project.category, locale)}</small><Arrow diagonal />
        </Link>)}
        <Link className="v-space-contact" href="/contact"><span>{t("Have a feeling?", "Har du en idé?")}<strong>{t("Let's make a film.", "La oss lage film.")}</strong></span><Arrow diagonal /></Link>
      </div>
    </section>
  </div>;
}
