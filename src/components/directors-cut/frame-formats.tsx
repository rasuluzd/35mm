"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilms } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Contact, FilmTrigger, Mark, Offer, Reel, Work } from "./shared";

export function Frame() {
  const { t } = useLanguage(); const { reduced, playing } = useMotion(); const scene = useRef<HTMLElement>(null); const choreography = useRef<gsap.core.Timeline | null>(null);
  const motionAllowed = useRef(playing);
  useEffect(() => { motionAllowed.current = playing; }, [playing]);
  useEffect(() => {
    if (reduced || !scene.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 701px)", () => {
      const context = gsap.context(() => {
        const sequence = gsap.timeline({ scrollTrigger: { trigger: scene.current, start: "top top", end: "bottom bottom", scrub: .65 }, defaults: { ease: "none" } });
        choreography.current = sequence;
        sequence.to(".ap-screen", { left: "4%", top: "24%", width: "49%", height: "58%", duration: 1 }, 0)
          .to(".ap-brand", { width: "20%", bottom: "6%", duration: 1 }, 0)
          .to(".ap-opening-title", { opacity: 0, y: -35, duration: .35 }, 0)
          .to(".ap-bottom-note", { opacity: 0, duration: .2 }, 0)
          .fromTo(".ap-manifest", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .5 }, .42);
        if (!motionAllowed.current) sequence.scrollTrigger?.disable(false, false);
      }, scene);
      return () => { context.revert(); choreography.current = null; };
    });
    return () => { media.revert(); choreography.current = null; };
  }, [reduced]);
  useEffect(() => { const trigger = choreography.current?.scrollTrigger; if (playing) trigger?.enable(false, false); else trigger?.disable(false, false); }, [playing, reduced]);
  return <>
    <section className={`ap-opening ${reduced ? "ap-still" : ""}`} ref={scene}><div className="ap-pin">
      <div className="ap-opening-title"><h1>{t("A different", "Et annet")}<br />{t("way of seeing.", "blikk.")}</h1><p>{t("Films, campaigns and content. Developed and produced by 35MM.", "Film, kampanjer og innhold. Utviklet og produsert av 35MM.")}</p></div>
      <div className="ap-screen"><Reel mobilePortrait /><FilmTrigger id="reel" className="ap-reel-action">{t("Watch selected moments", "Se utvalgte øyeblikk")} <span aria-hidden="true">↗</span></FilmTrigger><span className="ap-frame-edge" aria-hidden="true" /></div>
      <div className="ap-brand"><Mark /></div><div className="ap-bottom-note"><a href="#work">{t("Discover the work", "Se hva vi lager")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4 13l8 8 8-8" /></svg></a><span>{t("From an idea to something out in the world.", "Fra en idé til noe ute i verden.")}</span></div>
      <div className="ap-manifest"><h2>{t("The frame is only the beginning.", "Rammen er bare begynnelsen.")}</h2><p>{t("You have something to put into the world. We find the expression, develop the idea and make the films that carry it.", "Du har noe du vil ut med. Vi finner uttrykket, utvikler ideen og lager filmene som bærer den.")}</p><a href="#approach">{t("See how we can work together", "Se hvordan vi kan jobbe sammen")}</a></div>
    </div></section>
    <section className="ap-work" id="work"><div className="ap-work-heading"><h2>{t("Made to", "Laget for")}<br />{t("be seen.", "å bli sett.")}</h2><p>{t("Different subjects. The same attention to what makes them worth watching.", "Forskjellige historier. Den samme nysgjerrigheten på hva som gjør dem verdt å se.")}</p></div><div className="ap-first-pair"><Work id="the-team" large /><div className="ap-portrait-column"><p>{t("Campaign films and content for social channels. Independent works, one production company.", "Kampanjefilm og innhold for sosiale flater. Ulike arbeider, samme produksjonshus.")}</p><Work id="texyy" /></div></div><div className="ap-wide-release"><Work id="solstreif" large /><p>{t("A change in light. A change in pace.", "Et skifte i lys. Et skifte i tempo.")}</p></div></section>
    <Offer />
    <section className="ap-feature"><div className="ap-feature-title"><h2>{t("Give the image", "Gi bildet")}<br />{t("some room.", "rom.")}</h2><p>{t("Some stories need the whole screen.", "Noen fortellinger trenger hele skjermen.")}</p></div><Work id="ilden" large /><div className="ap-feature-after"><p>{t("From the first reference to the last cut. We care about the decisions that make the work feel like you.", "Fra første referanse til siste klipp. Vi bryr oss om valgene som gjør at arbeidet kjennes som dere.")}</p><Work id="jewels" /></div></section>
    <section className="ap-studio"><div><h2>{t("The eye", "Blikket")}<br />{t("comes first.", "kommer først.")}</h2><p>{t("35MM is a creative production company. We work with brands, agencies and artists who have something to say, and want to find their own way to show it.", "35MM er et kreativt produksjonsselskap. Vi jobber med merkevarer, byråer og artister som har noe å si, og som vil finne sin egen måte å vise det på.")}</p><p>{t("A close collaboration, from the conversation before the shoot to the decisions in the edit.", "Et tett samarbeid, fra samtalen før opptak til valgene i klippen.")}</p><Link href="/studio">{t("Meet 35MM", "Bli kjent med 35MM")}</Link></div><div><Work id="passages" /><span>{t("Japan / A visual essay", "Japan / Et visuelt essay")}</span></div></section>
    <WorkIndex />
    <Contact />
  </>;
}

