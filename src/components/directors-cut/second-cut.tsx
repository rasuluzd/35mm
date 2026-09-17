"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilm } from "@/lib/original-films";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { FilmTrigger, Mark, PlayIcon, Reel } from "./shared";
import { WorkIndex } from "./frame-formats";


type Cut = "utsnitt" | "anslag" | "dybde";

function ArrowUp() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }

function useScore(root: RefObject<HTMLDivElement | null>, cut: Cut) {
  const { reduced, playing } = useMotion();
  const permitted = useRef(playing);
  const timelines = useRef<gsap.core.Timeline[]>([]);
  useEffect(() => { permitted.current = playing; }, [playing]);
  useEffect(() => {
    if (!root.current || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ wide: "(min-width: 761px)", narrow: "(max-width: 760px)" }, context => {
      const wide = Boolean(context.conditions?.wide);
      const list: gsap.core.Timeline[] = [];
      const score = (selector: string) => {
        const element = root.current!.querySelector<HTMLElement>(selector)!;
        const timeline = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: element, start: "top top", end: "bottom bottom", scrub: .65, invalidateOnRefresh: true } });
        list.push(timeline);
        return timeline;
      };
      if (cut === "utsnitt") {
        score(".sc-aperture-opening")
          .to(".sc-aperture-mask", { "--aperture-size": wide ? "490%" : "680%", "--aperture-y": "51%", duration: 1.4 }, 0)
          .to(".sc-aperture-still", { clipPath: "inset(0% 0% 0% 0%)", duration: .95 }, .3)
          .to(".sc-aperture-ghost", { scale: 1.35, yPercent: -12, opacity: 0, duration: .7 }, 0)
          .to(".sc-aperture-intro", { yPercent: -75, opacity: 0, duration: .32 }, 0)
          .fromTo(".sc-aperture-line", { xPercent: -5, clipPath: "inset(0 100% 0 0)" }, { xPercent: 0, clipPath: "inset(0 0% 0 0)", duration: .65 }, .5)
          .to(".sc-aperture-line", { yPercent: -18, duration: .35 }, 1.05)
          .fromTo(".sc-aperture-end", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .35 }, .98);
        score(".sc-impact")
          .fromTo(".sc-impact-film", { clipPath: "inset(22% 24% 22% 24%)" }, { clipPath: "inset(0 0 0 0)", duration: 1.1 }, 0)
          .to(".sc-impact-word", { xPercent: -23, duration: 1.4 }, 0)
          .fromTo(".sc-impact-caption", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)", duration: .3 }, .9);
      }
      if (cut === "anslag") {
        score(".sc-score-opening")
          .to(".sc-score-top", { xPercent: -75, duration: 1.3 }, 0)
          .to(".sc-score-bottom", { xPercent: 68, duration: 1.3 }, 0)
          .to(".sc-score-middle", { letterSpacing: ".075em", scale: wide ? 1.8 : 1.32, opacity: 0, duration: .8 }, .1)
          .to(".sc-score-image", { clipPath: "inset(0 0 0 0)", scale: 1, duration: 1.15 }, .06)
          .to(".sc-score-start", { opacity: 0, duration: .2 }, 0)
          .fromTo(".sc-score-finish", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .4 }, .8);
        if (wide) {
          const rail = root.current!.querySelector<HTMLElement>(".sc-film-rail")!;
          const stage = root.current!.querySelector<HTMLElement>(".sc-film-rail-stage")!;
          score(".sc-film-run").to(rail, { x: () => -Math.max(0, rail.scrollWidth - stage.clientWidth + 60), duration: 1.2 }, 0)
            .to(".sc-rail-title", { xPercent: -20, duration: 1.2 }, 0);
        }
      }
      if (cut === "dybde") {
        score(".sc-depth-opening")
          .to(".sc-depth-mark", { scale: wide ? 2.6 : 1.8, yPercent: -75, opacity: 0, duration: .85 }, 0)
          .to(".sc-depth-copy", { yPercent: 90, opacity: 0, duration: .5 }, .05)
          .fromTo(".sc-depth-line", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)", duration: .6 }, .5);
      }
      timelines.current = list;
      if (!permitted.current) list.forEach(t => t.scrollTrigger?.disable(false, false));
      return () => { timelines.current = []; };
    }, root);
    return () => { media.revert(); timelines.current = []; };
  }, [cut, reduced, root]);
  useEffect(() => {
    timelines.current.forEach(timeline => { if (playing) timeline.scrollTrigger?.enable(false, false); else timeline.scrollTrigger?.disable(false, false); });
  }, [playing, reduced]);
}

