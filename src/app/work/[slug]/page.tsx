import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import { localizedProject } from "@/lib/language";
import { workNotes } from "@/lib/work-notes";
import { displayFilmTitle } from "@/lib/display-film-title";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { ProjectExperience } from "@/components/directors-cut/project-page";
import { JsonLd, workPageData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return projects.filter((project) => project.archiveStatus === "published").map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) {
  const locale = await getLanguage(); const source = getProject((await params).slug);
  if (!source) return { title: locale === "nb" ? "Fant ikke prosjektet" : "Project not found" };
  const project = localizedProject(source, locale);
  return pageMetadata(displayFilmTitle(source.slug, project.title), `/work/${project.slug}`, workNotes[source.slug]?.[locale] || project.description, `/work/${project.slug}/opengraph-image`, locale);
}

export default async function ProjectPage({ params }: Props) {
  const source = getProject((await params).slug); if (!source) notFound();
  const locale = await getLanguage(); const project = localizedProject(source, locale);
  const data = workPageData({ slug: source.slug, title: displayFilmTitle(source.slug, project.title), description: workNotes[source.slug]?.[locale] || project.description, image: source.socialImage, year: source.year, genre: project.category }, locale);
  return <DirectorsSurface><ProjectExperience id={source.slug} /><JsonLd data={data} /></DirectorsSurface>;
}
