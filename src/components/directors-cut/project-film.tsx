"use client";

import Link from "next/link";
import { useContext, useId, useState, ViewTransition, type CSSProperties } from "react";
import { isSpecAd, originalFilm, specAdNote } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { workOrder } from "@/lib/work-groups";
import { serviceForWork } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import { PlayDisc } from "../player/play-glyph";
import { BackLink, SiteFrame } from "./site-content";
import { contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import "./project-film.css";
import { workPath } from "@/lib/work-paths";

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

/** The ask after a film: one clear action, then the phone and the address. */
export function FilmAsk({ id }: { id: string }) {
  const { t } = useLanguage(); const title = displayFilmTitle(id); const service = serviceForWork(id);
  return <section className="pf-cta" aria-labelledby="pf-cta-title">
    <h2 id="pf-cta-title">{t("Want something like this?", "Vil dere ha noe lignende?")}</h2>
    <div className="pf-cta-actions">
      <Link className="pf-cta-primary" href={`/contact?type=${encodeURIComponent(service.type)}&ref=${id}`}>{t("Get a quote", "Få et tilbud")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
      <a className="pf-cta-mail" href={contactPhoneHref}>{contactPhone}</a>
      <a className="pf-cta-mail" href={`mailto:${contactEmail}?subject=${encodeURIComponent(t(`Like ${title}`, `Noe som ${title}`))}`}>{contactEmail}</a>
    </div>
  </section>;
}

/** The film after this one on the work page, as a teaser. A reel with its own page leads to JØNK. */
export function NextFilm({ id }: { id: string }) {
  const { t } = useLanguage();
  const place = workOrder.indexOf(id); const nextId = place < 0 ? "jonk" : workOrder[(place + 1) % workOrder.length];
  const next = originalFilm(nextId);
  // The teaser only claims the morph once the visitor reaches for it, so arrivals from the archive never pair with it off-screen.
  const [armed, setArmed] = useState(false);
  return <section className="pf-next" aria-label={t("Next film", "Neste film")}>
    <Link href={workPath(nextId)} className="pf-next-link" onPointerEnter={() => setArmed(true)} onPointerDown={() => setArmed(true)} onFocus={() => setArmed(true)}>
      <span className="pf-next-label">{t("Next film", "Neste film")}</span>
      <ViewTransition name={armed ? `film-${nextId}` : undefined} share="morph" default="none"><span className="pf-next-picture"><img src={next.media.poster} alt="" loading="lazy" decoding="async" /></span></ViewTransition>
      <span className="pf-next-title">{displayFilmTitle(nextId)}</span>
      <span className="pf-next-meta">{t(next.category, next.categoryNb)} · {next.duration}</span>
    </Link>
  </section>;
}

export function ProjectFilm({ id }: { id: string }) {
  const { t } = useLanguage();
  const film = originalFilm(id); const title = displayFilmTitle(id);
  // The ask follows the film itself, so the page closes on the next film and a compact footer.
  return <SiteFrame className={`pf-page${film.ratio === "9 / 16" ? " pf-portrait" : ""}`} type={serviceForWork(id).type} invite={false}>
    <header className="pf-head">
      <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
      <h1>{title}</h1>
      <dl className="pf-facts">
        <div><dt>{t("Category", "Kategori")}</dt><dd>{t(film.category, film.categoryNb)}</dd></div>
        <div><dt>{t("Length", "Varighet")}</dt><dd>{film.duration}</dd></div>
        <div><dt>{t("Format", "Format")}</dt><dd>{film.ratio.replaceAll(" / ", ":")}</dd></div>
      </dl>
      {isSpecAd(film) && <p className="pf-fine">{t(specAdNote.en, specAdNote.nb)}</p>}
    </header>
    <Screen id={id} />
    <FilmAsk id={id} />
    <NextFilm id={id} />
  </SiteFrame>;
}
