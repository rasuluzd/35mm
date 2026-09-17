import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/projects";
import { categoryLabel, localizedProject, localizedText, type Locale } from "@/lib/language";
import { Arrow } from "./icons";

// A server-rendered poster, never an idle video player. Large archives stay light.
export function ProjectLink({ project: source, index = 0, locale = "nb", featured = false }: { project: Project; index?: number; locale?: Locale; featured?: boolean }) {
  const project = localizedProject(source, locale);
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const directors = project.directors.map((director) => director.name).join(", ") || project.director;
  const byline = directors ? `${t("Direction", "Regi")}: ${directors}` : project.authorship.map((credit) => `${localizedText(credit.role, locale)}: ${credit.name}`).join(" / ");
  return <article className={`archive-project${featured ? " archive-project--featured" : ""}`} data-work-id={project.slug} data-portrait={project.hero.aspectRatio === "9 / 16"} style={{ "--project-ratio": project.hero.aspectRatio } as CSSProperties}>
    <Link href={`/work/${project.slug}`} className="archive-project-link" prefetch={false} aria-label={`${t("Explore", "Utforsk")} ${project.title}${project.study ? `, ${t("licensed motion study", "lisensiert filmstudie")}` : ""}`}>
      <div className="archive-poster">
        <Image src={project.hero.poster} alt={project.hero.alt} fill preload={featured && index === 0} sizes={featured ? "(max-width: 700px) 100vw, 50vw" : "(max-width: 600px) 100vw, (max-width: 1000px) 48vw, 31vw"} style={{ objectPosition: project.hero.position }} />
        <span className="archive-open"><Arrow diagonal /></span>
      </div>
      <div className="archive-project-caption">
        <div className="archive-project-title"><h3>{project.title}</h3>{project.year !== undefined && <span>{project.year}</span>}</div>
        <div className="archive-project-meta"><span>{categoryLabel(project.category, locale)}{project.client ? ` / ${project.client}` : ""}{featured && project.year !== undefined && ` / ${project.year}`}</span>{project.study && <span>{t("Licensed study", "Lisensiert studie")}</span>}</div>
        {byline && <p className="archive-author">{byline}</p>}
      </div>
    </Link>
  </article>;
}
