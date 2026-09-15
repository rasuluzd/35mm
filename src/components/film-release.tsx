import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/projects";
import { categoryLabel, localizedProject, type Locale } from "@/lib/language";
import { Arrow } from "./icons";
export function FilmRelease({ project: source, locale, large = false }: { project: Project; locale: Locale; large?: boolean }) {
  const project = localizedProject(source, locale);
  return <article className={`film-release ${large ? "release-large" : ""}`}><Link href={`/work/${project.slug}`} className="release-image" aria-label={`${locale === "nb" ? "Utforsk" : "Explore"} ${project.title}`}><Image src={project.hero.poster} alt={project.hero.alt} fill sizes={large ? "(max-width:700px) 100vw, 60vw" : "(max-width:700px) 100vw, 40vw"} style={{ objectFit: "cover", objectPosition: project.hero.position }} /><span className="release-open"><Arrow diagonal /></span></Link><div className="release-caption"><div><h3><Link href={`/work/${project.slug}`}>{project.title}</Link></h3></div><span>{categoryLabel(project.category, locale)}{project.year !== undefined && ` / ${project.year}`}<br />{project.study ? locale === "nb" ? "Filmstudie / Lisensierte opptak" : "Study / Licensed footage" : project.client}</span></div></article>;
}
