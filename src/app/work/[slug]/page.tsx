import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { FilmPlayer } from "@/components/film-player";
import { MotionMedia } from "@/components/motion-media";
import { FrameComparison } from "@/components/frame-comparison";
import { ProjectLink } from "@/components/project-link";
import { Arrow } from "@/components/icons";
import { getProject, getRelatedProjects, projects, type Credit, type ProjectModule, type ProjectStill } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import { categoryLabel, localizedMedia, localizedProject, localizedText, type Locale } from "@/lib/language";
import { workNotes } from "@/lib/work-notes";
import { originalFilms } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { ProjectExperience } from "@/components/directors-cut/project-page";
import "../../archive.css";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return projects.filter((project) => project.archiveStatus === "published").map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) {
  const locale = await getLanguage(); const source = getProject((await params).slug);
  if (!source) return { title: locale === "nb" ? "Fant ikke prosjektet" : "Project not found" };
  const project = localizedProject(source, locale);
  const metadata = pageMetadata(displayFilmTitle(source.slug, project.title), `/work/${project.slug}`, workNotes[source.slug]?.[locale] || `${project.description} ${project.study ? locale === "nb" ? "En midlertidig filmstudie med lisensierte opptak." : "A temporary motion study using licensed footage." : project.note}`, `/work/${project.slug}/opengraph-image`, locale);
  return source.archiveStatus === "unlisted" ? { ...metadata, robots: { index: false, follow: false } } : metadata;
}

function Credits({ items, locale }: { items: Credit[]; locale: Locale }) {
  return <dl className="project-credits">{items.map((credit, index) => <div key={`${credit.role}-${credit.name}-${index}`}><dt>{localizedText(credit.role, locale)}</dt><dd>{credit.url ? <a href={credit.url} target="_blank" rel="noreferrer">{localizedText(credit.name, locale)}<Arrow diagonal /></a> : localizedText(credit.name, locale)}</dd></div>)}</dl>;
}
function Still({ still, locale, number }: { still: ProjectStill; locale: Locale; number?: number }) {
  return <figure className="project-still"><div style={{ aspectRatio: still.aspectRatio }}><Image src={still.src} alt={localizedText(still.alt, locale)} fill sizes="(max-width: 700px) 90vw, 70vw" /></div>{still.caption?.[locale] && <figcaption>{number !== undefined && <span>{locale === "en" ? "Frame" : "Stillbilde"} {number}</span>}<p>{still.caption[locale]}</p></figcaption>}</figure>;
}
function ContentModule({ module, locale, study }: { module: ProjectModule; locale: Locale; study: boolean }) {
  if (module.type === "context") return <details className="project-editorial"><summary><h2>{module.title[locale]}</h2><Arrow diagonal /></summary><div><p>{module.body[locale]}</p>{module.detail && <p>{module.detail[locale]}</p>}</div></details>;
  if (module.type === "image") return <div className="project-module-image"><Still still={module.image} locale={locale} /></div>;
  if (module.type === "gallery") return module.images.length > 0 ? <section className="project-gallery-module"><h2>{module.title[locale]}</h2><div className="project-stills">{module.images.map((still, index) => <Still still={still} locale={locale} number={index + 1} key={`${still.src}-${index}`} />)}</div></section> : null;
  return module.media.src ? <section className="project-video-module"><h2>{module.title[locale]}</h2><div className="project-module-player" style={{ aspectRatio: module.media.aspectRatio }}><MotionMedia media={localizedMedia(module.media, locale)} active={false} /><FilmPlayer film={module.media} title={module.title[locale]} study={study} /></div></section> : null;
}

