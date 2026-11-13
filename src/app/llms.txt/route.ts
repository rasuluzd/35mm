import { projects } from "@/lib/projects";
import { services } from "@/lib/services";
import { company, contactEmail, contactPhone, siteUrl } from "@/lib/site";
import { peopleList } from "@/lib/studio";
import { workNotes } from "@/lib/work-notes";
import { displayFilmTitle } from "@/lib/display-film-title";
import { localizedProject } from "@/lib/language";
import { workPath } from "@/lib/work-paths";

export const dynamic = "force-static";

// A plain summary for AI assistants and answer engines (llmstxt.org), built from the same data as the pages.
export function GET() {
  const work = projects.filter(project => project.archiveStatus === "published").map(source => {
    const project = localizedProject(source, "nb");
    return `- [${displayFilmTitle(source.slug, project.title)}](${siteUrl}${workPath(source.slug)}): ${workNotes[source.slug]?.nb || project.description}`;
  });
  const body = `# 35MM

> 35MM er et film- og VFX-studio i Oslo. Vi lager reklamefilm, kampanjefilm, innhold til sosiale medier og 3D/CGI for bedrifter i alle bransjer: idé, regi, opptak, klipp og ferdigstilling. 35MM (trettifem.no) drives av ${company.name}.

In English: 35MM is a film and VFX studio in Oslo, Norway, making commercials, campaign films, social media video and 3D/CGI for businesses in every industry.

- Kontakt: ring ${contactPhone} (+47) eller skriv til ${contactEmail}. Forespørselsskjema: ${siteUrl}/contact
- Adresse: ${company.street}, ${company.postal}
- Selskap: ${company.name}, org.nr. ${company.orgNumber}
- Folka bak 35MM: ${peopleList("og")}

## Tjenester

${services.map(service => `- [${service.title.nb}](${siteUrl}/services/${service.slug}): ${service.summary.nb} ${service.lead.nb}`).join("\n")}
- [3D og CGI](${siteUrl}/services/3d-modellering): Produkter, logoer og miljøer i 3D.

## Arbeid

${work.join("\n")}

## Mer

- [Alle tjenester](${siteUrl}/services)
- [Alt arbeid](${siteUrl}/work)
- [Studio](${siteUrl}/studio)
- [Personvern](${siteUrl}/privacy)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
