"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { startingPoints, type StartingPoint } from "@/lib/starting-points";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { MotionPreference, useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention, FilmField } from "./film-field";
import { DirectorsShell, FilmTrigger, FullscreenTrigger, Mark, PlayIcon } from "./shared";
import { NavigationStudy } from "./navigation-lab";

const selection: MediaAsset = {
  src: "/media/bildefelt/selection.mp4",
  mobileSrc: "/media/bildefelt/selection-mobile.mp4",
  poster: "/media/bildefelt/selection.webp",
  mobilePoster: "/media/bildefelt/selection-mobile.webp",
  aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%",
  alt: "Utvalg fra 35MM: Solstreif, Grillz, Ilden og Japan", status: "final",
};
const cuts = [
  { title: "Solstreif", start: 0, end: 2.5 },
  { title: "Grillz", start: 2.5, end: 6 },
  { title: "Ilden", start: 6, end: 9.5 },
  { title: "Japan", start: 9.5, end: 15.25 },
];
const selectedWork = [
  { id: "pauserommet", media: { ...originalFilm("pauserommet").media, poster: "/media/bildefelt/new-cut/pauserommet-overhead.webp", mobilePoster: "/media/bildefelt/new-cut/pauserommet-overhead.webp" } },
  { id: "megamo", media: originalFilm("megamo").media },
  { id: "texyy", media: originalFilm("texyy").media },
];

function Arrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style={down ? { transform: "rotate(45deg)" } : undefined}><path d="M5 16h21m-9-9 9 9-9 9" stroke="currentColor" strokeWidth="1.4" /></svg>;
}

function Opening() {
  const { t } = useLanguage();
  const { reduced, paused, toggle } = useMotion();
  const slot = useId(); const active = useContext(Attention) === slot;
  const projection = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(0);

  useEffect(() => {
    const video = projection.current?.querySelector("video");
    if (!video) return;
    const sync = () => {
      const current = Math.max(0, cuts.findIndex(cut => video.currentTime >= cut.start && video.currentTime < cut.end));
      setShot(previous => previous === current ? previous : current);
      const cut = cuts[current];
      progress.current?.style.setProperty("--cut-progress", String(Math.min(1, Math.max(0, (video.currentTime - cut.start) / (cut.end - cut.start)))));
    };
    video.addEventListener("timeupdate", sync); video.addEventListener("emptied", sync);
    return () => { video.removeEventListener("timeupdate", sync); video.removeEventListener("emptied", sync); };
  }, []);

  return <section className="ed-opening" aria-labelledby="ed-title">
    <div ref={projection} className="ed-projection bf-projection" data-preview-slot={slot}>
      <MotionMedia media={selection} active={active} priority />
      <div className="ed-projection-shade" aria-hidden="true" />
      <div className="ed-playback">
        <div ref={progress} className="ed-cut-index" aria-hidden="true">
          <span className="ed-current-cut"><small>{String(shot + 1).padStart(2, "0")} / 04</small>{cuts[shot].title}</span>
          <div className="ed-cut-bars">{cuts.map((cut, index) => <i key={cut.title} className={index === shot ? "is-current" : index < shot ? "is-complete" : ""}><b /></i>)}</div>
        </div>
        <span className="ed-selection-label">{t("A selection of our work", "Et utvalg av arbeidene våre")}</span>
        <div className="ed-playback-buttons">
          {!reduced && <button type="button" onClick={toggle} aria-label={paused ? t("Play motion", "Spill av bevegelse") : t("Pause all motion", "Sett all bevegelse på pause")} aria-pressed={paused}>{paused ? <PlayIcon /> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="1.5" /></svg>}</button>}
          <FullscreenTrigger id="selection" />
        </div>
      </div>
    </div>
    <div className="ed-opening-copy">
      <h1 id="ed-title"><span>{t("Film with", "Film med")}</span><span>{t("character.", "eget uttrykk.")}</span></h1>
      <div className="ed-opening-intro"><p>{t("We are 35MM. A creative production studio for brands, agencies and artists.", "Vi er 35MM. Et kreativt produksjonsstudio for merkevarer, byråer og artister.")}</p><a href="#ed-work">{t("Explore our work", "Utforsk arbeidene")}<Arrow down /></a></div>
    </div>
  </section>;
}

