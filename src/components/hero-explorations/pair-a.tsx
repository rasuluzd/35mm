"use client";

import { useState } from "react";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { HeroArrow, HeroMark, HeroMedia, HeroPlay } from "./shared";
import "./pair-a.css";

const negativeFilms = ["solstreif", "ilden", "passages"];
const contactFilms = ["the-team", "jewels", "ilden"];

function ApertureIcon({ open }: { open: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d={open ? "M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5" : "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"} stroke="currentColor" strokeWidth="1.5" /></svg>;
}

export function NegativeHero() {
  const { t } = useLanguage();
  const [frameOpen, setFrameOpen] = useState(false);
  const [filmIndex, setFilmIndex] = useState(0);
  const film = originalFilm(negativeFilms[filmIndex]);

  return <section className="hx-hero hx-negative" data-frame-open={frameOpen} aria-label={t("35MM film aperture", "35MM filmåpning")}>
    <div className="hx-negative-top"><span>Film</span><span>{t("Campaign", "Kampanje")}</span><span>VFX / CGI</span></div>
    <div className="hx-negative-canvas">
      <div className="hx-negative-guide" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="hx-negative-film" key={film.id}>
        <HeroMedia id={film.id} active className="hx-negative-footage" />
      </div>
      <div className="hx-negative-cut" aria-hidden="true" />
      <div className="hx-negative-logo-edge" aria-hidden="true"><HeroMark /></div>
      <div className="hx-negative-marginal" aria-hidden="true"><span>35MM</span><span>{film.duration}</span></div>
      <button type="button" className="hx-negative-aperture" onClick={() => setFrameOpen(!frameOpen)} aria-pressed={frameOpen}>
        <ApertureIcon open={frameOpen} /><span>{frameOpen ? t("Close the frame", "Lukk bildet") : t("Open the frame", "Åpne bildet")}</span>
      </button>
    </div>
    <div className="hx-negative-bottom">
      <div className="hx-negative-project"><span>{t(film.category, film.categoryNb)}</span><h1>{film.title}</h1></div>
      <div className="hx-negative-actions">
        <HeroPlay id={film.id} className="hx-negative-play"><span>{t("Watch film", "Se filmen")}</span><HeroArrow /></HeroPlay>
        <button type="button" className="hx-negative-next" onClick={() => setFilmIndex((filmIndex + 1) % negativeFilms.length)} aria-label={t("Next film preview", "Neste filmvisning")}><span>{t("Next", "Neste")}</span><HeroArrow /></button>
      </div>
    </div>
  </section>;
}

export function ContactHero() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(contactFilms[0]);
  const film = originalFilm(selected);
  const alternatives = contactFilms.filter(id => id !== selected);

  return <section className="hx-hero hx-contact" aria-label={t("35MM selected films", "35MM utvalgte filmer")}>
    <div className="hx-contact-top"><span>Film / {t("Campaign", "Kampanje")}</span><span>VFX / CGI</span></div>
    <div className="hx-contact-sheet">
      <div className="hx-contact-brand" aria-hidden="true"><HeroMark /></div>
      <figure className="hx-contact-main">
        <div className="hx-contact-main-image" key={selected}><HeroMedia id={selected} active /><HeroPlay id={selected} className="hx-contact-image-play"><span>{t("Watch film", "Se filmen")}</span><HeroArrow /></HeroPlay></div>
        <figcaption><h1>{film.title}</h1><span>{film.duration}</span></figcaption>
      </figure>
      {alternatives.map((id, index) => {
        const next = originalFilm(id);
        return <button key={id} type="button" className={`hx-contact-choice hx-contact-choice-${index + 1}`} onClick={() => setSelected(id)} aria-label={t(`Preview ${next.title}`, `Vis ${next.title}`)}>
          <span className="hx-contact-choice-image"><HeroMedia id={id} active={false} /><span className="hx-contact-choice-plus" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.2" /></svg></span></span>
          <span className="hx-contact-choice-caption"><span>{next.title}</span><HeroArrow /></span>
        </button>;
      })}
      <div className="hx-contact-selection"><span>{t("Selected film", "Valgt film")}</span><span>{String(contactFilms.indexOf(selected) + 1).padStart(2, "0")} / 03</span></div>
    </div>
    <div className="hx-contact-bottom"><span>{t(film.category, film.categoryNb)}</span><HeroPlay id={selected}><span>{t("Watch", "Spill av")}</span><HeroArrow /></HeroPlay></div>
  </section>;
}
