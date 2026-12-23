"use client";

import Link from "next/link";
import { useContext, useId } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { splitFilms, splitMedia, type SplitFilm } from "@/lib/home-program";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc } from "../player/play-glyph";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import "./work-split.css";

// Built once: MotionMedia restarts its loading when the media object changes.
const media = Object.fromEntries(splitFilms.map(id => [id, { ...originalFilm(id).media, ...splitMedia[id], alt: "" }])) as Record<SplitFilm, MediaAsset>;

/** A taste of the archive: four works running at once on one screen, divided by the 35mm seam, and the way to the rest. */
export function WorkSplit() {
  const { t } = useLanguage();
  const slot = useId();
  const live = useContext(Attention) === slot;
  return <section className="wq" aria-labelledby="wq-title">
    <h2 id="wq-title">{t("Selected work", "Utvalgt arbeid")}</h2>
    <div className="wq-screen">
      <ul className="wq-films" data-preview-slot={slot}>
        {splitFilms.map(id => {
          const film = originalFilm(id); const title = displayFilmTitle(id);
          return <li key={id} className={`wq-film wq-${id}`}>
            <FilmTrigger id={id} className="wq-link" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
              <MotionMedia media={media[id]} active={live} deferPoster className="wq-media" sizes="56vw" />
              <span className="wq-shade" aria-hidden="true" />
              <span className="wq-caption"><strong>{title}</strong><span>{t(film.category, film.categoryNb)}</span></span>
              <PlayDisc className="wq-play" />
            </FilmTrigger>
          </li>;
        })}
      </ul>
      <Link href="/work" className="wq-all">{t("See all work", "Se alt arbeid")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
    </div>
  </section>;
}
