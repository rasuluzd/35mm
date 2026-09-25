"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { homeDirectory } from "@/lib/home-program";
import { useLanguage } from "../language-provider";
import "./archive-credits.css";

/** The whole body of work as one credit roll: titles first, a programme monitor for the picture. */
export function ArchiveCredits() {
  const { t } = useLanguage();
  // Opens on the last film of the programme above, so the screening hands over to the index.
  const [current, setCurrent] = useState<string>("hoang");
  // Posters load when a title is first reached, not all fifteen up front.
  const [seen, setSeen] = useState<string[]>(["hoang"]);
  const show = (id: string) => { setCurrent(id); setSeen(list => list.includes(id) ? list : [...list, id]); };
  const film = originalFilm(current);
  return <section className="ac" aria-labelledby="ac-title">
    <div className="ac-side">
      <h2 id="ac-title">{t("All work", "Alt arbeid")}</h2>
      <p>{t(`${homeDirectory.length} films. Campaigns, music videos, short films and portraits.`, `${homeDirectory.length} filmer. Kampanjer, musikkvideoer, kortfilmer og portretter.`)}</p>
      <Link href="/work" className="ac-all">{t("See all films", "Se alle filmene")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
      <figure className="ac-monitor" aria-hidden="true" style={{ "--ac-ratio": film.ratio } as CSSProperties}>
        <div className="ac-monitor-frame">
          {seen.map(id => <img key={id} src={originalFilm(id).media.mobilePoster || originalFilm(id).media.poster} alt="" loading="lazy" decoding="async" data-on={id === current} />)}
        </div>
        <figcaption><span>{displayFilmTitle(current)}</span><span>{t(film.category, film.categoryNb)} · {film.duration}</span></figcaption>
      </figure>
    </div>
    <ul className="ac-roll">
      {homeDirectory.map(id => {
        const item = originalFilm(id);
        return <li key={id}><Link href={`/work/${id}`} data-on={id === current} onPointerEnter={() => show(id)} onFocus={() => show(id)}>
          <span className="ac-name">{displayFilmTitle(id)}</span>
          <span className="ac-meta">{t(item.category, item.categoryNb)}</span>
        </Link></li>;
      })}
    </ul>
  </section>;
}
