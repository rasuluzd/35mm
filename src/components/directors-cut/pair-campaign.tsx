"use client";

import Link from "next/link";
import { useEffect, useRef, ViewTransition } from "react";
import { originalFilm } from "@/lib/original-films";
import { serviceForWork } from "@/lib/services";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc, PlayGlyph, SoundGlyph } from "../player/play-glyph";
import { FilmAsk, NextFilm } from "./project-film";
import { FilmTrigger } from "./shared";
import { BackLink, SiteFrame } from "./site-content";
import "./project-film.css";
import "./pair-campaign.css";

// The PUMA campaign's own page (/work/everybody-wants-a-pair; the film inside it is Pakken). The campaign line is the page: EVERYBODY WANTS, then the film where the object of
// the sentence belongs, and A PAIR only at the end, when the box opens. Paper and ink are 35MM's two colours the other way round.
const ID = "pakken";
// Passages of the edit, cut by scripts/encode-films.py (LOOPS). `start` is where each begins in the film, in seconds.
const loop = (name: string, alt: string): MediaAsset => ({
  src: `/media/films/${name}.mp4`, mobileSrc: `/media/films/${name}-mobile.mp4`, poster: `/media/films/${name}.webp`, mobilePoster: `/media/films/${name}-mobile.webp`,
  aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});
const chase = { start: 29, media: loop("pakken-jakten", "A runner with a shoebox comes down a ramp past a brick wall, three friends close behind.") };
const pair = { start: 54, media: loop("pakken-paret", "A shoebox opens on a pair of black and white suede sneakers in a courtyard.") };
// Must match the media query that sets the pinned layout in pair-campaign.css.
const PINNED = "(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

/** PUMA's mark as the film's own end card shows it (public/brand/puma.png is cut from that frame); it takes the text colour. */
export function PumaMark({ className = "" }: { className?: string }) { return <span className={`ep-mark ${className}`} role="img" aria-label="PUMA" />; }

/** A passage of the film, in its own ratio; a press plays the film from there. */
function Passage({ item, label, className }: { item: typeof chase; label: string; className: string }) {
  return <FilmTrigger id={ID} start={item.start} className={`ep-passage ${className}`} label={label}>
    <MotionMedia media={item.media} className="ep-media" sizes="(max-width: 999px) 100vw, 62vw" />
    <PlayDisc size="small" className="ep-passage-play play-disc-hover" />
  </FilmTrigger>;
}

