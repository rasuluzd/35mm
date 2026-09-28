"use client";

import Link from "next/link";
import { cgiStudies } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { BackLink, SiteFrame } from "./site-content";
import { CgiReel, CgiStudyCase } from "./cgi-media";
import { Arrow, MoreServices } from "./services-parts";

export function ModellingPage() {
  const { t } = useLanguage();
  const uses = [t("Packshots without a photo shoot", "Packshots uten fotografering"), t("Logos and titles in 3D", "Logoer og titler i 3D"), t("Sets that don't exist", "Kulisser som ikke finnes"), t("CGI in filmed footage", "CGI i filmede opptak")];
  return <SiteFrame className="sv-page sd-page sd-cgi" type="3D modelling">
    <header className="cg-hero">
      <div className="cg-hero-copy">
        <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
        <h1>{t("3D and CGI", "3D og CGI")}</h1>
        <p className="sd-lead">{t("Products and logos in 3D. No photo shoot, and every angle is possible.", "Produkter og logoer i 3D. Ingen fotografering, og produktet kan vises fra alle kanter.")}</p>
        <p>{t("For when the product doesn't exist yet, or the shot can't be filmed.", "Når produktet ikke finnes ennå, eller bildet ikke kan filmes.")}</p>
        <div className="cg-hero-actions">
          <Link className="sd-ask-cta" href={`/contact?type=${encodeURIComponent("3D modelling")}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link>
          <a className="cg-hero-more" href="#studier">{t("See the studies", "Se studiene")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></a>
        </div>
      </div>
      <CgiReel variant="hero" priority sizes="(max-width: 899px) 100vw, 40vw" />
    </header>
    <section className="cg-studies" id="studier" aria-labelledby="cg-studies-title">
      <h2 id="cg-studies-title">{t("Three studies", "Tre studier")}</h2>
      <div className="cg-studies-list">{cgiStudies.map((study, index) => <CgiStudyCase key={study.id} study={study} index={index} count={cgiStudies.length} />)}</div>
    </section>
    <section className="cg-deliver" aria-labelledby="cg-deliver-title">
      <h2 id="cg-deliver-title">{t("Used for", "Brukes til")}</h2>
      <ul>{uses.map(use => <li key={use}>{use}</li>)}</ul>
    </section>
    <MoreServices current="3d-modellering" />
  </SiteFrame>;
}
