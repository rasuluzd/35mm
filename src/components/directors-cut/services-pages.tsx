"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { type Service } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { FilmTrigger } from "./shared";
import { PlayDisc, PlayGlyph, SoundGlyph } from "../player/play-glyph";
import { BackLink, SiteFrame } from "./site-content";
import { Arrow, Deliveries, Formats, Letterbox, MoreServices, Vertical, soft, useSlot } from "./services-parts";
import { ShotPlanIllustration, OnSetIllustration, EditIllustration } from "./illustrations/film";
import { BriefIllustration, FormatsIllustration, DeliveryIllustration } from "./illustrations/kampanje";
import { CalendarIllustration, SafeZoneIllustration, VerticalEditIllustration } from "./illustrations/sosialt";

/** Play the film: the one solid action under a service's lead example, with its runtime and, when it has one, sound. */
function PlayPill({ id, className = "" }: { id: string; className?: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  return <FilmTrigger id={id} className={`play-trigger ${className}`} label={t(`Play ${title}, ${film.duration}${film.silent ? "" : ", with sound"}`, `Spill ${title}, ${film.duration}${film.silent ? "" : ", med lyd"}`)}>
    <span className="play-pill"><span className="play-pill-disc"><PlayGlyph /></span><span>{t("Play film", "Spill filmen")}</span><span className="play-pill-meta">{film.duration}{!film.silent && <SoundGlyph />}</span></span>
  </FilmTrigger>;
}

/** A second film, previewing silently while it is the most visible picture; a press plays the whole film with sound. */
function Example({ id }: { id: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  const { slot, active } = useSlot();
  return <figure className="sd-example" data-film-id={id} style={{ "--sd-ratio": film.ratio, "--sd-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <FilmTrigger id={id} className="sd-example-screen" label={t(`Play ${title}`, `Spill av ${title}`)}>
      <span className="sd-example-picture" data-preview-slot={slot}><MotionMedia media={film.media} active={active} className="sd-example-media" sizes="(max-width: 999px) 92vw, 60vw" /></span>
      <PlayDisc className="sd-example-play" />
    </FilmTrigger>
    <figcaption><Link href={`/work/${id}`}>{title}<Arrow /></Link><span className="sd-example-meta">{t(film.category, film.categoryNb)} · {film.duration}</span></figcaption>
  </figure>;
}

export function ServicePage({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  const stepNames = service.slug === "film" ? [t("Before the shoot", "Før opptak"), t("On set", "Opptak"), t("In the edit", "I klippen")]
    : service.slug === "kampanje" ? [t("The message", "Budskapet"), t("Shoot and versions", "Opptak og versjoner"), t("Delivery", "Levering")]
      : [t("Channel and rhythm", "Kanal og rytme"), t("Framed for the format", "Riktig format"), t("Edits and next shoot", "Klipp og neste opptak")];
  // Each service follows one of its own productions through the tools it happens in, with that film's own footage.
  const stepVisuals: Record<string, ReactNode[]> = {
    film: [<ShotPlanIllustration key="plan" />, <OnSetIllustration key="shot" />, <EditIllustration key="edit" />],
    kampanje: [<BriefIllustration key="message" />, <FormatsIllustration key="versions" />, <DeliveryIllustration key="delivery" />],
    sosialt: [<CalendarIllustration key="rhythm" />, <SafeZoneIllustration key="safe" />, <VerticalEditIllustration key="edit" />],
  };
  const lead = service.examples[0]; const leadFilm = originalFilm(lead);
  // The lead film is the first picture on the page, so it is requested first.
  const hero = service.slug === "film" ? <Letterbox id={lead} title={null} priority />
    : service.slug === "kampanje" ? <Formats id={lead} priority />
      : <div className="sd-social-hero"><Vertical id={lead} priority /></div>;
  const heroCaption = <div className="sd-hero-caption">
    <div className="sd-hero-title"><Link href={`/work/${lead}`}>{displayFilmTitle(lead)}<Arrow /></Link><span className="sd-hero-meta">{t(leadFilm.category, leadFilm.categoryNb)} · {leadFilm.duration}</span></div>
    <PlayPill id={lead} className="sd-hero-play" />
  </div>;
  return <SiteFrame className={`sv-page sd-page sd-${service.slug}`} type={service.type}>
    <header className="sd-head">
      <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
      <h1>{soft(service.title[locale])}</h1>
      <p className="sd-lead">{service.lead[locale]}</p>
    </header>
    <section className="sd-hero" data-film-id={lead} aria-label={t("Work example", "Arbeidseksempel")}>{hero}{heroCaption}</section>
    <section className="sd-scope" aria-labelledby="sd-scope-title">
      <h2 id="sd-scope-title">{t("What you get", "Det dere får")}</h2>
      <Deliveries service={service} />
    </section>
    <section className="sd-process" aria-labelledby="sd-process-title">
      <h2 id="sd-process-title">{t("Behind the scenes", "Bak kulissene")}</h2>
      <ol className="sd-steps">{service.process.map((step, index) => <li key={step.en} className="sd-step">
        <div className="sd-step-copy"><span className="sd-step-n">{String(index + 1).padStart(2, "0")}</span><h3>{stepNames[index]}</h3><p>{step[locale]}</p></div>
        <div className="sd-step-visual">{stepVisuals[service.slug]?.[index]}</div>
      </li>)}</ol>
    </section>
    <section className="sd-examples" aria-labelledby="sd-examples-title">
      <h2 id="sd-examples-title">{t("See also", "Se også")}</h2>
      <div><Example id={service.examples[1]} /></div>
    </section>
    <MoreServices current={service.slug} />
  </SiteFrame>;
}
