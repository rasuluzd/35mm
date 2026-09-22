"use client";

import Link from "next/link";
import { useContext, useId, useRef, useState, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { PosterImage } from "../poster-image";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { useLanguage } from "../language-provider";
import { Attention } from "./film-field";
import { FilmTrigger, Mark, PlayIcon } from "./shared";
import { KryssklippWork } from "./kryssklipp";

export type WorkStudyVariant = "lysbord" | "kryssklipp" | "utsnitt";
const variants = [{ id: "lysbord", name: "Lysbord" }, { id: "kryssklipp", name: "Kryssklipp" }, { id: "utsnitt", name: "Utsnitt" }] as const;

export function WorkStudyNavigation({ variant }: { variant: WorkStudyVariant }) {
  return <nav className="ws-review" aria-label="Tre varianter av seksjonen under hero"><span>Seksjonsstudier</span>{variants.map(item => <Link key={item.id} href={`/utforsk/etter-hero?variant=${item.id}#work`} aria-current={variant === item.id ? "page" : undefined}>{item.name}</Link>)}<a href="#main" className="ws-review-hero">Til hero</a></nav>;
}

function StudyFooter({ light = false }: { light?: boolean }) {
  const { t } = useLanguage();
  return <div className={`ws-bottom${light ? " ws-bottom-light" : ""}`}><span>{t("Different worlds. The same eye.", "Ulike verdener. Det samme blikket.")}</span><Link href="/work">{t("All films", "Alle filmene")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 16h22M17 6l10 10-10 10" stroke="currentColor" strokeWidth="1.5" /></svg></Link></div>;
}

const board = [
  { id: "the-team", image: "/media/bildefelt/new-cut/the-team-portrait.webp", className: "ws-print-team", width: 780, height: 1000 },
  { id: "hoang", image: "/media/bildefelt/new-cut/hoang-escalator.webp", className: "ws-print-hoang", width: 1440, height: 994 },
  { id: "jewels", image: "/media/films/jewels-detail.webp", className: "ws-print-jewels", width: 1280, height: 720 },
  { id: "passages", image: "/media/films/passages-detail.webp", className: "ws-print-japan", width: 1280, height: 720 },
  { id: "megamo", image: "/media/films/megamo-detail.webp", className: "ws-print-overhand", width: 782, height: 540 },
];

function LightTable() {
  const { t } = useLanguage();
  return <><div className="ws-board">
    <div className="ws-board-mark" aria-hidden="true"><Mark /></div>
    {board.map(item => <figure key={item.id} className={`ws-print ${item.className}`}>
      <FilmTrigger id={item.id} label={t(`Play ${displayFilmTitle(item.id)}`, `Spill ${displayFilmTitle(item.id)}`)} className="ws-print-film">
        <PosterImage src={item.image} width={item.width} height={item.height} alt={originalFilm(item.id).alt} sizes="(max-width:700px) 70vw, 45vw" />
        <span className="ws-print-play"><PlayIcon /></span>
      </FilmTrigger>
      <figcaption><Link href={`/work/${item.id}`}>{displayFilmTitle(item.id)}</Link><span>{originalFilm(item.id).duration}</span></figcaption>
    </figure>)}
    <p className="ws-board-note">{t("Film is a way of seeing.", "Film er en måte å se på.")}</p>
  </div><StudyFooter light /></>;
}

const apertureIds = ["jewels", "hoang", "megamo"];
function Aperture() {
  const [selected, setSelected] = useState(0); const [open, setOpen] = useState(false);
  const { t } = useLanguage(); const { reduced, paused } = useMotion(); const quiet = reduced || paused;
  const slot = useId(); const active = useContext(Attention) === slot;
  const film = originalFilm(apertureIds[selected]); const stage = useRef<HTMLDivElement>(null);
  return <><div className="ws-aperture" data-open={open} data-quiet={quiet} data-project={film.id}>
    <div className="ws-fragments" ref={stage} data-preview-slot={slot}>
      <div className="ws-fragments-preview"><MotionMedia key={film.id} media={film.media} active={active && open} /></div>
      <div className="ws-shards" aria-hidden="true">{[0, 1, 2, 3, 4].map(index => <div className="ws-shard" key={`${film.id}-${index}`} style={{ "--shard": index, "--shift": [7, -5, 0, 9, -3][index] } as CSSProperties}><PosterImage src={film.detail} alt="" fill sizes="100vw" /></div>)}</div>
      <button className="ws-align" onClick={() => setOpen(value => !value)} aria-pressed={open}>
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d={open ? "M3 16h10m6 0h10M9 12l4 4-4 4m14-8-4 4 4 4" : "M3 16h26M7 12l-4 4 4 4m18-8 4 4-4 4"} stroke="currentColor" strokeWidth="1.3" /></svg>
        {open ? t("Split the frame", "Bryt opp bildet") : t("Bring it into focus", "Samle bildet")}
      </button>
    </div>
    <div className="ws-aperture-footer"><div className="ws-aperture-current" aria-live="polite"><h2>{displayFilmTitle(film.id)}</h2><span>{t(film.category, film.categoryNb)} / {film.duration}</span></div><FilmTrigger id={film.id} className="ws-aperture-play" label={t(`Play ${displayFilmTitle(film.id)}`, `Spill ${displayFilmTitle(film.id)}`)}><PlayIcon />{t("Play film", "Spill filmen")}</FilmTrigger>
      <div className="ws-project-picks" role="group" aria-label={t("Choose a film", "Velg en film")}>{apertureIds.map((id, index) => <button key={id} onClick={() => { setSelected(index); setOpen(false); }} aria-pressed={selected === index} aria-label={displayFilmTitle(id)}><PosterImage src={originalFilm(id).detail} width={160} height={100} alt="" /><span>{displayFilmTitle(id)}</span></button>)}</div>
    </div>
  </div><StudyFooter /></>;
}

export function WorkStudy({ variant }: { variant: WorkStudyVariant }) {
  const { t } = useLanguage();
  if (variant === "kryssklipp") return <KryssklippWork />;
  return <section id="work" className={`ws-study ws-${variant}`} aria-label={t("Selected films", "Utvalgte filmer")}>
    <div className="ws-topline"><span>{t("A few of our worlds", "Noen av våre verdener")}</span><Link href="/work">{t("Explore the films", "Utforsk filmene")}</Link></div>
    {variant === "lysbord" ? <LightTable /> : <Aperture />}
  </section>;
}
