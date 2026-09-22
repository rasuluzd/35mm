"use client";

import Link from "next/link";
import { useContext, useId, useState } from "react";
import { originalFilm, originalFilms } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { services } from "@/lib/services";
import { localizedText } from "@/lib/language";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { PosterImage } from "../poster-image";
import { Attention } from "./film-field";
import { FilmTrigger, PlayIcon } from "./shared";
import { SiteArrow, SiteFooter } from "./site-content";

const films = ["ilden", "the-team", "pauserommet"];

/** Desktop expands on attention; every image is already a direct play action.
 * Mobile has three complete frames, never an accordion or hidden first step. */
export function KryssklippWork() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(1);
  const [previewPaused, setPreviewPaused] = useState(false);
  const { reduced, paused } = useMotion();
  const quiet = previewPaused || reduced || paused;
  const slot = useId();
  const attention = useContext(Attention);
  return <section id="work" className="kc-work" data-quiet={quiet} aria-label={t("Selected films", "Utvalgte filmer")}>
    <div className="kc-line"><span>{t("A few of our worlds", "Noen av våre verdener")}</span><button type="button" className="kc-motion" disabled={reduced || paused} onClick={() => setPreviewPaused(value => !value)} aria-label={quiet ? t("Play previews", "Spill forhåndsvisningene") : t("Pause previews", "Sett forhåndsvisningene på pause")}>
      {quiet ? <PlayIcon /> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="1.5" /></svg>}<span>{reduced || paused ? t("Motion off", "Bevegelse av") : previewPaused ? t("Play", "Spill av") : t("Pause", "Pause")}</span>
    </button></div>
    <div className="kc-cross" data-selected={selected} onPointerLeave={() => setSelected(1)}>
      <div className="kc-desktop-attention" data-preview-slot={slot} aria-hidden="true" />
      {films.map((id, index) => {
        const film = originalFilm(id);
        const mobileSlot = `${slot}-${id}`;
        return <article key={id} className="kc-cut" data-selected={selected === index} data-film-id={id}
          onPointerEnter={event => { if (event.pointerType === "mouse") setSelected(index); }} onFocus={() => setSelected(index)}>
          <div className="kc-mobile-attention" data-preview-slot={mobileSlot} aria-hidden="true" />
          <FilmTrigger id={id} className="kc-play" label={t(`Play ${displayFilmTitle(id)}`, `Spill ${displayFilmTitle(id)}`)}>
            <div className="kc-picture"><MotionMedia media={film.media} active={!previewPaused && (attention === mobileSlot || (attention === slot && selected === index))} /></div>
            <span className="kc-play-sign"><PlayIcon /><span>{t("Play film", "Spill filmen")}</span></span>
            <h2 className="kc-title"><span>{displayFilmTitle(id)}</span></h2>
          </FilmTrigger>
          <div className="kc-caption"><span>{t(film.category, film.categoryNb)}<span className="kc-duration"> / {film.duration}</span></span><Link href={`/work/${id}`} aria-label={t(`About ${displayFilmTitle(id)}`, `Om ${displayFilmTitle(id)}`)}>{t("About", "Om filmen")}<SiteArrow /></Link></div>
        </article>;
      })}
    </div>
    <div className="kc-index"><span>{t("Different worlds. The same eye.", "Ulike verdener. Det samme blikket.")}</span><Link href="/work">{t("All films", "Alle filmene")}<sup>{String(originalFilms.length).padStart(2,"0")}</sup><SiteArrow /></Link></div>
  </section>;
}

const serviceImages = [
  { id: "hoang", image: "/media/bildefelt/new-cut/hoang-escalator.webp", width: 1440, height: 994 },
  { id: "megamo", image: "/media/films/megamo-detail.webp", width: 782, height: 540 },
  { id: "texyy", image: "/media/films/texyy.webp", width: 540, height: 960 },
];

export function KryssklippHome() {
  const { locale, t } = useLanguage();
  return <div className="ss-content kc-home">
    <KryssklippWork />
    <section className="kc-production" id="approach" aria-labelledby="kc-production-title">
      <div className="kc-section-heading"><h2 id="kc-production-title">{t("Creative production", "Kreativ produksjon")}</h2><p>{t("Idea. Direction. Shoot. Post.", "Idé. Regi. Opptak. Etterarbeid.")}</p></div>
      <div className="kc-production-layout">
        {services.map((service, index) => {
          const image = serviceImages[index]; const film = originalFilm(image.id);
          return <article className={`kc-service kc-service-${service.slug}`} key={service.slug} data-film-id={image.id}>
            <div className="kc-service-heading"><h3><Link href={`/services/${service.slug}`}>{service.short[locale]}<SiteArrow /></Link></h3></div>
            <FilmTrigger id={image.id} label={t(`Play ${displayFilmTitle(image.id)}`, `Spill ${displayFilmTitle(image.id)}`)} className="kc-service-picture">
              <div className="kc-service-frame">
              <PosterImage src={image.image} alt={localizedText(film.alt, locale)} width={image.width} height={image.height} sizes={index === 0 ? "(max-width:700px) 94vw, 58vw" : index === 1 ? "(max-width:700px) 72vw, 35vw" : "(max-width:700px) 56vw, 22vw"} />
              <span className="kc-still-caption"><PlayIcon />{displayFilmTitle(image.id)}<span>{film.duration}</span></span>
              </div>
            </FilmTrigger>
            <p>{service.summary[locale]}</p>
          </article>;
        })}
        <div className="kc-production-note"><span className="kc-cut-mark" aria-hidden="true"><i /><i /><i /></span><p>{t("A film. A campaign. Something people stop for.", "En film. En kampanje. Noe folk stopper ved.")}</p><Link href="/services">{t("What we can make together", "Dette kan vi lage sammen")}<SiteArrow /></Link></div>
      </div>
    </section>
    <section className="kc-studio" aria-labelledby="kc-studio-title">
      <div className="kc-studio-picture" data-film-id="jewels"><PosterImage src="/media/films/jewels-detail.webp" alt={localizedText(originalFilm("jewels").detailAlt, locale)} width={1280} height={720} sizes="(max-width:700px) 90vw, 53vw" /><span>Grillz / 35MM</span></div>
      <div className="kc-studio-copy"><h2 id="kc-studio-title">{t("An eye", "Et eget")}<br /><span>{t("of our own.", "blikk.")}</span></h2><p>{t("Film and VFX, from the first thought to the final frame. We bring the idea, shoot and post-production into the same conversation.", "Film og VFX, fra første tanke til siste bilde. Vi samler idé, opptak og etterarbeid i samme samtale.")}</p><Link href="/studio">{t("Meet 35mm", "Bli kjent med 35mm")}<SiteArrow /></Link></div>
    </section>
    <div className="kc-start"><span>{t("Where do we start?", "Hvor begynner vi?")}</span><p>{t("With an idea, a brief or footage you already have. We join where you are.", "Med en idé, en brief eller opptakene dere allerede har. Vi kommer inn der dere er.")}</p></div>
    <SiteFooter />
  </div>;
}