function FilmWindow({ id, className = "", caption = true }: { id: string; className?: string; caption?: boolean }) {
  const film = originalFilm(id); const { t } = useLanguage();
  return <figure className={`sc-film ${className}`} style={{ "--film-ratio": film.ratio } as CSSProperties}>
    <FilmTrigger id={id} className="sc-film-window"><MotionMedia media={film.media} /><span className="sc-watch"><PlayIcon /><span>{t("Watch film", "Se filmen")}</span></span></FilmTrigger>
    {caption && <figcaption><Link href={`/work/${id}`}>{film.title}</Link><span>{t(film.category, film.categoryNb)}</span><span>{film.duration}</span></figcaption>}
  </figure>;
}

function Commission({ variant }: { variant: Cut }) {
  const { t } = useLanguage(); const { reduced, playing } = useMotion();
  const [selected, setSelected] = useState(0); const scene = useRef<HTMLDivElement>(null);
  const options = [
    { label: t("A film.", "En film."), title: t("Give the idea a world.", "Gi ideen en verden."), copy: t("A product, a track, something worth saying. We develop the idea, plan the production and follow it through the final cut.", "Et produkt, en låt, noe det er verdt å si. Vi utvikler ideen, planlegger produksjonen og følger den helt frem til siste klipp."), film: "ilden", type: "Film production" },
    { label: t("A launch.", "En lansering."), title: t("Make an entrance.", "Gjør en entré."), copy: t("A clear expression, made for more than one screen. We plan the main film, versions and shorter content as one production.", "Et tydelig uttrykk, laget for flere enn én skjerm. Vi planlegger hovedfilm, versjoner og kortere innhold i sammenheng."), film: "the-team", type: "Campaign delivery" },
    { label: t("More to share.", "Mer å dele."), title: t("Keep it moving.", "Hold det i gang."), copy: t("Reels, short films and new releases. A production partner for the next piece of content, or a collaboration that keeps going.", "Reels, korte filmer og nye slipp. En produksjonspartner for det neste innholdet, eller et samarbeid som fortsetter."), film: "texyy", type: "Ongoing content" },
  ];
  const choice = options[selected];
  useEffect(() => {
    if (reduced || !playing) return;
    const animation = scene.current?.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" });
    return () => animation?.cancel();
  }, [selected, reduced, playing]);
  return <section className={`sc-commission sc-commission-${variant}`} id="approach">
    <div className="sc-commission-heading"><h2>{t("What are we", "Hva skal vi")}<br />{t("putting out?", "ut med?")}</h2><p>{t("Creative development. Production. The final cut. Start with what you have in mind.", "Idéutvikling. Produksjon. Den siste klippen. Start med det dere har i tankene.")}</p></div>
    <div className="sc-commission-board"><div className="sc-commission-choices" role="tablist" aria-orientation="vertical" aria-label={t("Your starting point", "Deres utgangspunkt")}>
      {options.map((option, index) => <button role="tab" id={`sc-need-${index}`} aria-controls="sc-commission-panel" aria-selected={selected === index} tabIndex={selected === index ? 0 : -1} key={option.film} onClick={() => setSelected(index)} onKeyDown={event => { if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (selected + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : 2)) % 3; setSelected(next); document.getElementById(`sc-need-${next}`)?.focus(); } }}><span>{option.label}</span><ArrowUp /></button>)}
    </div><div className="sc-commission-scene" ref={scene} id="sc-commission-panel" role="tabpanel" aria-labelledby={`sc-need-${selected}`}>
      <FilmWindow id={choice.film} /><div className="sc-commission-copy"><h3>{choice.title}</h3><p>{choice.copy}</p><Link href={`/contact?type=${encodeURIComponent(choice.type)}`}>{t("Tell us about it", "Fortell oss om det")}<ArrowUp /></Link></div>
    </div></div>
  </section>;
}

