"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { jonkViews, jonkWall, viewsLabel as views } from "@/lib/jonk";
import { serviceForWork } from "@/lib/services";
import { contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc, SoundGlyph } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { BackLink, SiteFrame } from "./site-content";
import "./jonk-wall.css";

// JØNK's work on 35MM's petrol and ink, dressed in JØNK's own graphics, all taken from their videos: the green and yellow
// name tags, the round price sticker, the hard green shadow on display type, and a menu board's dotted line from a name to
// its price (here, the running time). Header, type, player and close stay 35MM.
const count = jonkWall.reduce((sum, group) => sum + group.ids.length, 0);
const columns = Math.max(...jonkWall.map(group => group.ids.length));
const seconds = (id: string) => { const [m, s] = originalFilm(id).duration.split(":").map(Number); return m * 60 + s; };
/** A chapter's running time, summed from its clips. */
function runtime(ids: string[]) { const total = ids.reduce((sum, id) => sum + seconds(id), 0); return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`; }
function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }

/** One phone: the clip loops silently while it is on screen; a press plays it whole, with sound.
 *  `below` sets the title under the picture (the wall); otherwise it lies over it (the homepage shelf).
 *  `active` holds it still while its panel on the shelf is closed. */
export function Clip({ id, below = false, active = true }: { id: string; below?: boolean; active?: boolean }) {
  const { locale, t } = useLanguage(); const film = originalFilm(id); const title = displayFilmTitle(id);
  const seen = below && jonkViews[id] ? views(jonkViews[id], locale) : null;
  // The small cut everywhere: a phone is never wider than about 300 px.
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
  const caption = <span className="jw-caption"><strong>{title}</strong><i aria-hidden="true" /><span>{film.duration}{!film.silent && <SoundGlyph />}</span></span>;
  return <FilmTrigger id={id} className={`jw-clip${below ? " jw-clip-below" : ""}`} label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`) + (seen ? t(`, ${seen} views on Instagram`, `, ${seen} visninger på Instagram`) : "")}>
    <span className="jw-screen">
      <MotionMedia media={media} active={active} className="jw-media" sizes="(max-width: 700px) 60vw, 240px" onVideo={follow} />
      <span className="jw-bar" aria-hidden="true"><i ref={bar} /></span>
      <PlayDisc className="jw-play play-disc-hover" />
      {!below && caption}
    </span>
    {below && caption}
    {seen && <span className="jw-views" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="3" fill="currentColor" /></svg>{seen} {t("views", "visninger")}</span>}
  </FilmTrigger>;
}

/** The montage of one-second cuts, held like a phone with a price sticker for the count. */
function Montage() {
  const { t } = useLanguage();
  return <div className="jw-phone">
    <span className="jw-screen"><MotionMedia media={originalFilm("jonk").media} className="jw-media" sizes="(max-width: 700px) 44vw, 280px" /></span>
    <span className="jw-sticker" aria-hidden="true">{count}<small>{t("videos", "videoer")}</small></span>
  </div>;
}

export function JonkWall() {
  const { locale, t } = useLanguage();
  const service = serviceForWork("jonk");
  return <SiteFrame className="pf-page jw-page" type={service.type} invite={false}>
    <section className="jw-hero" aria-labelledby="jw-title">
      <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
      <div className="jw-hero-copy">
        {/* Two stacked name tags, as JØNK titles the people in its videos. */}
        <p className="jw-tags"><span>{t("Social content", "Sosialt innhold")}</span><span>{count} × 9:16</span></p>
        <h1 id="jw-title">JØNK</h1>
        <p className="jw-lead">{t("Twenty-four videos. One burger chain.", "Tjuefire videoer. Én burgerkjede.")}</p>
      </div>
      <Montage />
    </section>
    {/* A section per chapter: its slate (number, title, count and running time), then one row of its phones (a swipe rail on phones). */}
    <div className="jw-wall">
      {jonkWall.map((group, index) => <section className="jw-group" key={group.title.en} aria-labelledby={`jw-${index}`}>
        <div className="jw-group-head">
          <span className="jw-n" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h2 id={`jw-${index}`}>{group.title[locale]}</h2>
          <span className="jw-count">{group.ids.length} {t("videos", "videoer")} · {runtime(group.ids)}</span>
        </div>
        <div className="jw-rail" style={{ "--n": columns } as CSSProperties}>{group.ids.map(id => <Clip key={id} id={id} below />)}</div>
      </section>)}
    </div>
    <section className="pf-cta" aria-labelledby="pf-cta-title">
      <h2 id="pf-cta-title">{t("Want something like this?", "Vil dere ha noe lignende?")}</h2>
      <div className="pf-cta-actions">
        <Link className="pf-cta-primary" href={`/contact?type=${encodeURIComponent(service.type)}&ref=jonk`}>{t("Get a quote", "Få et tilbud")}<Arrow /></Link>
        <a className="pf-cta-mail" href={contactPhoneHref}>{contactPhone}</a>
        <a className="pf-cta-mail" href={`mailto:${contactEmail}?subject=${encodeURIComponent(t("Like JØNK", "Noe som JØNK"))}`}>{contactEmail}</a>
      </div>
    </section>
  </SiteFrame>;
}