export function WorkIndex() {
  const { t } = useLanguage(); const [expanded, setExpanded] = useState(false);
  const preferred = ["the-team", "texyy", "solstreif", "ilden", "jewels", "megamo", "pauserommet", "tokyo", "oslo", "hoang", "brodre", "darlig-taper", "spillervinne", "lokern", "passages"];
  const ordered = [...preferred.filter(id => originalFilms.some(film => film.id === id)), ...originalFilms.filter(film => !preferred.includes(film.id)).map(film => film.id)];
  return <section className="dc-index"><div className="dc-index-heading"><h2>{t("More ways of seeing.", "Flere blikk.")}</h2><button aria-expanded={expanded} aria-controls="dc-index-list" onClick={() => setExpanded(!expanded)}>{expanded ? t("Close the index", "Lukk oversikten") : t(`Explore all ${ordered.length} works`, `Utforsk alle ${ordered.length} arbeider`)} <span aria-hidden="true">{expanded ? "−" : "+"}</span></button></div>{expanded && <div id="dc-index-list" className="dc-index-list">{ordered.map(id => { const film = originalFilms.find(item => item.id === id)!; return <FilmTrigger key={id} id={id} className="dc-index-row"><img src={film.media.poster} alt="" /><span>{film.title}</span><small>{t(film.category, film.categoryNb)}</small><span className="dc-index-duration">{film.duration}</span></FilmTrigger>; })}</div>}<Link className="dc-index-link" href="/work">{t("Open the complete work archive", "Åpne hele arbeidsarkivet")}</Link></section>;
}

export function Formats() {
  const { t } = useLanguage(); const [need, setNeed] = useState(0);
  const needs = [
    { label: t("Launch something", "Lansere noe"), heading: t("One expression. More than one frame.", "Ett uttrykk. Mer enn én ramme."), text: t("Make room for the full film, the quick introduction and the detail someone stops for. We consider the formats while we develop the idea.", "Gi plass til hele filmen, den korte introduksjonen og detaljen noen stopper ved. Vi tenker på formatene mens vi utvikler ideen."), id: "the-team" },
    { label: t("Keep it moving", "Holde det i gang"), heading: t("Stay in the picture.", "Bli i bildet."), text: t("Reels, releases and fresh edits. An ongoing production conversation for a brand with more to show.", "Reels, lanseringer og nye klipp. Et løpende produksjonssamarbeid for en merkevare som har mer å vise."), id: "texyy" },
    { label: t("Make a film", "Lage en film"), heading: t("Let the film lead.", "La filmen lede."), text: t("A music release, a product or a story with its own pace. Develop it with us, from the first reference to the finished film.", "En musikkutgivelse, et produkt eller en historie med sitt eget tempo. Utvikle den sammen med oss, fra første referanse til ferdig film."), id: "ilden" },
  ];
  return <><section className="fm-opening"><div className="fm-opening-copy"><h1>{t("Big picture.", "Store bilder.")}<br />{t("Every format.", "Flere flater.")}</h1><p>{t("Film, campaign content and reels. We make the idea work wherever it meets people.", "Film, kampanjeinnhold og reels. Vi gir ideen et uttrykk for flatene den møter folk på.")}</p><a href="#approach">{t("What are you planning?", "Hva har du på gang?")}</a></div><div className="fm-opening-works"><Work id="the-team" /><Work id="texyy" /><Work id="jewels" /></div><div className="fm-mark-line"><Mark /><span>{t("Creative production", "Kreativ produksjon")}</span></div></section>
    <section id="approach" className="fm-needs"><h2>{t("Start with what you need.", "Start med det du trenger.")}</h2><div className="fm-need-select" role="group" aria-label={t("Choose a starting point", "Velg et utgangspunkt")}>{needs.map((item,index) => <button key={item.id} aria-pressed={need === index} onClick={() => setNeed(index)}>{item.label}</button>)}</div><div className={`fm-need-scene fm-need-${need}`}><div key={needs[need].id}><Work id={needs[need].id} /></div><div><h3>{needs[need].heading}</h3><p>{needs[need].text}</p><Link href="/contact">{t("Bring us your idea", "Ta med ideen til oss")}</Link></div></div></section>
    <section id="work" className="fm-work"><div className="fm-work-title"><h2>{t("No single", "Ikke bare")}<br />{t("way in.", "ett uttrykk.")}</h2><p>{t("A selection of independent works. Different projects, different possibilities.", "Et utvalg av selvstendige arbeider. Forskjellige prosjekter, forskjellige muligheter.")}</p></div><Work id="solstreif" large /><div className="fm-work-pair"><Work id="megamo" /><Work id="pauserommet" /></div></section>
    <section className="fm-studio"><Mark /><div><h2>{t("One production partner. A wider view.", "Én produksjonspartner. Et bredere blikk.")}</h2><p>{t("We bring creative development, production and post together. You can arrive with a defined brief, or an idea that needs someone to help it take shape.", "Vi samler idéutvikling, produksjon og etterarbeid. Du kan komme med en ferdig brief, eller en idé som trenger noen å ta form sammen med.")}</p><Link href="/studio">{t("About 35MM", "Om 35MM")}</Link></div></section><WorkIndex /><Contact /></>;
}
