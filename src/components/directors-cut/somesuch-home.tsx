"use client";

import { PosterImage } from "../poster-image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { selectedStillFor } from "@/lib/selected-stills";
import { services } from "@/lib/services";
import { startingPoints, type StartingPoint } from "@/lib/starting-points";
import { useLanguage } from "../language-provider";
import { SiteFooter } from "./site-content";
import { KryssklippHome } from "./kryssklipp";

function SelectedFilm({ id, feature = false }: { id: string; feature?: boolean }) {
  const film = originalFilm(id); const { t } = useLanguage();
  return <article className={`ss-selected-film${feature ? " ss-feature" : ""}`} data-film-id={id} style={{ "--ss-ratio": film.ratio } as CSSProperties}>
    <Link href={`/work/${id}`} className="ss-film-link" aria-label={t(`Explore ${displayFilmTitle(id)}`, `Se prosjektet ${displayFilmTitle(id)}`)}>
      <div className="ss-film-heading"><h3>{displayFilmTitle(id)}</h3><p>{t(film.category, film.categoryNb)}</p></div>
      <div className="ss-film-picture"><PosterImage fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} src={selectedStillFor(id,film.media.poster)} alt={film.alt} fill sizes={feature ? "96vw" : "(max-width: 700px) 92vw, 60vw"} /><PosterImage fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} hideOnError className="ss-film-cut" src={film.detail} alt="" fill sizes={feature ? "96vw" : "(max-width: 700px) 92vw, 60vw"} /><span>{t("View project", "Se prosjektet")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7" /></svg></span></div>
      <div className="ss-film-caption"><span>{t("Film", "Film")} / {film.duration}</span><span>{film.ratio.replaceAll(" / ", ":")}</span></div>
    </Link>
  </article>;
}

export function SomesuchHomeBody({ workSection }: { workSection?: ReactNode }) {
  return workSection ? <StudyHomeBody workSection={workSection} /> : <KryssklippHome />;
}

function StudyHomeBody({ workSection }: { workSection: ReactNode }) {
  const { locale, t } = useLanguage();
  const starts: { id: StartingPoint; text: string; action: string }[] = [
    { id: "idea", text: t("We develop the idea and visual direction together, starting with what you want to communicate.", "Vi finner ideen og den visuelle retningen sammen, med utgangspunkt i det dere vil formidle."), action: t("Talk about the idea", "Snakk om ideen") },
    { id: "brief", text: t("We turn your concept into a production, from planning and direction to the final edit.", "Vi gjør konseptet deres til en produksjon, fra planlegging og regi til ferdig klipp."), action: t("Bring the brief", "Ta med briefen") },
    { id: "footage", text: t("We look at your material and agree on the edit, finishing and versions it needs.", "Vi ser på materialet dere har og avklarer klipp, etterarbeid og nye versjoner."), action: t("Talk about the footage", "Snakk om opptakene") },
  ];
  return <div className="ss-content ss-home-body">
    {workSection ?? <section id="work" className="ss-home-work" aria-labelledby="ss-work-title">
      <div className="ss-section-line"><h2 id="ss-work-title">{t("Selected work", "Utvalgt arbeid")}</h2><Link href="/work">{t("All work", "Alle arbeider")}</Link></div>
      <SelectedFilm id="pauserommet" feature />
      <div className="ss-selected-pair"><SelectedFilm id="the-team" /><SelectedFilm id="megamo" /></div>
      <Link className="ss-archive-door" href="/work">{t("Explore the archive", "Utforsk arkivet")}<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 24h38M26 8l16 16-16 16" /></svg></Link>
    </section>}
    <section id="approach" className="ss-production" aria-labelledby="ss-production-title">
      <h2 id="ss-production-title">{t("Creative production", "Kreativ produksjon")}</h2>
      <p className="ss-production-intro">{t("From the first idea to the final frame. We develop and produce films for brands, agencies and artists.", "Fra første idé til siste bilde. Vi utvikler og produserer film for merkevarer, byråer og artister.")}</p>
      <div className="ss-production-directory">{services.map(service => <article key={service.slug}><h3><Link href={`/services/${service.slug}`}>{service.title[locale].replace("Filmproduksjon", "Film\u00adproduksjon").replace("Kampanjeinnhold", "Kampanje\u00adinnhold")}</Link></h3><p>{service.summary[locale]}</p><ul>{service.delivery.slice(0,3).map(item=><li key={item.nb}>{item[locale]}</li>)}</ul></article>)}</div>
      <div className="ss-production-evidence"><Link className="ss-production-wide" data-film-id="hoang" href="/services/film"><PosterImage fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} src="/media/bildefelt/new-cut/hoang-escalator.webp" alt={t("Hoang, framed by the diagonal lines of escalators", "Hoang, innrammet av rulletrappenes diagonale linjer")} width={1440} height={994} sizes="(max-width:700px) 70vw, 65vw" /><span>{t("Framing. Light. A point of view.", "Utsnitt. Lys. Et blikk.")}</span></Link><Link className="ss-production-portrait" data-film-id="texyy" href="/services/sosialt"><PosterImage fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} src="/media/films/texyy.webp" alt={t("A burger in Helt texyy", "Burgeren i Helt texyy")} width={540} height={960} sizes="(max-width:700px) 30vw, 22vw" /><span>JØNK / {t("Made for the format", "Laget for formatet")}</span></Link></div>
      <div className="ss-production-post"><h3>{t("Film & VFX, in the same conversation.", "Film & VFX, i samme samtale.")}</h3><p>{t("The shoot and post-production shape each other. We plan the visual approach early and agree on what the film needs.", "Opptak og etterarbeid påvirker hverandre. Vi planlegger det visuelle uttrykket tidlig og avklarer hva filmen trenger.")}</p><Link href="/studio">{t("Meet the studio", "Om studioet")}</Link></div>
    </section>
    <section className="ss-start" aria-labelledby="ss-start-title"><h2 id="ss-start-title">{t("From brief to film.", "Fra brief til film.")}<br />{t("Or start a little earlier.", "Eller litt før.")}</h2><p className="ss-start-intro">{t("You do not need to have everything figured out. We join where you are.", "Dere trenger ikke ha alt klart. Vi kommer inn der dere er.")}</p><div className="ss-start-options">{starts.map(start=><article key={start.id}><h3>{startingPoints[start.id][locale]}</h3><p>{start.text}</p><Link href={`/contact?start=${start.id}`}>{start.action}</Link></article>)}</div></section>
    <SiteFooter />
  </div>;
}