function WorkCard({ item, index }: { item: typeof selectedWork[number]; index: number }) {
  const { t } = useLanguage(); const film = originalFilm(item.id);
  const slot = useId(); const active = useContext(Attention) === slot;
  return <article className={`ed-project ed-project-${index}`} style={{ "--ed-ratio": film.ratio } as CSSProperties}>
    <FilmTrigger id={film.id} className="ed-project-picture" label={t(`Play film: ${film.title}`, `Spill film: ${film.title}`)}>
      <div className="ed-project-footage" data-preview-slot={slot}><MotionMedia media={item.media} active={active} sizes={index === 0 ? "100vw" : "(max-width: 700px) 100vw, 70vw"} /></div>
      <span className="ed-play"><PlayIcon /><span>{t("Play film", "Spill film")}</span></span>
      <span className="ed-duration">{film.duration}</span>
    </FilmTrigger>
    <div className="ed-project-caption"><div><Link href={`/work/${film.id}`}><h3>{film.title}</h3></Link><p>{t(film.category, film.categoryNb)}</p></div><Link className="ed-case-link" href={`/work/${film.id}`} aria-label={t(`About ${film.title}`, `Om ${film.title}`)}><span>{t("View project", "Om prosjektet")}</span><Arrow /></Link></div>
  </article>;
}

function Work() {
  const { t } = useLanguage();
  return <section id="ed-work" className="ed-work" aria-labelledby="ed-work-title">
    <header className="ed-section-heading"><h2 id="ed-work-title">{t("Selected work.", "Utvalgt arbeid.")}</h2><Link className="ed-text-link" href="/work">{t("All productions", "Alle produksjonene")}<Arrow /></Link></header>
    <div className="ed-projects">{selectedWork.map((item, index) => <WorkCard key={item.id} item={item} index={index} />)}</div>
    <Link className="ed-work-more" href="/work"><span>{t("There is more to see.", "Det er mer å se.")}</span><span>{t("Explore all our work", "Se alle arbeidene")}<Arrow /></span></Link>
  </section>;
}

function Offer() {
  const { t } = useLanguage();
  const services = [
    { slug: "film", title: "Film", text: t("Commercials, music videos and stories. From direction and the shoot to the final edit.", "Reklamefilm, musikkvideo og fortellinger. Fra regi og opptak til den ferdige klippen.") },
    { slug: "kampanje", title: t("Campaign", "Kampanje"), text: t("One idea, several formats. Main films, product content and shorter versions, planned together.", "Én idé, flere formater. Hovedfilm, produktinnhold og kortere versjoner, planlagt sammen.") },
    { slug: "sosialt", title: t("Content", "Innhold"), text: t("Reels and short films for your channels. For one release or an ongoing collaboration.", "Reels og korte filmer for kanalene deres. Til ett slipp eller et løpende samarbeid.") },
  ];
  return <section className="ed-offer" aria-labelledby="ed-offer-title"><div className="ed-offer-intro"><h2 id="ed-offer-title">{t("From idea to", "Fra idé til")}<br />{t("finished work.", "ferdig innhold.")}</h2><p>{t("We bring creative development, production and post together. Start with a question, a first idea or a finished brief.", "Vi samler idéutvikling, produksjon og etterarbeid. Start med et spørsmål, en første tanke eller en ferdig brief.")}</p></div><div className="ed-services">{services.map(service => <Link key={service.slug} href={`/services/${service.slug}`} className="ed-service"><h3>{service.title}</h3><p>{service.text}</p><span className="ed-service-open" aria-hidden="true">+</span></Link>)}</div></section>;
}

const startingContent = {
  idea: {
    nb: "Vi finner retningen sammen. Fortell hvem dere vil nå og hva dere vil formidle, så utvikler vi idé og uttrykk rundt det.",
    en: "We find the direction together. Tell us who you want to reach and what you want to say. We develop the idea and visual approach around it.",
    actionNb: "La oss utvikle ideen", actionEn: "Let's develop the idea",
  },
  brief: {
    nb: "Vi tar utgangspunkt i konseptet deres og planlegger opptak, team og etterarbeid. Del gjerne brief, referanser og ønsket tidspunkt.",
    en: "We build on your concept and plan the shoot, crew and post-production. Share your brief, references and preferred timing.",
    actionNb: "Fortell om produksjonen", actionEn: "Tell us about the production",
  },
  footage: {
    nb: "Vi ser på materialet og hva dere vil bruke det til. Derfra kan vi jobbe med klipp, farge, lyd og versjoner til nye flater.",
    en: "We review the footage and how you want to use it. From there, we can work on editing, colour, sound and versions for new channels.",
    actionNb: "Fortell om materialet", actionEn: "Tell us about the footage",
  },
};

