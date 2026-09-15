"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/lib/projects";
import { useLanguage } from "./language-provider";
import { MotionMedia } from "./motion-media";
import { MotionToggle, useMotion } from "./motion-provider";
import { FilmPlayer } from "./film-player";
import { Arrow } from "./icons";

/** A fixed opening shot and a single shutter reveal; no scene selector. */
export function Hero({ project }: { project: Project }) {
  const { t } = useLanguage(); const { playing } = useMotion();
  const [openingComplete, setOpeningComplete] = useState(false);
  return <section className={`street-opening ${playing && !openingComplete ? "is-running" : "is-still"}`} onAnimationEnd={event => { if (event.animationName === "title-print") setOpeningComplete(true); }} aria-label={t("35MM. Film and VFX production.", "35MM. Film- og VFX-produksjon.")}>
    <div className="street-opening-image"><MotionMedia media={project.hero} priority /><div className="street-opening-shade" /></div>
    <div className="street-shutter" aria-hidden="true" />
    <div className="street-opening-top"><span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span><p>{t("For brands. Artists. Culture.", "For merkevarer. Artister. Kultur.")}</p></div>
    <h1 className="street-title"><span>Film</span><span>+ VFX</span></h1>
    <div className="street-opening-caption"><p>{t("From the first idea", "Fra første idé")}<br />{t("to the final frame.", "til siste bilde.")}</p><Link href="/contact">{t("Let’s make it", "La oss lage det")}<Arrow diagonal /></Link></div>
    <div className="street-opening-logo" aria-hidden="true"><Image src="/brand/35mm.svg" alt="" width={955} height={308} preload /></div>
    <div className="street-opening-tools" onClick={() => setOpeningComplete(true)}><a href="#selected-work">{t("Keep watching", "Se videre")}<Arrow /></a><span>{project.study ? `${t("Licensed film study", "Lisensiert filmstudie")} / ${project.authorship[0]?.name || project.title}` : project.title}</span><div>{project.film && <FilmPlayer film={project.film} title={project.title} study={project.study} />}<MotionToggle /></div></div>
  </section>;
}
