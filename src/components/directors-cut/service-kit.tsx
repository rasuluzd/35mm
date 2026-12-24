"use client";

import { useContext, useId } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { PlayGlyph, SoundGlyph } from "../player/play-glyph";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import "./service-kit.css";

// Small parts the service pages share: the arrow, the attention slot and the play pill. The rest is in service-system.

/** Soft hyphens let long Norwegian compounds break on narrow screens instead of clipping. */
export const soft = (text: string) => text.replace("Filmproduksjon", "Film­produksjon");
export const cgiHref = "/services/3d-modellering";
export function Arrow() { return <svg className="sx-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
/** Each picture claims its own attention slot, so only the most visible one on screen moves. */
export function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }

/** Play the film: the one solid action for a page's lead film, with its runtime and, when it has one, sound. */
export function PlayPill({ id, className = "" }: { id: string; className?: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  return <FilmTrigger id={id} className={`play-trigger ${className}`} label={t(`Play ${title}, ${film.duration}${film.silent ? "" : ", with sound"}`, `Spill ${title}, ${film.duration}${film.silent ? "" : ", med lyd"}`)}>
    <span className="play-pill"><span className="play-pill-disc"><PlayGlyph /></span><span>{t("Play film", "Spill filmen")}</span><span className="play-pill-meta">{film.duration}{!film.silent && <SoundGlyph />}</span></span>
  </FilmTrigger>;
}
