"use client";

import Link from "next/link";
import { cgiStudies } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { BackLink, SiteFrame } from "./site-content";
import { CgiReel, CgiStudyCase } from "./cgi-media";
import { Arrow, MoreServices, ServiceAsk } from "./services-parts";

export function ModellingPage() {
  const { t } = useLanguage();
  const steps = [
    { title: t("Starting point", "Grunnlag"), body: t("We start from what you have: product files, packaging artwork, the logo as vectors, sketches or reference images.", "Vi starter med det dere har: produktfiler, emballasjetrykk, logoen som vektor, skisser eller referansebilder.") },
    { title: t("Model", "Modell"), body: t("The object or room is built in Blender to real dimensions, with clean geometry that holds up in close-ups.", "Objektet eller rommet bygges i Blender i riktige mål, med ren geometri som tåler nærbilder.") },
    { title: t("Materials and light", "Materialer og lys"), body: t("Surfaces that behave as they would in light, lit the way we would light a film set.", "Overflater som oppfører seg riktig i lys, lyssatt slik vi ville lyssatt et filmsett.") },
    { title: t("Camera and motion", "Kamera og bevegelse"), body: t("Lens, framing and movement chosen for where the film will be seen.", "Objektiv, utsnitt og bevegelse velges etter hvor filmen skal vises.") },
    { title: t("Render and delivery", "Render og levering"), body: t("Finished films and images in the formats you need, or CGI composited into filmed footage.", "Ferdige filmer og bilder i formatene dere trenger, eller CGI satt inn i filmede opptak.") },
  ];
  const uses = [t("Products and packshots, without a physical sample or a photo shoot", "Produkter og packshots, uten fysisk eksemplar eller fotografering"), t("Logos and titles in 3D for intros, end cards and campaigns", "Logoer og titler i 3D til intro, sluttplakat og kampanjer"), t("Sets and environments that would be too expensive to build or travel to", "Miljøer og kulisser som ville vært for dyre å bygge eller reise til"), t("CGI moments added to filmed footage, for campaigns, music videos and social", "CGI-øyeblikk lagt inn i filmede opptak, til kampanjer, musikkvideoer og sosialt")];
  const formats = [t("Films in 16:9, 4:5 and 9:16", "Film i 16:9, 4:5 og 9:16"), t("Loops for websites and screens", "Loops til nettside og skjermer"), t("High-resolution stills", "Stillbilder i høy oppløsning"), t("CGI composited into filmed footage", "CGI satt inn i filmede opptak")];
  return <SiteFrame className="sv-page sd-page sd-cgi" type="3D modelling">
    <header className="cg-hero">
      <div className="cg-hero-copy">
        <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
        <h1>{t("3D and CGI", "3D og CGI")}</h1>
        <p className="sd-lead">{t("Products, logos and sets in 3D.", "Produkter, logoer og miljøer i 3D.")}</p>
        <p>{t("We model, light and animate in Blender, as films of their own or composited into footage. Useful when the product isn't ready, the set doesn't exist or the shot can't be filmed.", "Vi modellerer, lyssetter og animerer i Blender, som egne filmer eller satt inn i opptak. Nyttig når produktet ikke er klart, kulissen ikke finnes eller bildet ikke kan filmes.")}</p>
        <div className="cg-hero-actions">
          <Link className="sd-ask-cta" href={`/contact?type=${encodeURIComponent("3D modelling")}`}>{t("Talk to us about 3D", "Snakk med oss om 3D")}<Arrow /></Link>
          <a className="cg-hero-more" href="#studier">{t("See the three studies", "Se de tre studiene")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></a>
        </div>
      </div>
      <CgiReel variant="hero" priority sizes="(max-width: 899px) 100vw, 40vw" />
    </header>
    <section className="cg-studies" id="studier" aria-labelledby="cg-studies-title">
      <header className="cg-studies-head">
        <h2 id="cg-studies-title">{t("Three studies", "Tre studier")}</h2>
        <p>{t("Each one runs from model to light to the finished image; press a stage to jump to it. Our own studies, made in Blender. Not client projects.", "Hver studie går fra modell til lys til ferdig bilde. Trykk på et trinn for å hoppe dit. Egne studier laget i Blender, ikke kundeprosjekter.")}</p>
      </header>
      <div className="cg-studies-list">{cgiStudies.map((study, index) => <CgiStudyCase key={study.id} study={study} index={index} count={cgiStudies.length} />)}</div>
    </section>
    <section className="cg-process" aria-labelledby="cg-process-title">
      <h2 id="cg-process-title">{t("How we work", "Slik jobber vi")}</h2>
      <ol>{steps.map((step, index) => <li key={step.title}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
    </section>
    <section className="cg-deliver">
      <div><h2>{t("Used for", "Brukes til")}</h2><ul>{uses.map(use => <li key={use}>{use}</li>)}</ul></div>
      <div><h2>{t("Delivered as", "Leveres som")}</h2><ul>{formats.map(format => <li key={format}>{format}</li>)}</ul></div>
    </section>
    <ServiceAsk title={t("Talk to us about 3D", "Snakk med oss om 3D")} type="3D modelling" />
    <MoreServices current="3d-modellering" />
  </SiteFrame>;
}