export default async function ProjectPage({ params }: Props) {
  const source = getProject((await params).slug); if (!source) notFound();
  if (originalFilms.some((film) => film.id === source.slug)) return <DirectorsSurface><ProjectExperience id={source.slug} /></DirectorsSurface>;
  const locale = await getLanguage(); const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const project = localizedProject(source, locale); const related = getRelatedProjects(source, 2);
  const portrait = project.hero.aspectRatio === "9 / 16";
  const principalCredits: Credit[] = [
    ...(project.client ? [{ role: t("Client", "Kunde"), name: project.client }] : []),
    ...project.directors.map((director) => ({ role: t("Direction", "Regi"), ...director })),
    ...(project.director && !project.directors.some((director) => director.name === project.director) ? [{ role: t("Direction", "Regi"), name: project.director }] : []),
    ...project.production.map((name) => ({ role: t("Production", "Produksjon"), name })),
    ...project.authorship.filter((author) => !source.credits.some((credit) => credit.name === author.name && credit.role === author.role)),
    ...project.credits,
  ];
  return <><main id="main" className="project-world">
    <section className={`project-screen${portrait ? " project-screen--portrait" : ""}`} aria-label={t(`${project.title}, moving image`, `${project.title}, levende bilde`)}>
      <div className="project-screen-media" style={{ aspectRatio: project.hero.aspectRatio }}><MotionMedia media={project.hero} priority /></div>
      <header className="project-heading"><Link href="/work#archive" className="project-back"><Arrow />{t("Back to work", "Tilbake til prosjektene")}</Link><h1>{project.title}</h1><p><span className="project-meta-value">{categoryLabel(project.category, locale)}</span>{project.year !== undefined && <span className="project-meta-value">{project.year}</span>}{project.study && <span>{t("Licensed motion study", "Lisensiert filmstudie")}</span>}</p></header>
      <div className="project-screen-controls">{project.film?.src ? <FilmPlayer film={project.film} title={project.title} study={project.study} /> : <span>{t("Selected frame", "Utvalgt stillbilde")}</span>}</div>
    </section>
    {(project.description !== project.title || project.note || principalCredits.length > 0 || project.study) && <section className="project-summary"><div className="project-summary-copy"><h2>{project.description}</h2>{!project.modules.some((module) => module.type === "context") && <p>{project.note}</p>}{project.study && <p className="project-disclosure">{t("Licensed footage study. Not a 35MM commission. Original footage and licence credited here.", "Studie med lisensierte opptak. Ikke en 35MM-produksjon. Originalopptak og lisens er kreditert her.")}</p>}</div>{principalCredits.length > 0 && <Credits items={principalCredits} locale={locale} />}</section>}
    {project.stills.length > 0 && <section className="project-stills" aria-label={t("Selected frames", "Utvalgte stillbilder")}>{project.stills.map((still, index) => <Still still={still} number={index + 1} locale={locale} key={`${still.src}-${index}`} />)}</section>}
    {project.modules.map((module) => <ContentModule key={module.id} module={module} locale={locale} study={project.study} />)}
    {project.breakdowns?.length ? <section className="project-extras"><h2>{t("Inside the image.", "Inni bildet.")}</h2>{project.breakdowns.map((breakdown) => <FrameComparison key={breakdown.before} breakdown={breakdown} />)}</section> : null}
    {project.vfxCredits.length > 0 && <section className="project-credit-section"><h2>{t("VFX credits", "VFX-kreditering")}</h2><Credits items={project.vfxCredits} locale={locale} /></section>}
    {project.postCredits.length > 0 && <section className="project-credit-section"><h2>{t("Post-production", "Etterarbeid")}</h2><Credits items={project.postCredits} locale={locale} /></section>}
    {project.deliverables?.length ? <section className="project-deliverables"><h2>{t("Deliverables", "Leveranser")}</h2><ul>{project.deliverables.map((deliverable) => <li key={deliverable}>{localizedText(deliverable, locale)}</li>)}</ul></section> : null}
    {project.alternateCuts.some((cut) => cut.media.src) && <section className="project-extras"><h2>{t("More from the project", "Mer fra prosjektet")}</h2><div className="project-extras-grid">{project.alternateCuts.filter((cut) => cut.media.src).map((cut) => <div key={cut.title}><h3>{cut.title}</h3><div className="project-module-player" style={{ aspectRatio: cut.media.aspectRatio }}><MotionMedia media={cut.media} active={false} /><FilmPlayer film={cut.media} title={cut.title} study={project.study} /></div></div>)}</div></section>}
    {project.bts.some((item) => item.media.src) && <section className="project-extras"><h2>{t("Behind the scenes", "Bak kamera")}</h2><div className="project-extras-grid">{project.bts.filter((item) => item.media.src).map((item) => <div key={item.title}><h3>{item.title}</h3><div className="project-module-player" style={{ aspectRatio: item.media.aspectRatio }}><MotionMedia media={item.media} active={false} /><FilmPlayer film={item.media} title={item.title} study={project.study} /></div></div>)}</div></section>}
    <div className="project-invitation"><p>{t("What are we making next?", "Hva skal vi lage nå?")}</p><Link href="/contact">{t("Start a project", "Start et prosjekt")}<Arrow diagonal /></Link></div>
    {related.length > 0 && <section className="project-related" aria-labelledby="related-heading"><div><h2 id="related-heading">{t("Keep watching", "Se videre")}</h2><Link href="/work#archive">{t("All work", "Alle prosjekter")}<Arrow /></Link></div><div className="archive-related-grid">{related.map((next, index) => <ProjectLink project={next} locale={locale} index={index} key={next.slug} />)}</div></section>}
  </main><Footer /></>;
}

