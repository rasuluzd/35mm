import type { CSSProperties } from "react";
import type { Project } from "@/lib/projects";
import { selectedStillFor } from "@/lib/selected-stills";
import { categoryLabel, localizedProject, localizedText, type Locale } from "@/lib/language";
import { displayFilmTitle } from "@/lib/display-film-title";
import { ArchiveOriginLink } from "./archive-origin-link";
import { PosterImage } from "./poster-image";

// A server-rendered poster, never an idle video player. Large archives stay light.
export function ProjectLink({ project: source, index = 0, locale = "nb", featured = false }: { project: Project; index?: number; locale?: Locale; featured?: boolean }) {
  const project = localizedProject(source, locale);
  const title = displayFilmTitle(project.slug, project.title);
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const directors = project.directors.map((director) => director.name).join(", ") || project.director;
  const byline = directors ? `${t("Direction", "Regi")}: ${directors}` : project.authorship.map((credit) => `${localizedText(credit.role, locale)}: ${credit.name}`).join(" / ");
  return <article className={`archive-project${featured ? " archive-project--featured" : ""}`} data-work-id={project.slug} data-portrait={project.hero.aspectRatio === "9 / 16"} style={{ "--project-ratio": project.hero.aspectRatio } as CSSProperties}>
    <ArchiveOriginLink href={`/work/${project.slug}`} className="archive-project-link" prefetch={false} aria-label={`${t("Explore", "Utforsk")} ${title}${project.study ? `, ${t("licensed motion study", "lisensiert filmstudie")}` : ""}`}>
      <div className="archive-poster">
        <PosterImage src={selectedStillFor(project.slug, project.hero.poster)} alt={project.hero.alt} fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} fill preload={featured && index === 0} sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 959px) 48vw, 45vw" style={{ objectPosition: project.hero.position }} />
      </div>
      <div className="archive-project-caption">
        <div className="archive-project-title"><h3>{title}</h3>{project.year !== undefined && <span>{project.year}</span>}</div>
        <div className="archive-project-meta"><span>{categoryLabel(project.category, locale)}{project.client ? ` / ${project.client}` : ""}{featured && project.year !== undefined && ` / ${project.year}`}</span>{project.study && <span>{t("Licensed study", "Lisensiert studie")}</span>}</div>
        {byline && <p className="archive-author">{byline}</p>}
      </div>
    </ArchiveOriginLink>
  </article>;
}
