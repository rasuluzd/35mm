"use client";

import { useState } from "react";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { HeroArrow, HeroMark, HeroMedia, HeroPlay } from "./shared";
import "./pair-b.css";

const sideFilms = [
  { id: "solstreif", name: "Solstreif", position: "50% 50%" },
  { id: "hoang", name: "Hoang", position: "67% 50%" },
  { id: "megamo", name: "Overhand", position: "50% 50%" },
];

/** A portrait screening with the supplied mark turned into its structural spine. */
export function SideTrackHero() {
  const { t } = useLanguage();
  const { playing } = useMotion();
  const [selected, setSelected] = useState(0);
  const [changed, setChanged] = useState(false);
  const project = sideFilms[selected];
  const film = originalFilm(project.id);

  return (
    <section className="hx-hero hx-sidetrack" data-quiet={!playing} data-switched={changed} aria-label={t("35mm — selected films", "35mm — utvalgte filmer")}>
      <div className="hx-st-spine">
        <span className="hx-st-spine-label">Film<br />{t("Creative production", "Kreativ produksjon")}</span>
        <div className="hx-st-brand"><HeroMark /></div>
      </div>

      <div className="hx-st-screen">
        <div key={project.id} className="hx-st-picture">
          <HeroMedia id={project.id} active position={project.position} />
        </div>
        <div className="hx-st-screen-top"><span>{t("Selected film", "Utvalgt film")}</span><span>{film.duration}</span></div>
        <div className="hx-st-film-info" aria-live="polite">
          <h1>{project.name}</h1>
          <HeroPlay id={project.id} className="hx-st-play" />
        </div>
      </div>

      <div className="hx-st-program" role="group" aria-label={t("Choose a film", "Velg film")}>
        {sideFilms.map((item, index) => (
          <button type="button" key={item.id} aria-pressed={index === selected} onClick={() => { if (index !== selected) { setChanged(true); setSelected(index); } }}>
            <span className="hx-st-program-name">{item.name}</span>
            <span className="hx-st-program-detail">{index === selected ? t("On screen", "På skjermen") : t("Show film", "Vis film")}<HeroArrow direction="right" /></span>
          </button>
        ))}
      </div>
    </section>
  );
}

const crossFilms = [
  { id: "ilden", name: "Ilden puster liv", companion: "the-team", position: "50% 50%", companionPosition: "48% 43%" },
  { id: "the-team", name: "The team", companion: "solstreif", position: "55% 48%", companionPosition: "52% 50%" },
  { id: "solstreif", name: "Solstreif", companion: "ilden", position: "50% 50%", companionPosition: "50% 50%" },
];

/** The logo's displaced cut becomes a full-screen join between two actual films. */
export function CrossCutHero() {
  const { t } = useLanguage();
  const { playing } = useMotion();
  const [selected, setSelected] = useState(0);
  const [changed, setChanged] = useState(false);
  const project = crossFilms[selected];
  const film = originalFilm(project.id);

  return (
    <section className="hx-hero hx-crosscut" data-quiet={!playing} data-switched={changed} aria-label={t("35mm — film and creative production", "35mm — film og kreativ produksjon")}>
      <div className="hx-cc-composition" key={project.id}>
        <div className="hx-cc-main"><HeroMedia id={project.id} active position={project.position} /></div>
        <div className="hx-cc-companion"><HeroMedia id={project.companion} active={false} position={project.companionPosition} /></div>
      </div>
      <div className="hx-cc-shade" aria-hidden="true" />
      <div className="hx-cc-topline"><span>Film</span><span>{t("Creative production", "Kreativ produksjon")}</span></div>
      <div className="hx-cc-brand"><HeroMark /></div>
      <div className="hx-cc-bottom">
        <div className="hx-cc-title" aria-live="polite"><span>{t("On screen", "På skjermen")}<i aria-hidden="true" />{film.duration}</span><h1>{project.name}</h1></div>
        <div className="hx-cc-actions">
          <HeroPlay id={project.id} className="hx-cc-play" />
          <button className="hx-cc-next" type="button" onClick={() => { setChanged(true); setSelected((selected + 1) % crossFilms.length); }} aria-label={t("Show the next film", "Vis neste film")}><span>{t("Next", "Neste")}</span><HeroArrow direction="right" /></button>
        </div>
      </div>
    </section>
  );
}
