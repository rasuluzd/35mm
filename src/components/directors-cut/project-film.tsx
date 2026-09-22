"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, ViewTransition, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { homeDirectory } from "@/lib/home-program";
import { serviceForWork } from "@/lib/services";
import { workNotes } from "@/lib/work-notes";
import { filmFrames, timecode } from "@/lib/film-frames";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger, PlayIcon } from "./shared";
import { BackLink, SiteFrame } from "./site-content";
import "./project-film.css";

function Screen({ id }: { id: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  const slot = useId(); const active = useContext(Attention) === slot;
  return <section className="pf-screen" aria-label={t(`${title}, film`, `${title}, film`)} data-film-id={id} style={{ "--pf-ratio": film.ratio, "--pf-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <ViewTransition name={`film-${id}`} share="morph" default="none"><div className="pf-screen-frame" data-preview-slot={slot}>
      <MotionMedia media={film.media} active={active} priority className="pf-media" sizes="100vw" />
      <FilmTrigger id={id} className="pf-play" label={t(`Play ${title}`, `Spill av ${title}`)}>
        <span className="pf-play-icon"><PlayIcon /></span>
        <span className="pf-play-text"><strong>{t("Play the film", "Spill filmen")}</strong><span>{film.duration} · {film.silent ? t("No sound", "Uten lyd") : t("With sound", "Med lyd")}</span></span>
      </FilmTrigger>
    </div></ViewTransition>
  </section>;
}

function Frames({ id }: { id: string }) {
  const frames = filmFrames[id] || []; const film = originalFilm(id); const title = displayFilmTitle(id);
  const { t } = useLanguage(); const { reduced } = useMotion(); const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current; if (!element || reduced) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.seen = "true"; observer.unobserve(entry.target); }
    }), { threshold: .35 });
    element.querySelectorAll(".pf-frame").forEach(frame => observer.observe(frame));
    return () => observer.disconnect();
  }, [reduced]);
  if (!frames.length) return null;
  const portrait = film.ratio === "9 / 16";
  return <section ref={root} className="pf-frames" data-portrait={portrait} data-motion={reduced ? "still" : "advance"} aria-labelledby="pf-frames-title">
    <h2 id="pf-frames-title">{t("Frames from the film", "Bilder fra filmen")}</h2>
    <div className="pf-frame-grid">
      {frames.map((frame, index) => <figure key={frame.src} className={`pf-frame pf-frame-${index + 1}`} style={{ "--pf-frame-ratio": `${frame.width} / ${frame.height}` } as CSSProperties}>
        <div className="pf-frame-picture"><img src={frame.src} alt={t(`Frame from ${title} at ${timecode(frame.time)}`, `Bilde fra ${title} ved ${timecode(frame.time)}`)} width={frame.width} height={frame.height} loading="lazy" decoding="async" /></div>
        <figcaption><span>{timecode(frame.time)}</span></figcaption>
      </figure>)}
    </div>
  </section>;
}

export function ProjectFilm({ id }: { id: string }) {
  const { locale, t } = useLanguage();
  const film = originalFilm(id); const title = displayFilmTitle(id); const service = serviceForWork(id);
  const order = homeDirectory as readonly string[];
  const nextId = order[(order.indexOf(id) + 1) % order.length] || order[0];
  const next = originalFilm(nextId);
  // The teaser only claims the morph once the visitor reaches for it, so arrivals from the archive never pair with it off-screen.
  const [armed, setArmed] = useState(false);
  return <SiteFrame className={`pf-page${film.ratio === "9 / 16" ? " pf-portrait" : ""}`} type={service.type}>
    <header className="pf-head">
      <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
      <h1>{title}</h1>
      <dl className="pf-facts">
        <div><dt>{t("Category", "Kategori")}</dt><dd>{t(film.category, film.categoryNb)}</dd></div>
        <div><dt>{t("Length", "Varighet")}</dt><dd>{film.duration}</dd></div>
        <div><dt>{t("Format", "Format")}</dt><dd>{film.ratio.replaceAll(" / ", ":")}</dd></div>
      </dl>
    </header>
    <Screen id={id} />
    <section className="pf-context" aria-label={t("About the film", "Om filmen")}>
      <p className="pf-note">{workNotes[id][locale]}</p>
      <div className="pf-service">
        <h2>{t("A similar production?", "En lignende produksjon?")}</h2>
        <Link href={`/services/${service.slug}`}>{service.title[locale]}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
        <p>{service.summary[locale]}</p>
      </div>
    </section>
    <Frames id={id} />
    <section className="pf-next" aria-label={t("Next film", "Neste film")}>
      <Link href={`/work/${nextId}`} className="pf-next-link" onPointerEnter={() => setArmed(true)} onPointerDown={() => setArmed(true)} onFocus={() => setArmed(true)}>
        <span className="pf-next-label">{t("Next film", "Neste film")}</span>
        <ViewTransition name={armed ? `film-${nextId}` : undefined} share="morph" default="none"><span className="pf-next-picture"><img src={next.media.poster} alt="" loading="lazy" decoding="async" /></span></ViewTransition>
        <span className="pf-next-title">{displayFilmTitle(nextId)}</span>
        <span className="pf-next-meta">{t(next.category, next.categoryNb)} · {next.duration}</span>
      </Link>
    </section>
  </SiteFrame>;
}
