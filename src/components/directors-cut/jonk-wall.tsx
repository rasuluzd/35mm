"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { jonkWall } from "@/lib/jonk";
import { serviceForWork } from "@/lib/services";
import { contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc, SoundGlyph } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { BackLink, SiteFrame } from "./site-content";
import "./project-film.css";
import "./jonk-wall.css";

/** One phone on the wall: the clip loops silently while it is on screen; a press plays it whole, with sound. */
function Clip({ id }: { id: string }) {
  const { t } = useLanguage(); const film = originalFilm(id); const title = displayFilmTitle(id);
  // The small cut everywhere: a tile is never wider than about 260 px.
  const media = useMemo<MediaAsset>(() => ({ ...film.media, src: film.media.mobileSrc, poster: film.media.mobilePoster ?? film.media.poster, mobilePoster: undefined }), [film]);
  const bar = useRef<HTMLElement>(null);
  // A story-style bar follows the loop; it snaps back when the loop wraps.
  const follow = useCallback((video: HTMLVideoElement | null) => {
    if (!video) return;
    let last = 0;
    video.addEventListener("timeupdate", () => {
      const element = bar.current; if (!element || !video.duration) return;
      const progress = video.currentTime / video.duration;
      element.style.transitionDuration = progress < last ? "0s" : "";
      element.style.transform = `scaleX(${progress.toFixed(3)})`; last = progress;
    });
  }, []);
  return <FilmTrigger id={id} className="jw-clip" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
    <span className="jw-screen">
      <MotionMedia media={media} className="jw-media" sizes="(max-width: 700px) 60vw, 240px" onVideo={follow} />
      <span className="jw-bar" aria-hidden="true"><i ref={bar} /></span>
      <PlayDisc className="jw-play play-disc-hover" />
      <span className="jw-caption"><strong>{title}</strong><span>{film.duration}{!film.silent && <SoundGlyph />}</span></span>
    </span>
  </FilmTrigger>;
}

export function JonkWall() {
  const { locale, t } = useLanguage();
  const service = serviceForWork("jonk"); const count = jonkWall.reduce((sum, group) => sum + group.ids.length, 0);
  return <SiteFrame className="pf-page jw-page" type={service.type} invite={false}>
    <header className="pf-head">
      <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
      <h1>JØNK</h1>
      <dl className="pf-facts">
        <div><dt>{t("Category", "Kategori")}</dt><dd>{t("Social content", "Sosialt innhold")}</dd></div>
        <div><dt>{t("Videos", "Videoer")}</dt><dd>{count}</dd></div>
        <div><dt>{t("Format", "Format")}</dt><dd>9:16</dd></div>
      </dl>
    </header>
    {jonkWall.map((group, index) => <section className="jw-group" key={group.title.en} aria-labelledby={`jw-${index}`}>
      <div className="jw-group-head">
        <span className="jw-n" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <h2 id={`jw-${index}`}>{group.title[locale]}</h2>
        <span className="jw-count">{group.ids.length} {t("videos", "videoer")}</span>
      </div>
      <ol className="jw-rail">{group.ids.map(id => <li key={id}><Clip id={id} /></li>)}</ol>
    </section>)}
    <section className="pf-cta" aria-labelledby="pf-cta-title">
      <h2 id="pf-cta-title">{t("Want something like this?", "Vil dere ha noe lignende?")}</h2>
      <div className="pf-cta-actions">
        <Link className="pf-cta-primary" href={`/contact?type=${encodeURIComponent(service.type)}&ref=jonk`}>{t("Get a quote", "Få et tilbud")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
        <a className="pf-cta-mail" href={contactPhoneHref}>{contactPhone}</a>
        <a className="pf-cta-mail" href={`mailto:${contactEmail}?subject=${encodeURIComponent(t("Like JØNK", "Noe som JØNK"))}`}>{contactEmail}</a>
      </div>
    </section>
  </SiteFrame>;
}