function StartingPoint() {
  const { t, locale } = useLanguage(); const { reduced, paused } = useMotion();
  const [choice, setChoice] = useState<StartingPoint>("idea"); const id = useId();
  const panel = useRef<HTMLDivElement>(null); const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced || paused || !panel.current) return;
    const animation = panel.current.animate([{ opacity: .3, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, easing: "ease-out" });
    return () => animation.cancel();
  }, [choice, reduced, paused]);
  return <section className="ed-start" aria-labelledby={`${id}-title`}><div className="ed-start-question"><h2 id={`${id}-title`}>{t("What are you starting with?", "Hva har dere å starte med?")}</h2><fieldset><legend className="sr-only">{t("Your starting point", "Deres utgangspunkt")}</legend>{(Object.keys(startingPoints) as StartingPoint[]).map(value => <label key={value}><input type="radio" name={id} value={value} checked={choice === value} onChange={() => setChoice(value)} aria-controls={`${id}-answer`} /><span>{startingPoints[value][locale]}</span></label>)}</fieldset></div><div className="ed-start-answer" id={`${id}-answer`}><div ref={panel} aria-live="polite" aria-atomic="true"><p>{startingContent[choice][locale]}</p></div><Link href={`/contact?start=${choice}`}>{t(startingContent[choice].actionEn, startingContent[choice].actionNb)}<Arrow /></Link><small>{t("Your choice follows you to the enquiry.", "Valget følger med til forespørselen.")}</small></div></section>;
}

function Footer() {
  const { t } = useLanguage();
  return <footer className="ed-footer"><div className="ed-footer-main"><h2><Link href="/contact">{t("Let's make", "Skal vi lage")}<br />{t("something.", "noe sammen?")}</Link></h2><div><p>{t("A film, a campaign or something that is still just an idea. We would love to hear about it.", "En film, en kampanje eller noe som foreløpig bare er en idé. Vi vil gjerne høre om det.")}</p>{contactEmail && <a className="ed-mail" href={`mailto:${contactEmail}`}>{contactEmail}<Arrow /></a>}</div></div><div className="ed-footer-base"><Link href="/" aria-label={t("35MM home", "35MM forside")}><Mark /></Link><span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span><Link href="/studio">{t("About 35MM", "Om 35MM")}</Link><MotionPreference /><LanguageSwitch /></div><div className="ed-preview-note"><span>{t("Homepage preview", "Forhåndsvisning av ny forside")}</span><Link href="/">{t("Previous homepage", "Tidligere forside")}</Link></div></footer>;
}

function Composition() {
  const root = useRef<HTMLDivElement>(null); const { reduced, paused } = useMotion(); const quiet = reduced || paused;
  useEffect(() => {
    if (quiet || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      // One opening cut. Scrolling remains native: no pinning or scroll interception.
      gsap.from(".ed-projection", { clipPath: "inset(0 0 15% 0)", duration: .9, ease: "power3.out" });
      const media = gsap.matchMedia();
      media.add("(min-width: 701px)", () => {
        gsap.to(".ed-opening-copy", { y: -35, ease: "none", scrollTrigger: { trigger: ".ed-opening", start: "top top", end: "bottom top", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>(".ed-project-picture").forEach(element => {
        gsap.fromTo(element, { clipPath: "inset(5% 0 5% 0)" }, { clipPath: "inset(0% 0 0% 0)", ease: "none", scrollTrigger: { trigger: element, start: "top 95%", end: "top 45%", scrub: .25 } });
      });
    }, root);
    return () => context.revert();
  }, [quiet]);
  return <div ref={root} className="ed-composition" data-quiet={quiet}><FilmField><Opening /><Work /><Offer /><StartingPoint /><Footer /></FilmField></div>;
}

export function HomepageLab() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80);
    update(); window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return <div className="ed-shell" data-scrolled={scrolled}><DirectorsShell concept="edited-home bf-site" navigation={<NavigationStudy variant="splitt" setVariant={() => {}} />}><Composition /></DirectorsShell></div>;
}
