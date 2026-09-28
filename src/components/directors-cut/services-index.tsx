"use client";

import Link from "next/link";
import { displayFilmTitle } from "@/lib/display-film-title";
import { services } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { SiteFrame } from "./site-content";
import { CgiReel } from "./cgi-media";
import { Arrow, Formats, Letterbox, Vertical, cgiHref, soft } from "./services-parts";

export function ServicesIndex() {
  const { locale, t } = useLanguage();
  const [film, campaign, social] = services;
  const chapters = [
    { href: "#film", title: film.short[locale], note: t("Commercials, music videos, short films", "Reklame, musikkvideo, kortfilm") },
    { href: "#kampanje", title: campaign.short[locale], note: t("Launches, products, versions", "Lansering, produkt, versjoner") },
    { href: "#sosialt", title: social.short[locale], note: t("Reels and ongoing content", "Reels og løpende innhold") },
    { href: "#cgi", title: t("3D and CGI", "3D og CGI"), note: t("Products, logos, sets", "Produkt, logo, miljø") },
  ];
  return <SiteFrame className="sv-page sv-index-page">
    <header className="sv-head">
      <h1>{t("Services", "Tjenester")}</h1>
      <p className="sv-lead">{t("From a single commercial to content every week.", "Fra én reklamefilm til innhold hver uke.")}</p>
      <nav className="sv-chapters" aria-label={t("Services on this page", "Tjenester på siden")}>
        {chapters.map(chapter => <a key={chapter.href} href={chapter.href}><strong>{chapter.title}</strong><span>{chapter.note}</span></a>)}
      </nav>
    </header>

    <section id="film" className="sv-chapter sv-chapter-film" data-film-id={film.examples[0]} aria-labelledby="sv-film">
      <Letterbox id={film.examples[0]} title={<h2 id="sv-film">{soft(film.title[locale])}</h2>} />
      <div className="sv-copy">
        <p className="sv-lead-line">{film.lead[locale]}</p>
        <Link className="sv-more" href="/services/film">{t("About film production", "Om filmproduksjon")}<Arrow /></Link>
      </div>
    </section>

    <section id="kampanje" className="sv-chapter sv-chapter-campaign" data-film-id={campaign.examples[0]} aria-labelledby="sv-campaign">
      <div className="sv-copy">
        <h2 id="sv-campaign">{campaign.title[locale]}</h2>
        <p className="sv-lead-line">{campaign.lead[locale]}</p>
        <Link className="sv-more" href="/services/kampanje">{t("About campaigns", "Om kampanjer")}<Arrow /></Link>
      </div>
      <figure className="sv-figure"><Formats id={campaign.examples[0]} /><figcaption>{t(`${displayFilmTitle(campaign.examples[0])}, in three formats.`, `${displayFilmTitle(campaign.examples[0])}, i tre formater.`)}</figcaption></figure>
    </section>

    <section id="sosialt" className="sv-chapter sv-chapter-social" data-film-id={social.examples[0]} aria-labelledby="sv-social">
      <div className="sv-social-stage"><h2 id="sv-social">{social.short[locale]}</h2><Vertical id={social.examples[0]} /></div>
      <div className="sv-copy">
        <p className="sv-lead-line">{social.lead[locale]}</p>
        <Link className="sv-more" href="/services/sosialt">{t("About social content", "Om sosialt innhold")}<Arrow /></Link>
      </div>
    </section>

    <section id="cgi" className="sv-chapter sv-chapter-cgi" aria-labelledby="sv-cgi">
      <div className="sv-copy">
        <h2 id="sv-cgi">{t("3D and CGI", "3D og CGI")}</h2>
        <p className="sv-lead-line">{t("Products and logos in 3D. No photo shoot, and every angle is possible.", "Produkter og logoer i 3D. Ingen fotografering, og produktet kan vises fra alle kanter.")}</p>
        <Link className="sv-more" href={cgiHref}>{t("About 3D and CGI", "Om 3D og CGI")}<Arrow /></Link>
      </div>
      <div className="sv-cgi-reel"><CgiReel variant="chapter" sizes="(max-width: 999px) 100vw, 36vw" /></div>
    </section>
  </SiteFrame>;
}
