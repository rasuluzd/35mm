"use client";

import Link from "next/link";
import { useCallback, useContext, useId, useRef, useState, useSyncExternalStore } from "react";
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
const POINTER = "(hover: hover) and (pointer: fine)";
const subscribe = (callback: () => void) => { const query = window.matchMedia(POINTER); query.addEventListener("change", callback); return () => query.removeEventListener("change", callback); };

/** One film: it stands on its still, and plays from the top while the pointer (or the keyboard) is on it. */
function SplitFrame({ id, cue }: { id: SplitFilm; cue: boolean }) {
  const { t } = useLanguage();
  const [on, setOn] = useState(false);
  const video = useRef<HTMLVideoElement | null>(null);
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; }, []);
  const stop = () => { setOn(false); if (video.current?.readyState) video.current.currentTime = 0; };
  const film = originalFilm(id); const title = displayFilmTitle(id);
  return <li className={`wq-film wq-${id}`} data-on={on}
    onPointerEnter={event => { if (event.pointerType === "mouse") setOn(true); }} onPointerLeave={stop}
    onFocus={event => { if (event.target.matches(":focus-visible")) setOn(true); }} onBlur={stop}>
    <FilmTrigger id={id} className="wq-link" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
      <MotionMedia media={media[id]} active={on} cue={cue} deferPoster className="wq-media" sizes="56vw" onVideo={attach} />
      <span className="wq-shade" aria-hidden="true" />
      <span className="wq-caption"><strong>{title}</strong><span>{t(film.category, film.categoryNb)}</span></span>
      <PlayDisc size="small" className="wq-play" />
    </FilmTrigger>
  </li>;
}

/** A taste of the archive: four works on one screen, divided by the 35mm seam, and the way to the rest where they meet. */
export function WorkSplit() {
  const { t } = useLanguage();
  const slot = useId();
  const live = useContext(Attention) === slot;
  // Only a pointer can hover, so only then are the loops fetched ahead; a phone keeps to the four stills.
  const pointer = useSyncExternalStore(subscribe, () => window.matchMedia(POINTER).matches, () => false);
  return <section className="wq" aria-labelledby="wq-title">
    <h2 id="wq-title">{t("Selected work", "Utvalgt arbeid")}</h2>
    <div className="wq-screen">
      <ul className="wq-films" data-preview-slot={slot}>{splitFilms.map(id => <SplitFrame key={id} id={id} cue={live && pointer} />)}</ul>
      <Link href="/work" className="wq-all"><span>{t("See all", "Se alt")} <br />{t("work", "arbeid")}</span><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="2.2" /></svg></Link>
    </div>
  </section>;
}
