"use client";

import Link from "next/link";
import { useContext, useId } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PosterImage } from "../poster-image";
import { Attention } from "./film-field";
import { FilmTrigger, Mark, PlayIcon } from "./shared";
import "./kryssfelt-body.css";

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.4" /></svg>;
}

// The supplied mobile derivatives contain padding. These deliberate compositions
// use the unpadded original picture; the full-film player retains its own format.
const workMedia = Object.fromEntries(["pauserommet", "megamo", "texyy"].map(id => {
  const media = originalFilm(id).media;
  return [id, { ...media, mobileSrc: media.src, mobilePoster: media.poster }];
}));

function WorkFilm({ id, className = "" }: { id: string; className?: string }) {
  const { t } = useLanguage();
  const slot = useId();
  const active = useContext(Attention) === slot;
  const title = displayFilmTitle(id);
  return <figure className={`kf-body-film ${className}`} data-film-id={id}>
    <FilmTrigger id={id} className="kf-body-film-window" label={t(`Watch ${title}`, `Se ${title}`)}>
      <div className="kf-body-film-picture" data-preview-slot={slot}>
        <MotionMedia media={workMedia[id]} active={active} sizes={id === "pauserommet" ? "94vw" : id === "texyy" ? "(max-width: 700px) 60vw, 28vw" : "(max-width: 700px) 82vw, 53vw"} />
      </div>
      <span className="kf-body-play"><PlayIcon /><span>{t("Watch film", "Se filmen")}</span></span>
    </FilmTrigger>
    <figcaption><h3>{title}</h3><Link href={`/work/${id}`} aria-label={t(`About ${title}`, `Om ${title}`)}><Arrow /></Link></figcaption>
  </figure>;
}

export function KryssfeltBody() {
  const { t } = useLanguage();
  const production = [
    { href: "/services/film", title: t("Film", "Film"), copy: t("Concept, direction, filming and editing.", "Idé, regi, opptak og klipp.") },
    { href: "/services/kampanje", title: t("Campaign", "Kampanje"), copy: t("Campaign films, product films and versions for your channels.", "Kampanjefilm, produktfilm og versjoner til ulike flater.") },
    { href: "/services/sosialt", title: t("Social", "Sosialt"), copy: t("Reels, short films and ongoing content.", "Reels, korte filmer og løpende innhold.") },
    { href: "/contact?type=VFX%20%26%20post", title: "3D / VFX", copy: t("3D in Blender, animation and visual effects.", "3D i Blender, animasjon og visuelle effekter.") },
  ];

  return <div className="kf-body">
    <section className="kf-body-work" id="work" aria-labelledby="kf-work-title">
      <h2 id="kf-work-title">{t("Work", "Arbeid")}</h2>
      <WorkFilm id="pauserommet" className="kf-body-film-wide" />
      <div className="kf-body-pair">
        <WorkFilm id="megamo" className="kf-body-film-landscape" />
        <WorkFilm id="texyy" className="kf-body-film-portrait" />
      </div>
      <div className="kf-body-archive"><Link href="/work">{t("All films", "Alle filmer")}<Arrow /></Link></div>
    </section>

    <section className="kf-body-production" id="approach" aria-labelledby="kf-production-title">
      <div className="kf-body-production-heading"><h2 id="kf-production-title">{t("Production", "Produksjon")}</h2><Link href="/studio">Studio<Arrow /></Link></div>
      <div className="kf-body-production-layout">
        <figure className="kf-body-production-image" data-film-id="hoang">
          <FilmTrigger id="hoang" label={t("Watch Hoang", "Se Hoang")}>
            <PosterImage src="/media/bildefelt/new-cut/hoang-escalator.webp" alt={t("Hoang between the diagonal lines of escalators.", "Hoang mellom rulletrappenes diagonale linjer.")} width={1440} height={994} sizes="(max-width: 700px) 86vw, 43vw" />
            <span className="kf-body-production-caption">Hoang<PlayIcon /></span>
          </FilmTrigger>
        </figure>
        <div className="kf-body-services">{production.map(service => <Link className="kf-body-service" href={service.href} key={service.href}>
          <h3>{service.title}</h3><p>{service.copy}</p><Arrow />
        </Link>)}</div>
      </div>
    </section>

    <footer className="kf-body-footer" id="contact">
      <Link href="/contact" className="kf-body-contact"><span>{t("Contact", "Kontakt")}</span><Arrow /></Link>
      {contactEmail && <a className="kf-body-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
      <div className="kf-body-footer-base">
        <Link href="/" className="kf-body-footer-mark" aria-label={t("35mm home", "35mm forside")}><Mark /></Link>
        <nav aria-label={t("Footer", "Bunnmeny")}>
          <Link href="/work">{t("Work", "Arbeid")}</Link>
          <Link href="/services">{t("Services", "Tjenester")}</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/contact">{t("Contact", "Kontakt")}</Link>
        </nav>
        <LanguageSwitch />
      </div>
    </footer>
  </div>;
}
