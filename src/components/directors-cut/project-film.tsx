"use client";

import Link from "next/link";
import { useContext, useId, useState, ViewTransition, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { homeDirectory } from "@/lib/home-program";
import { serviceForWork } from "@/lib/services";
import { workNotes } from "@/lib/work-notes";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import { PlayDisc } from "../player/play-glyph";
import { BackLink, SiteFrame } from "./site-content";
import { contactEmail } from "@/lib/site";
import "./project-film.css";

function Screen({ id }: { id: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  const slot = useId(); const active = useContext(Attention) === slot;
  return <section className="pf-screen" aria-label={t(`${title}, film`, `${title}, film`)} data-film-id={id} style={{ "--pf-ratio": film.ratio, "--pf-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <ViewTransition name={`film-${id}`} share="morph" default="none"><div className="pf-screen-frame" data-preview-slot={slot}>
      <MotionMedia media={film.media} active={active} priority className="pf-media" sizes="100vw" />
      <FilmTrigger id={id} className="pf-play" label={t(`Play ${title}`, `Spill av ${title}`)}>
        <PlayDisc className="pf-play-icon" />
        <span className="pf-play-text"><strong>{t("Play the film", "Spill filmen")}</strong><span>{film.duration} · {film.silent ? t("No sound", "Uten lyd") : t("With sound", "Med lyd")}</span></span>
      </FilmTrigger>
    </div></ViewTransition>
  </section>;
}

export function ProjectFilm({ id }: { id: string }) {
  const { locale, t } = useLanguage();
  const film = originalFilm(id); const title = displayFilmTitle(id); const service = serviceForWork(id);
  const order = homeDirectory as readonly string[];
  const position = order.indexOf(id);
  const nextId = order[(position + 1) % order.length] || order[0];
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
    <section className="pf-cta" aria-labelledby="pf-cta-title">
      <h2 id="pf-cta-title">{t("Want something like this?", "Vil dere ha noe lignende?")}</h2>
      <p>{t("Tell us briefly what you want to make. We'll come back with how we'd approach it and what it takes.", "Fortell kort hva dere vil lage. Vi kommer tilbake med hvordan vi ville løst det, og hva som skal til.")}</p>
      <div className="pf-cta-actions">
        <Link className="pf-cta-primary" href={`/contact?type=${encodeURIComponent(service.type)}&ref=${id}`}>{t("Start a project", "Start et prosjekt")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
        {contactEmail && <a className="pf-cta-mail" href={`mailto:${contactEmail}?subject=${encodeURIComponent(t(`Like ${title}`, `Noe som ${title}`))}`}>{contactEmail}</a>}
      </div>
    </section>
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