function Invitation({ variant }: { variant: Cut }) {
  const { t } = useLanguage();
  return <footer className={`sc-invitation sc-invitation-${variant}`} id="contact">
    <div className="sc-invitation-top"><p>{t("You don't need to have the whole idea.", "Du trenger ikke ha hele ideen.")}<br />{t("Just a place to start.", "Bare et sted å begynne.")}</p><a href={`mailto:${contactEmail}`}>{contactEmail}</a></div>
    <Link href="/contact" className="sc-invitation-title"><span>{t("MAKE", "SETT")}</span><span>{t("SOMETHING", "NOE I")}</span><span>{t("HAPPEN.", "GANG.")}<ArrowUp /></span></Link>
    <div className="sc-invitation-foot"><Mark /><span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span><Link href="/work">{t("All work", "Alle arbeider")}</Link><LanguageSwitch /></div>
  </footer>;
}

function StudioPassage() {
  const { t } = useLanguage();
  return <section className="sc-studio-passage"><div><p>{t("An idea becomes an expression. An expression becomes something people see.", "En idé blir et uttrykk. Et uttrykk blir noe folk ser.")}</p><p>{t("35MM brings creative development, production and post together. For brands, agencies and artists. Close to the idea, all the way through.", "35MM samler idéutvikling, produksjon og etterarbeid. For merkevarer, byråer og artister. Tett på ideen, hele veien.")}</p><Link href="/studio">{t("The people behind the image", "Menneskene bak bildet")}<ArrowUp /></Link></div><FilmWindow id="passages" /></section>;
}

export function Anslag() {
  const root = useRef<HTMLDivElement>(null); const { t } = useLanguage();
  useScore(root, "anslag");
  return <div ref={root} className="sc-world sc-score-world">
    <section className="sc-score-opening"><div className="sc-opening-stage">
      <div className="sc-score-image"><Reel kind="sequence" /></div>
      <div className="sc-score-start"><Mark /><p>{t("Film, campaigns and content. From idea to final cut.", "Film, kampanjer og innhold. Fra idé til siste klipp.")}</p></div>
      <h1 className="sc-score-title"><span className="sc-score-top">{t("MAKE IT", "DET SKAL")}</span><span className="sc-score-middle">{t("MATTER.", "MERKES.")}</span><span className="sc-score-bottom" aria-hidden="true">35MM</span></h1>
      <div className="sc-score-finish"><p>{t("The image comes first.", "Bildet kommer først.")}<br />{t("Then everything it can set in motion.", "Så alt det kan sette i bevegelse.")}</p><a href="#work">{t("The work begins here", "Arbeidet begynner her")}<ArrowUp /></a></div>
      <FilmTrigger id="reel" className="sc-score-play"><PlayIcon />{t("See 35MM in motion", "Se 35MM i bevegelse")}</FilmTrigger>
      <nav className="sc-score-index" aria-label={t("Explore the page", "Utforsk siden")}><a href="#work">{t("The work", "Arbeidet")}</a><a href="#approach">{t("Your next production", "Deres neste produksjon")}</a><a href="#contact">{t("Let's talk", "La oss snakke")}</a></nav>
    </div></section>
    <section className="sc-film-run" id="work"><div className="sc-film-rail-stage"><div className="sc-rail-heading"><h2 className="sc-rail-title">{t("DIFFERENT WORLDS. SAME INTENT.", "ULIKE VERDENER. SAMME VILJE.")}</h2><p>{t("A selection of independent productions.", "Et utvalg av selvstendige produksjoner.")}</p></div><div className="sc-film-rail" role="region" tabIndex={0} aria-label={t("Selected films", "Utvalgte filmer")}><FilmWindow id="solstreif" /><FilmWindow id="the-team" /><FilmWindow id="texyy" /><FilmWindow id="megamo" /><FilmWindow id="ilden" /></div></div></section>
    <section className="sc-score-interlude"><h2>{t("THE IDEA", "IDEEN")}<br /><span>{t("IS ONLY", "ER BARE")}</span><br />{t("THE START.", "STARTEN.")}</h2><div><p>{t("We make it tangible. Find the expression. Gather the production around it. And keep working until the last cut feels right.", "Vi gjør den konkret. Finner uttrykket. Samler produksjonen rundt det. Og jobber videre til den siste klippen kjennes riktig.")}</p><FilmWindow id="jewels" /></div></section>
    <Commission variant="anslag" /><StudioPassage /><WorkIndex /><Invitation variant="anslag" />
  </div>;
}
