"use client";

import Link from "next/link";
import { useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { openingFilm, programmeFilms as films, programmeMedia, type ProgrammeFilm } from "@/lib/home-program";
import { displayFilmTitle } from "@/lib/display-film-title";
import { filmGroups, filmsOf } from "@/lib/work-groups";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc } from "../player/play-glyph";
import { Attention } from "./film-field";
import { SiteClose } from "./klippet-tail";
import { ServicesMixer } from "./services-mixer";
import { FilmTrigger } from "./shared";
import { WorkSplit } from "./work-split";
import "./klippet-work.css";

// Built once: MotionMedia restarts its loading when the media object changes.
const media = Object.fromEntries(films.map(id => [id, { ...originalFilm(id).media, ...programmeMedia[id], alt: "" }])) as Record<ProgrammeFilm, MediaAsset>;
const follow = (query: string) => ({
  subscribe: (callback: () => void) => { const list = window.matchMedia(query); list.addEventListener("change", callback); return () => list.removeEventListener("change", callback); },
  matches: () => window.matchMedia(query).matches,
});
const abreast = follow("(min-width: 901px), (orientation: landscape)"); // the slices' layout in klippet-work.css
const mouse = follow("(hover: hover) and (pointer: fine)");
const no = () => false;

function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.8" /></svg>; }

/** One of the three. Beside the others it stands on its still until it is opened, and then plays from the top. */
function Slice({ id, open, playing, cue, beside, slot, onOpen }: { id: ProgrammeFilm; open: boolean; playing: boolean; cue: boolean; beside: boolean; slot: string; onOpen: () => void }) {
  const { t } = useLanguage();
  const film = originalFilm(id); const title = displayFilmTitle(id);
  const kind = filmGroups.find(group => filmsOf(group).includes(id))?.name ?? { en: film.category, nb: film.categoryNb };
  const video = useRef<HTMLVideoElement | null>(null);
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; }, []);
  useEffect(() => { if (beside && !open && video.current?.readyState) video.current.currentTime = 0; }, [beside, open]);
  return <article className={`kp-film kp-${id}`} data-film-id={id} data-open={open} data-preview-slot={slot} aria-labelledby={`${slot}-title`}
    onPointerEnter={event => { if (event.pointerType === "mouse") onOpen(); }} onFocus={event => { if (event.target.matches(":focus-visible")) onOpen(); }}>
    <FilmTrigger id={id} className="kp-trigger" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
      <MotionMedia media={media[id]} active={playing} cue={cue} deferPoster className="kp-footage" sizes="(max-width: 900px) 100vw, 60vw" onVideo={attach} />
      <span className="kp-shade" aria-hidden="true" />
      <PlayDisc size="small" className="kp-play" />
    </FilmTrigger>
    <div className="kp-caption">
      <h3 id={`${slot}-title`}>{title}</h3>
      <p>{t(kind.en, kind.nb)}<span>{film.duration}</span></p>
      <Link className="kp-about" href={workPath(id)} aria-label={t(`About ${title}`, `Om ${title}`)}>{t("About the project", "Om prosjektet")}<Arrow /></Link>
    </div>
  </article>;
}

/** The homepage's three films as one picture, cut in three on the 35mm seam. One is open and plays, two stand beside it;
 *  the pointer (or the keyboard) opens another, and it stays open. Phones, and tablets held upright, get them one over the other, on one screen. */
function FilmStrip() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(films.indexOf(openingFilm));
  const beside = useSyncExternalStore(abreast.subscribe, abreast.matches, no);
  const pointer = useSyncExternalStore(mouse.subscribe, mouse.matches, no);
  const base = useId(); const slots = films.map(id => `${base}${id}`);
  // Side by side the three share one place on the screen, so whichever slot is chosen stands for them all.
  const seen = slots.indexOf(useContext(Attention) ?? "");
  return <section id="work" className="kp-work" aria-labelledby="kp-work-title">
    <h2 id="kp-work-title" className="sr-only">{t("Selected films", "Utvalgte filmer")}</h2>
    <div className="kp-strip" data-open={open}>
      {films.map((id, index) => <Slice key={id} id={id} slot={slots[index]} beside={beside} open={open === index} playing={beside ? seen >= 0 && open === index : seen === index}
        cue={beside && pointer && seen >= 0} onOpen={() => setOpen(index)} />)}
    </div>
  </section>;
}

export function KlippetWork() {
  return <div className="kp-body">
    <FilmStrip />
    <ServicesMixer />
    <WorkSplit />
    <SiteClose />
  </div>;
}
