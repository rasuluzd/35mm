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
import { Arrow, Deliveries, Formats, Letterbox, MoreServices, ServiceAsk, Vertical, soft, useSlot } from "./services-parts";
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
function Example({ id, note }: { id: string; note: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  const { slot, active } = useSlot();
  return <figure className="sd-example" data-film-id={id} style={{ "--sd-ratio": film.ratio, "--sd-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <FilmTrigger id={id} className="sd-example-screen" label={t(`Play ${title}`, `Spill av ${title}`)}>
      <span className="sd-example-picture" data-preview-slot={slot}><MotionMedia media={film.media} active={active} className="sd-example-media" sizes="(max-width: 999px) 92vw, 60vw" /></span>
      <PlayDisc className="sd-example-play" />
    </FilmTrigger>
    <figcaption><Link href={`/work/${id}`}>{title}<Arrow /></Link><span className="sd-example-meta">{t(film.category, film.categoryNb)} · {film.duration}</span><p>{note}</p></figcaption>
  </figure>;
}

export function ServicePage({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  const processTitle = service.slug === "sosialt" ? t("Planned for the channel.", "Planlagt for kanalen.") : service.slug === "kampanje" ? t("One direction. Every version.", "Én retning. Alle versjonene.") : t("The idea stays with the film.", "Ideen følger filmen.");
  const stepNames = service.slug === "film" ? [t("Before the shoot", "Før opptak"), t("On set", "Opptak"), t("In the edit", "I klippen")]
    : service.slug === "kampanje" ? [t("The message", "Budskapet"), t("Shoot and versions", "Opptak og versjoner"), t("Delivery", "Levering")]
      : [t("Channel and rhythm", "Kanal og rytme"), t("Framed for the format", "Riktig format"), t("Edits and next shoot", "Klipp og neste opptak")];
  // Each service follows one of its own productions through the tools it happens in, with that film's own footage.
  const stepVisuals: Record<string, ReactNode[]> = {
    film: [
      <ShotPlanIllustration key="plan" caption={t("Every shot is drawn before the shoot: angle, movement, length. Drawn from a scene in Pauserommet.", "Hvert bilde tegnes før opptak: vinkel, bevegelse og lengde. Tegnet etter en scene i Pauserommet.")} />,
      <OnSetIllustration key="shot" caption={t("On set we see the picture as it will be: framing, light and sound, take by take.", "På settet ser vi bildet slik det blir: utsnitt, lys og lyd, opptak for opptak.")} />,
      <EditIllustration key="edit" caption={t("The scene as it is cut in the film, playing with its sound. You comment on the drafts before the film is locked.", "Scenen slik den er klippet i filmen, med lyd. Dere kommenterer utkastene før filmen låses.")} />,
    ],
    kampanje: [
      <BriefIllustration key="message" caption={t("One message, one key visual. In Overhand the message is already printed on the garment.", "Ett budskap, ett hovedbilde. I Overhand står budskapet allerede på plagget.")} />,
      <FormatsIllustration key="versions" caption={t("One take, three placements: the frame lines are set on set, so every version comes from the same picture.", "Ett opptak, tre flater: rammelinjene settes på settet, så alle versjonene kommer fra samme bilde.")} />,
      <DeliveryIllustration key="delivery" caption={t("The files you need, in the formats you publish in, behind one link.", "Filene dere trenger, i formatene dere publiserer i, samlet bak én lenke.")} />,
    ],
    sosialt: [
      <CalendarIllustration key="rhythm" caption={t("One shoot day can fill a week: three posts from the same kitchen.", "Én opptaksdag kan fylle en uke: tre publiseringer fra samme kjøkken.")} />,
      <SafeZoneIllustration key="safe" caption={t("The burger stays clear of what the app covers: top bar, buttons, caption and menu.", "Burgeren holdes unna det appen dekker: toppfelt, knapper, tekst og meny.")} />,
      <VerticalEditIllustration key="edit" caption={t("Svarte hansker as it is cut: nine clips in 18 seconds. The next shoot is planned while this one goes out.", "Svarte hansker slik den er klippet: ni klipp på 18 sekunder. Neste opptak planlegges mens dette publiseres.")} />,
    ],
  };
  const lead = service.examples[0]; const leadFilm = originalFilm(lead);
  // The lead film is the first picture on the page, so it is requested first.
  const hero = service.slug === "film" ? <Letterbox id={lead} title={null} priority />
    : service.slug === "kampanje" ? <Formats id={lead} priority />
      : <div className="sd-social-hero"><Vertical id={lead} priority /></div>;
  const heroCaption = <div className="sd-hero-caption">
    <div className="sd-hero-title"><Link href={`/work/${lead}`}>{displayFilmTitle(lead)}<Arrow /></Link><span className="sd-hero-meta">{t(leadFilm.category, leadFilm.categoryNb)} · {leadFilm.duration}{service.slug === "kampanje" ? t(" · reframed for three placements", " · beskåret for tre flater") : ""}</span></div>
    <p>{service.evidence[0][locale]}</p>
    <PlayPill id={lead} className="sd-hero-play" />
  </div>;
  return <SiteFrame className={`sv-page sd-page sd-${service.slug}`} type={service.type}>
    <header className="sd-head">
      <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
      <h1>{soft(service.title[locale])}</h1>
      <div className="sd-intro"><p className="sd-lead">{service.lead[locale]}</p><p>{service.intro[locale]}</p></div>
    </header>
    <section className="sd-hero" data-film-id={lead} aria-label={t("Work example", "Arbeidseksempel")}>{hero}{heroCaption}</section>
    <section className="sd-scope">
      <div><h2>{soft(service.occasion[locale])}</h2><p>{service.occasionBody[locale]}</p></div>
      <Deliveries service={service} />
    </section>
    <section className="sd-process" aria-labelledby="sd-process-title">
      <h2 id="sd-process-title">{processTitle}</h2>
      <ol className="sd-steps">{service.process.map((step, index) => <li key={step.en} className="sd-step">
        <div className="sd-step-copy"><span className="sd-step-n">{String(index + 1).padStart(2, "0")}</span><h3>{stepNames[index]}</h3><p>{step[locale]}</p></div>
        <div className="sd-step-visual">{stepVisuals[service.slug]?.[index]}</div>
      </li>)}</ol>
    </section>
    <section className="sd-examples" aria-labelledby="sd-examples-title">
      <h2 id="sd-examples-title">{t("Another example", "Et annet eksempel")}</h2>
      <div><Example id={service.examples[1]} note={service.evidence[1][locale]} /></div>
    </section>
    <ServiceAsk title={service.contact[locale]} type={service.type} />
    <MoreServices current={service.slug} />
  </SiteFrame>;
}