export function PairCampaign() {
  const { t } = useLanguage(); const film = originalFilm(ID);
  const hero = useRef<HTMLElement>(null); const slot = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null); const frame = useRef<HTMLDivElement>(null);
  // Wide screens: the film starts as the last word of the line (the slot after WANTS) and grows to the whole screen with the scroll.
  // The stylesheet does the layout and the motion; this only hands it where the slot is (--ep-x, --ep-y, --ep-s) and how far the
  // hero has scrolled (--ep-p). Everywhere else the film simply stands under the line, full width.
  useEffect(() => {
    const root = hero.current, from = slot.current, box = stage.current, to = frame.current;
    if (!root || !from || !box || !to) return;
    const pinned = window.matchMedia(PINNED); let tick = 0;
    const progress = () => {
      tick = 0;
      const rect = root.getBoundingClientRect(); const span = rect.height - window.innerHeight;
      // The film is full size a little before the hero lets go, so it holds for a moment.
      const linear = span > 0 ? Math.min(1, Math.max(0, -rect.top / (span * .8))) : 1;
      root.style.setProperty("--ep-p", (linear * linear * (3 - 2 * linear)).toFixed(4));
    };
    const measure = () => {
      if (!pinned.matches) { root.removeAttribute("data-ready"); return; }
      // The frame is centred in the stage at its full size; the slot is where it starts.
      const a = from.getBoundingClientRect(); const b = box.getBoundingClientRect();
      root.style.setProperty("--ep-s", (a.width / to.offsetWidth).toFixed(5));
      root.style.setProperty("--ep-x", `${(a.left - b.left - (b.width - to.offsetWidth) / 2).toFixed(1)}px`);
      root.style.setProperty("--ep-y", `${(a.top - b.top - (b.height - to.offsetHeight) / 2).toFixed(1)}px`);
      root.setAttribute("data-ready", ""); progress();
    };
    const schedule = () => { if (pinned.matches && !tick) tick = requestAnimationFrame(progress); };
    const sizes = new ResizeObserver(measure); sizes.observe(root);
    document.fonts.ready.then(measure);
    pinned.addEventListener("change", measure); window.addEventListener("scroll", schedule, { passive: true });
    return () => { sizes.disconnect(); cancelAnimationFrame(tick); pinned.removeEventListener("change", measure); window.removeEventListener("scroll", schedule); };
  }, []);
  const play = t("Play the film", "Spill filmen");
  return <SiteFrame className="pf-page ep-page" type={serviceForWork(ID).type} invite={false}>
    <section className="ep-hero" ref={hero} aria-labelledby="ep-title">
      <div className="ep-stage">
        <div className="ep-top">
          <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
          <p className="ep-meta"><PumaMark /><span>{t("Campaign film", "Kampanjefilm")}</span><span>{film.duration}</span></p>
        </div>
        <h1 id="ep-title" className="sr-only">Everybody wants a pair</h1>
        {/* The line is set as picture; the heading above carries it for readers who don't see it. */}
        <p className="ep-line" aria-hidden="true">Everybody</p>
        <p className="ep-line" aria-hidden="true">Wants<i className="ep-slot" ref={slot} /></p>
        <div className="ep-film" ref={stage}>
          <ViewTransition name={`film-${ID}`} share="morph" default="none"><div className="ep-frame" ref={frame}>
            <MotionMedia media={film.media} priority className="ep-media" sizes="100vw" />
            <FilmTrigger id={ID} className="ep-play" label={t("Play Everybody wants a pair", "Spill av Everybody wants a pair")}>
              <PlayDisc className="ep-play-icon" />
              <span className="ep-play-text"><strong>{play}</strong><span>{film.duration} · {t("With sound", "Med lyd")}</span></span>
            </FilmTrigger>
          </div></ViewTransition>
        </div>
        <p className="ep-lead">{t("One parcel at Bunnpris. Everybody wants it.", "Én pakke på Bunnpris. Alle vil ha den.")}</p>
      </div>
    </section>
    {/* The pickup slip, as the film's own notice gives it, beside the run from the shop. */}
    <section className="ep-run" aria-label={t("The chase", "Jakten")}>
      <dl className="ep-slip">
        <div className="ep-code"><dt>{t("Pickup code", "Hentekode")}</dt><dd>847291</dd></div>
        <div><dt>{t("Pickup point", "Hentested")}</dt><dd>Bunnpris</dd></div>
        <div><dt>{t("Length", "Varighet")}</dt><dd>{film.duration}</dd></div>
        <div><dt>{t("Format", "Format")}</dt><dd>16:9</dd></div>
      </dl>
      <Passage item={chase} className="ep-run-film" label={t("Play the film from the chase", "Spill filmen fra jakten")} />
    </section>
    <section className="ep-pair" aria-labelledby="ep-pair-title">
      <Passage item={pair} className="ep-pair-film" label={t("Play the film from the box", "Spill filmen fra esken")} />
      <div className="ep-pair-copy">
        <h2 id="ep-pair-title">A pair.</h2>
        {/* The film ends on the line and then the mark; so does the page. */}
        <div className="ep-pair-end">
          <FilmTrigger id={ID} className="play-trigger" label={t("Play Everybody wants a pair", "Spill av Everybody wants a pair")}>
            <span className="play-pill"><span className="play-pill-disc"><PlayGlyph /></span><span>{play}</span><span className="play-pill-meta">{film.duration}<SoundGlyph /></span></span>
          </FilmTrigger>
          <PumaMark />
        </div>
      </div>
    </section>
    <FilmAsk id={ID} />
    <NextFilm id={ID} />
  </SiteFrame>;
}
