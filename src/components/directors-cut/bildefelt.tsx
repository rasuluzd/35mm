"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { services } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { Attention, FilmField } from "./film-field";
import { DirectorsShell, FilmTrigger, FullscreenTrigger, Mark, PlayIcon } from "./shared";
import { SiteArrow, SiteFooter, SiteLink } from "./site-content";
import { SomesuchHomeBody } from "./somesuch-home";
import { SplitNavigation } from "./navigation";

export type OpeningTreatment = "depth" | "aperture";
export type ProductionTreatment = "carbon" | "silver" | "warm";
const subscribeHydration = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;
const selection: MediaAsset = {
  src: "/media/bildefelt/selection.mp4", mobileSrc: "/media/bildefelt/selection-mobile.mp4",
  poster: "/media/bildefelt/selection.webp", mobilePoster: "/media/bildefelt/selection-mobile.webp",
  aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%",
  alt: "35MM", status: "final",
};

export function Opening({ treatment }: { treatment: OpeningTreatment }) {
  const { t } = useLanguage(); const { reduced, paused, playing } = useMotion();
  const hydrated = useSyncExternalStore(subscribeHydration, clientHydrated, serverHydrated);
  const root = useRef<HTMLElement>(null); const timeline = useRef<gsap.core.Timeline | null>(null);
  const slot = useId(); const active = useContext(Attention) === slot;
  const quiet = reduced || paused;
  const [previewPaused, setPreviewPaused] = useState(false);
  useEffect(() => {
    if (!root.current || quiet) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add({ phone: "(max-width: 700px)", desktop: "(min-width: 701px)" }, ({ conditions }) => {
        const phone = conditions?.phone;
        const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom bottom", scrub: .2,
          invalidateOnRefresh: true,
        } });
        timeline.current = tl;
        if (treatment === "depth") {
          tl.fromTo(".bf-projection", { rotateY: phone ? -14 : -24, rotateX: phone ? 3 : 6, scale: phone ? .87 : .85, xPercent: phone ? 2 : 5 }, { rotateY: 0, rotateX: 0, scale: 1, xPercent: 0, duration: .72 }, .08);
          tl.to(".bf-depth-still-a", { xPercent: 22, yPercent: 8, rotateY: 0, opacity: 0, duration: .55 }, .12);
          tl.to(".bf-depth-still-b", { xPercent: -22, yPercent: -6, rotateY: 0, opacity: 0, duration: .55 }, .12);
        } else {
          tl.fromTo(".bf-projection", { clipPath: "inset(0% 25% 0% 25%)", scale: .94 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: .72 }, .08);
        }
        tl.fromTo(".bf-projection-media", { filter: "saturate(.05)" }, { filter: "saturate(1)", duration: .5 }, .15);
        tl.to({}, { duration: .2 }); // The registered image has a short, deliberate resting interval.
      });
    }, root);
    return () => { context.revert(); timeline.current = null; };
  }, [quiet, treatment]);
  useEffect(() => {
    const trigger = timeline.current?.scrollTrigger;
    if (playing) trigger?.enable(false, false);
    else { trigger?.disable(false, false); trigger?.getTween()?.pause(); }
  }, [playing, quiet]);
  return <section ref={root} className={`bf-opening bf-opening-${treatment}`} data-quiet={hydrated && quiet} aria-label={t("35MM creative production", "35MM kreativ produksjon")}>
    <div className="bf-opening-stage">
      <div className="bf-opening-heading"><h1>{t("Film.", "Film.")}<br />{t("Campaign.", "Kampanje.")}<br />{t("Content.", "Innhold.")}</h1></div>
      <div className="bf-optical-field" data-preview-slot={slot}>
        <div className="bf-depth-still bf-depth-still-a" aria-hidden="true"><img src="/media/films/ilden-detail.webp" alt="" width="1280" height="720" /></div>
        <div className="bf-depth-still bf-depth-still-b" aria-hidden="true"><img src="/media/films/passages-detail.webp" alt="" width="1280" height="720" /></div>
        <div className="bf-projection"><div className="bf-projection-media"><MotionMedia media={selection} active={active && !previewPaused} priority /></div><span className="bf-image-register" aria-hidden="true" /><div className="bf-projection-controls">{!quiet && <button type="button" aria-label={previewPaused ? t("Play preview", "Spill forhåndsvisning") : t("Pause preview", "Pause forhåndsvisning")} onClick={() => setPreviewPaused(value => !value)}>{previewPaused ? <PlayIcon /> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2" /></svg>}</button>}<FullscreenTrigger id="selection" /></div></div>
        <span className="bf-projection-caption">{t("A selection of our work", "Et utvalg av arbeidene våre")}</span>
      </div>
      <div className="bf-opening-brand" aria-hidden="true"><Mark /></div>
      <p className="bf-opening-copy">{t("We develop ideas and produce films and content for brands, agencies and artists.", "Vi utvikler ideer og produserer film og innhold for merkevarer, byråer og artister.")}</p>
      <div className="bf-opening-actions bf-without-play"><a href="#work" className="bf-onward">{t("Selected work", "Utvalgt arbeid")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7" stroke="currentColor" strokeWidth="1.3" /></svg></a></div>
    </div>
  </section>;
}

function CreativeProduction({ treatment }: { treatment: ProductionTreatment }) {
  const { locale, t } = useLanguage();
  return <section id="approach" className={`bf-production bf-production-${treatment}`}>
    <div className="bf-production-picture"><img src="/media/bildefelt/new-cut/hoang-escalator.webp" alt={t("A lone figure between the diagonal lines of escalators, from Hoang.", "En person mellom rulletrappenes diagonale linjer, fra Hoang.")} width="1440" height="994" loading="lazy" /><span>Hoang / 35MM</span></div>
    <div className="bf-production-heading"><h2>{t("Creative", "Kreativ")}<br />{t("production.", "produksjon.")}</h2><p>{t("One production, or a collaboration over time. We bring the idea, the shoot and the edit together around what you need to put into the world.", "Én produksjon, eller et samarbeid over tid. Vi samler idé, opptak og etterarbeid rundt det dere skal ut med.")}</p></div>
    <div className="bf-service-index">{services.map(service => <Link href={`/services/${service.slug}`} key={service.slug}><span><h3>{service.title[locale]}</h3><p>{service.summary[locale]}</p></span><SiteArrow /></Link>)}</div>
  </section>;
}

function WorkEntry({ id, className = "" }: { id: string; className?: string }) {
  const film = originalFilm(id); const { t } = useLanguage();
  const slot = useId(); const active = useContext(Attention) === slot;
  const media = id === "the-team" ? { ...film.media, poster: "/media/bildefelt/new-cut/the-team-portrait.webp", mobilePoster: "/media/bildefelt/new-cut/the-team-portrait.webp", alt: t("Two models in turquoise and blue clothing, with product images on an orange background.", "To modeller i turkise og blå klær sammen med produktbilder på en oransje bakgrunn.") } : film.media;
  return <article data-film-id={id} className={`bf-work-entry ${className}`} style={{ "--bf-ratio": film.ratio } as CSSProperties}>
    <Link className="bf-work-picture" href={`/work/${id}`} aria-label={t(`View project: ${film.title}`, `Se prosjekt: ${film.title}`)}><div data-preview-slot={slot}><MotionMedia media={media} active={active} /></div><span className="bf-case-label">{t("View project", "Se prosjekt")}<SiteArrow /></span></Link>
    <div className="bf-work-caption"><h3><Link href={`/work/${id}`}>{film.title}</Link></h3><span>{t(film.category, film.categoryNb)}</span><FilmTrigger id={id} label={t(`Watch ${film.title}`, `Se video: ${film.title}`)}><PlayIcon />{t("Watch video", "Se video")}</FilmTrigger></div>
  </article>;
}

function SelectedWork() {
  const { t } = useLanguage();
  return <section id="work" className="bf-work">
    <div className="bf-work-heading"><h2>{t("Selected", "Utvalgt")}<br />{t("work.", "arbeid.")}</h2><p>{t("Different subjects, formats and visual worlds. Every production starts with what it needs to say.", "Ulike motiver, formater og visuelle verdener. Hver produksjon tar utgangspunkt i det den skal fortelle.")}</p></div>
    <div className="bf-work-pair"><WorkEntry id="the-team" className="bf-work-campaign" /><div className="bf-work-portrait"><WorkEntry id="texyy" /><p>{t("From a campaign’s visual world to a product in eighteen seconds.", "Fra kampanjens visuelle verden til et produkt på atten sekunder.")}</p></div></div>
    <div className="bf-work-last"><div><p>{t("The product in use.", "Produktet i bruk.")}</p><h3>Overhand</h3><p>{t("Apparel, boxing and detail. Movement is part of the expression.", "Bekledning, boksing og detaljer. Bevegelsen er en del av uttrykket.")}</p></div><WorkEntry id="megamo" /></div>
    <div className="bf-work-more"><p>{t("There is more to see.", "Det er mer å se.")}</p><SiteLink href="/work">{t("See all work", "Se alle arbeidene")}</SiteLink></div>
  </section>;
}

export function WorkingMethod() {
  const { t } = useLanguage(); const [entry, setEntry] = useState(0); const id = useId();
  const options = [
    { label: t("An idea or a need", "En idé eller et behov"), heading: t("We find the direction together.", "Vi finner retningen sammen."), text: t("A product, a track or something you want to say. We help define the idea, the audience and what is worth making.", "Et produkt, en låt eller noe dere vil fortelle. Vi hjelper med å avklare ideen, publikumet og hva det er verdt å lage."), start: t("Your starting point", "Utgangspunktet deres"), middle: t("Creative direction + production", "Kreativ retning + produksjon"), end: t("An expression of your own", "Et eget uttrykk") },
    { label: t("A clear brief", "En klar brief"), heading: t("We bring the idea into production.", "Vi tar ideen inn i produksjon."), text: t("We can work directly with you or alongside your agency. We plan direction, people, locations and formats, then follow the expression through the shoot and edit.", "Vi jobber direkte med dere eller sammen med byrået deres. Vi planlegger regi, mennesker, steder og formater, og følger uttrykket gjennom opptak og klipp."), start: t("The idea you have", "Ideen dere har"), middle: t("Direction + shoot + edit", "Regi + opptak + klipp"), end: t("Ready for release", "Klart for publisering") },
    { label: t("Existing footage", "Materiale som finnes"), heading: t("We see what the material can become.", "Vi ser hva materialet kan bli."), text: t("We review what you have and agree on what can be edited, what needs new footage, and which versions serve the channels you use.", "Vi ser gjennom det dere har og avklarer hva som kan klippes videre, hva som trenger nye opptak, og hvilke versjoner som passer kanalene deres."), start: t("Existing material", "Materialet dere har"), middle: t("Selection + edit + finishing", "Utvalg + klipp + ferdigstilling"), end: t("New edits and formats", "Nye klipp og formater") },
  ]; const current = options[entry];
  return <section className="bf-method" aria-labelledby={`${id}-heading`}>
    <div className="bf-method-intro"><h2 id={`${id}-heading`}>{t("What are you", "Hva har dere")}<br />{t("starting with?", "å starte med?")}</h2><p>{t("You don’t need to arrive with every answer. We join where the project is.", "Dere trenger ikke komme med alle svarene. Vi kommer inn der prosjektet er.")}</p></div>
    <div className="bf-entry-options" role="tablist" aria-label={t("Your starting point", "Deres utgangspunkt")}>{options.map((option, index) => <button key={option.label} id={`${id}-tab-${index}`} role="tab" aria-selected={entry === index} aria-controls={`${id}-panel`} tabIndex={entry === index ? 0 : -1} onClick={() => setEntry(index)} onKeyDown={event => { if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return; event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (entry + (event.key === "ArrowRight" ? 1 : 2)) % 3; setEntry(next); document.getElementById(`${id}-tab-${next}`)?.focus(); }}>{option.label}<span aria-hidden="true">{entry === index ? "−" : "+"}</span></button>)}</div>
    <div className="bf-method-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${entry}`} data-entry={entry}>
      <div className="bf-method-copy"><h3>{current.heading}</h3><p>{current.text}</p><p className="bf-method-agreement">{t("Before we start, we agree on scope, formats and the production plan. You see the work along the way, before the final content is delivered.", "Før vi starter, avklarer vi omfang, formater og produksjonsplan. Dere ser arbeidet underveis, før det ferdige innholdet leveres.")}</p><SiteLink href="/studio">{t("Working with 35MM", "Slik jobber vi i 35MM")}</SiteLink></div>
      <div className="bf-method-composition"><div className="bf-method-source">{current.start}</div><div className="bf-method-development"><span>{current.middle}</span><svg viewBox="0 0 160 24" fill="none" aria-hidden="true"><path d="M0 12h157m-9-9 9 9-9 9" stroke="currentColor" /></svg></div><figure className="bf-method-result"><img src="/media/bildefelt/new-cut/pauserommet-overhead.webp" alt={t("Overhead composition with people on a path, from Pauserommet.", "Komposisjon ovenfra med mennesker på en sti, fra Pauserommet.")} width="1440" height="608" loading="lazy" /><figcaption><strong>{current.end}</strong><span>{t("Films, campaign content, reels — as agreed.", "Film, kampanjeinnhold, reels — etter avtale.")}</span></figcaption></figure><p className="bf-method-source-note">{t("Still from Pauserommet. An example of finished work.", "Still fra Pauserommet. Et eksempel på ferdig arbeid.")}</p></div>
    </div>
  </section>;
}

export function BildefeltExperience({ opening = "depth", production = "carbon", review = false, navigation, workSection }: { opening?: OpeningTreatment; production?: ProductionTreatment; review?: boolean; navigation?: ReactNode; workSection?: ReactNode }) {
  const { reduced } = useMotion();
  useEffect(() => {
    // A direct section link must account for the preference-aware hero height.
    const frame = requestAnimationFrame(() => {
      if (location.hash === "#approach" || location.hash === "#work") {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant", block: "start" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [reduced]);
  return <DirectorsShell concept={`second fc-cut fc-dybde bf-site${review ? "" : " ss-system dy-system"}`} navigation={navigation ?? (!review ? <SplitNavigation /> : undefined)}><FilmField className="bf-home"><Opening treatment={opening} />{review ? <><CreativeProduction treatment={production} /><SelectedWork /><WorkingMethod /><div className="ds-site bf-site"><SiteFooter /></div></> : <SomesuchHomeBody workSection={workSection} />}</FilmField>{review && <aside className="bf-review-bar" aria-label="Designsammenligning"><Link href="/utforsk/bildefelt">Sammenlign</Link><span>{opening === "depth" ? "Dybde → bildefelt" : "Åpnende utsnitt"} / {production === "carbon" ? "Kull" : production === "silver" ? "Sølv" : "Varmt lys"}</span><Link href="/">Anbefalt helhet</Link></aside>}</DirectorsShell>;
}
