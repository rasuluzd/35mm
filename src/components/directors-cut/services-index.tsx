"use client";

import Link from "next/link";
import { type CSSProperties } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { services } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { SiteFrame } from "./site-content";
import { CgiReel } from "./cgi-media";
import { Arrow, Deliveries, Formats, Letterbox, Vertical, cgiHref, soft } from "./services-parts";

export function ServicesIndex() {
  const { locale, t } = useLanguage();
  const [film, campaign, social] = services;
  const chapters = [
    { href: "#film", title: film.short[locale], note: t("Commercials, music videos, narrative film", "Reklamefilm, musikkvideo, fortellende film") },
    { href: "#kampanje", title: campaign.short[locale], note: t("Launches, products, versions", "Lanseringer, produkter, versjoner") },
    { href: "#sosialt", title: social.short[locale], note: t("Reels and ongoing content", "Reels og løpende innhold") },
    { href: "#cgi", title: t("3D and CGI", "3D og CGI"), note: t("Blender, light, animation, compositing", "Blender, lys, animasjon, kompositt") },
  ];
  const phases = [
    { title: t("Idea", "Idé"), items: [t("Concept and visual direction", "Konsept og visuell retning"), t("Creative direction and production plan", "Kreativ retning og produksjonsplan"), t("Ideas for short formats", "Ideer til korte formater")] },
    { title: t("Shoot", "Opptak"), items: [t("Direction and filming", "Regi og filmopptak"), t("Shooting for several releases", "Opptak til flere publiseringer"), t("Aspect ratio and pace planned on set", "Format og tempo planlagt under opptak")] },
    { title: t("Post", "Etterarbeid"), items: [t("Editing and finishing", "Klipp og ferdigstilling"), t("VFX and compositing", "VFX og kompositt"), t("3D modelling, light and animation", "3D-modellering, lys og animasjon")] },
    { title: t("Delivery", "Levering"), items: [t("Agreed versions and formats", "Avtalte versjoner og formater"), t("Edits for each channel", "Klipp til hver kanal"), t("Short versions of existing material", "Korte versjoner av eksisterende materiale")] },
  ];
  return <SiteFrame className="sv-page sv-index-page">
    <header className="sv-head">
      <h1>{t("Services", "Tjenester")}</h1>
      <p className="sv-lead">{t("Film, campaign, social and CGI. From the first idea to the finished image, in one studio.", "Film, kampanje, sosialt og CGI. Fra første idé til ferdig bilde, i ett studio.")}</p>
      <nav className="sv-chapters" aria-label={t("Services on this page", "Tjenester på siden")}>
        {chapters.map(chapter => <a key={chapter.href} href={chapter.href}><strong>{chapter.title}</strong><span>{chapter.note}</span></a>)}
      </nav>
    </header>

    <section id="film" className="sv-chapter sv-chapter-film" data-film-id={film.examples[0]} aria-labelledby="sv-film">
      <Letterbox id={film.examples[0]} title={<h2 id="sv-film">{soft(film.title[locale])}</h2>} />
      <div className="sv-copy">
        <p className="sv-lead-line">{film.lead[locale]}</p>
        <p>{film.intro[locale]}</p>
        <Deliveries service={film} />
        <Link className="sv-more" href="/services/film">{t("About film production", "Om filmproduksjon")}<Arrow /></Link>
      </div>
    </section>

    <section id="kampanje" className="sv-chapter sv-chapter-campaign" data-film-id={campaign.examples[0]} aria-labelledby="sv-campaign">
      <div className="sv-copy">
        <h2 id="sv-campaign">{soft(campaign.title[locale])}</h2>
        <p className="sv-lead-line">{campaign.lead[locale]}</p>
        <p>{campaign.intro[locale]}</p>
        <Deliveries service={campaign} />
        <Link className="sv-more" href="/services/kampanje">{t("About campaign content", "Om kampanjeinnhold")}<Arrow /></Link>
      </div>
      <figure className="sv-figure"><Formats id={campaign.examples[0]} /><figcaption>{t(`${displayFilmTitle(campaign.examples[0])}, reframed for three placements.`, `${displayFilmTitle(campaign.examples[0])}, beskåret for tre flater.`)}</figcaption></figure>
    </section>

    <section id="sosialt" className="sv-chapter sv-chapter-social" data-film-id={social.examples[0]} aria-labelledby="sv-social">
      <div className="sv-social-stage"><h2 id="sv-social">{social.short[locale]}</h2><Vertical id={social.examples[0]} /></div>
      <div className="sv-copy">
        <p className="sv-lead-line">{social.lead[locale]}</p>
        <p>{social.intro[locale]}</p>
        <Deliveries service={social} />
        <Link className="sv-more" href="/services/sosialt">{t("About social content", "Om innhold til sosiale kanaler")}<Arrow /></Link>
      </div>
    </section>

    <section id="cgi" className="sv-chapter sv-chapter-cgi" aria-labelledby="sv-cgi">
      <div className="sv-copy">
        <h2 id="sv-cgi">{t("3D and CGI", "3D og CGI")}</h2>
        <p className="sv-lead-line">{t("Modelling in Blender, materials, light, animation and compositing.", "Modellering i Blender, materialer, lys, animasjon og kompositt.")}</p>
        <p>{t("Products, logos and whole sets built in 3D, lit and animated, on their own or placed in filmed footage. The reel shows three of our own studies.", "Produkter, logoer og hele miljøer bygget i 3D, lyssatt og animert, alene eller satt inn i filmede opptak. Reelen viser tre av våre egne studier.")}</p>
        <Link className="sv-more" href={cgiHref}>{t("About 3D and CGI", "Om 3D og CGI")}<Arrow /></Link>
      </div>
      <div className="sv-cgi-reel"><CgiReel variant="chapter" sizes="(max-width: 999px) 100vw, 36vw" /></div>
    </section>

    <section className="sv-pipeline" aria-labelledby="sv-pipeline">
      <h2 id="sv-pipeline">{t("One production, all the way.", "Én produksjon, hele veien.")}</h2>
      <p className="sv-pipeline-intro">{t("A whole production, or the part you need. We agree on scope, formats and timing before the shoot.", "En hel produksjon, eller delen dere trenger. Vi avklarer omfang, formater og tidspunkt før opptak.")}</p>
      <ol className="sv-phases">{phases.map((phase, index) => <li key={phase.title} style={{ "--sv-phase": index } as CSSProperties}><h3>{phase.title}</h3><ul>{phase.items.map(item => <li key={item}>{item}</li>)}</ul></li>)}</ol>
    </section>
  </SiteFrame>;
}
