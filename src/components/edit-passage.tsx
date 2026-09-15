"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { projects } from "@/lib/projects";
import { categoryLabel, label, localizedProject } from "@/lib/language";
import { useLanguage } from "./language-provider";
import { MotionMedia } from "./motion-media";
import { MotionToggle, useMotion } from "./motion-provider";
import { Arrow } from "./icons";
export function EditPassage() {
  const { locale, t } = useLanguage();
  const project = useMemo(() => localizedProject(projects[2], locale), [locale]);
  const [firstWord, ...lastWords] = project.title === "Nattskift" ? ["Natt", "skift"] : project.title.split(" ");
  const root = useRef<HTMLElement>(null); const { reduced } = useMotion();
  useEffect(() => {
    const element = root.current; if (!element || reduced) return; let frame = 0;
    const update = () => { const rect = element.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height * .2))); element.style.setProperty("--passage-progress", String(p)); frame = 0; };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", scroll, { passive: true }); update();
    return () => { window.removeEventListener("scroll", scroll); cancelAnimationFrame(frame); };
  }, [reduced]);
  return <section className="edit-passage" id="the-edit" ref={root} aria-label={`${project.title}, ${project.study ? t("motion study", "filmstudie") : t("film", "film")}`}>
    <div className="edit-image"><MotionMedia media={project.hero} /><div className="image-shade" /></div>
    <div className="edit-topline"><span>{t("A change of scenery.", "Et sceneskifte.")}</span><MotionToggle /></div>
    <Link href={`/work/${project.slug}`} className="edit-title"><h2 aria-label={project.title}>{firstWord}<br />{lastWords.length > 0 && <span>{lastWords.join(" ")}.</span>}</h2><span className="open-film"><Arrow diagonal />{project.study ? t("Explore study", "Se studien") : t("Explore film", "Se filmen")}</span></Link>
    <div className="edit-credit"><span>{categoryLabel(project.category, locale)}{project.year !== undefined && ` / ${project.year}`}</span><span>{label(project, locale)}</span></div>
  </section>;
}
