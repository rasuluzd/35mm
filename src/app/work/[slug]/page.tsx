import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import { localizedProject } from "@/lib/language";
import { workNotes } from "@/lib/work-notes";
import { projectTitle } from "@/lib/display-film-title";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { ProjectExperience } from "@/components/directors-cut/project-page";
import { JsonLd, workPageData } from "@/lib/structured-data";
import { workId, workPath, workSlug } from "@/lib/work-paths";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return projects.filter((project) => project.archiveStatus === "published").map(({ slug }) => ({ slug: workSlug(slug) })); }
export async function generateMetadata({ params }: Props) {
  const locale = await getLanguage(); const source = getProject(workId((await params).slug));
  if (!source) return { title: locale === "nb" ? "Fant ikke prosjektet" : "Project not found" };
  const project = localizedProject(source, locale);
  return pageMetadata(projectTitle(source.slug, project.title), workPath(project.slug), workNotes[source.slug]?.[locale] || project.description, `${workPath(project.slug)}/opengraph-image`, locale);
}

export default async function ProjectPage({ params }: Props) {
  const source = getProject(workId((await params).slug)); if (!source) notFound();
  const locale = await getLanguage(); const project = localizedProject(source, locale);
  const data = workPageData({ slug: source.slug, title: projectTitle(source.slug, project.title), description: workNotes[source.slug]?.[locale] || project.description, image: source.socialImage, year: source.year, genre: project.category }, locale);
  return <DirectorsSurface><ProjectExperience id={source.slug} /><JsonLd data={data} /></DirectorsSurface>;
}
