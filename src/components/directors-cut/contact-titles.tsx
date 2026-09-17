"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { Contact, FilmTrigger, Mark, Reel, Work } from "./shared";

type Need = "film" | "launch" | "ongoing";

function NativeFrame({ id, className = "", priority = false }: { id: string; className?: string; priority?: boolean }) {
  const film = originalFilm(id);
  return <div className={`ct-native-frame ${className}`} style={{ aspectRatio: film.ratio } as CSSProperties}>
    <MotionMedia media={film.media} priority={priority} sizes="(max-width: 700px) 92vw, 60vw" />
  </div>;
}

function useSequenceProgress(element: RefObject<HTMLElement | null>) {
  const { playing, reduced } = useMotion();
  useEffect(() => {
    const section = element.current;
    if (!section || !playing || reduced) return;
    let frame = 0;
    let visible = true;
    const render = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      section.style.setProperty("--ts-progress", progress.toFixed(4));
    };
    const request = () => { if (!frame && visible) frame = requestAnimationFrame(render); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) request(); });
    observer.observe(section);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    document.addEventListener("visibilitychange", request);
    request();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.removeEventListener("visibilitychange", request);
    };
  }, [element, playing, reduced]);
}

export function ContactSheet() {
  const { t, locale } = useLanguage();
  const { playing, reduced } = useMotion();
  const [need, setNeed] = useState<Need>("film");
  const board = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, DOMRect>());
  const animations = useRef<Animation[]>([]);
  const needs = [
    { id: "film" as const, label: t("A film", "En film"), title: t("An idea, made real.", "En idé blir virkelig."), copy: t("A film for a brand. A music video. A story that needs its own expression. We develop the idea and follow the production through to the final edit.", "En film for en merkevare. En musikkvideo. En historie som trenger et eget uttrykk. Vi utvikler ideen og følger produksjonen helt frem til ferdig film."), detail: t("Concept, production and post.", "Idé, produksjon og etterarbeid.") },
    { id: "launch" as const, label: t("A launch", "En lansering"), title: t("Make an entrance.", "Gjør en entré."), copy: t("Something new to put into the world. We plan the film and the versions together, so the same idea can meet its audience in more than one place.", "Noe nytt skal ut i verden. Vi planlegger filmen og versjonene i sammenheng, så den samme ideen kan møte publikum på flere flater."), detail: t("Campaign films and versions for each channel.", "Kampanjefilm og versjoner for ulike flater.") },
    { id: "ongoing" as const, label: t("More to share", "Mer å dele"), title: t("Keep it moving.", "Hold det i gang."), copy: t("Reels, short films and content for the next release. We build a production rhythm around what you need to show, with a clear visual direction from one delivery to the next.", "Reels, korte filmer og innhold til neste slipp. Vi bygger en produksjonsrytme rundt det dere trenger å vise, med et tydelig visuelt uttrykk fra én leveranse til den neste."), detail: t("Social content and ongoing production.", "Innhold til sosiale flater og løpende produksjon.") },
  ];
  const selected = needs.find(item => item.id === need)!;

  function choose(next: Need) {
    if (next === need) return;
    animations.current.forEach(animation => animation.cancel());
    previous.current.clear();
    board.current?.querySelectorAll<HTMLElement>("[data-ct-card]").forEach(card => previous.current.set(card.dataset.ctCard!, card.getBoundingClientRect()));
    setNeed(next);
  }

  useLayoutEffect(() => {
    if (!playing || reduced) return;
    const currentAnimations: Animation[] = [];
    board.current?.querySelectorAll<HTMLElement>("[data-ct-card]").forEach(card => {
      const before = previous.current.get(card.dataset.ctCard!);
      if (!before) return;
      const after = card.getBoundingClientRect();
      currentAnimations.push(card.animate([
        { transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width}, ${before.height / after.height})` },
        { transform: "translate(0, 0) scale(1, 1)" },
      ], { duration: 650, easing: "cubic-bezier(.22,.7,.18,1)" }));
    });
    animations.current = currentAnimations;
    previous.current.clear();
    return () => currentAnimations.forEach(animation => animation.cancel());
  }, [need, playing, reduced]);

  return <div className="ct-experience">
    <section className="ct-opening" aria-labelledby="ct-heading">
      <div className="ct-opening-intro">
        <p>{t("Creative production for brands, agencies and artists.", "Kreativ produksjon for merkevarer, byråer og artister.")}</p>
        <h1 id="ct-heading">{t("More sides.", "Flere sider.")}<br /><span className={locale === "en" ? "ct-heading-long" : undefined}>{t("One point of view.", "Samme blikk.")}</span></h1>
      </div>
      <div className="ct-opening-table">
        <div className="ct-opening-mark" aria-hidden="true"><Mark /></div>
        <div className="ct-opening-main"><Work id="the-team" large /></div>
        <div className="ct-opening-vertical"><Work id="texyy" /></div>
        <div className="ct-opening-note"><span>{t("From first thought to final frame.", "Fra første tanke til siste bilde.")}</span><a href="#approach">{t("Find your starting point", "Finn ditt utgangspunkt")}<span aria-hidden="true">↘</span></a></div>
        <div className="ct-opening-small"><Work id="solstreif" /></div>
      </div>
      <div className="ct-opening-tail"><p>{t("Films. Campaigns. Content that carries your expression further.", "Filmer. Kampanjer. Innhold som tar uttrykket videre.")}</p><a href="#work">{t("Explore the work", "Utforsk arbeidene")}<span aria-hidden="true">↓</span></a></div>
    </section>

    <section className="ct-approach" id="approach" aria-labelledby="ct-approach-title">
      <div className="ct-approach-heading"><p>{t("Bring us what you have.", "Ta med det dere har.")}</p><h2 id="ct-approach-title">{t("A thought. A brief.", "En tanke. En brief.")}<br />{t("A good question.", "Et godt spørsmål.")}</h2></div>
      <div className="ct-need-controls" role="group" aria-label={t("What would you like to make?", "Hva vil dere lage?")}>{needs.map(item => <button key={item.id} type="button" aria-pressed={need === item.id} aria-controls="ct-need-copy" onClick={() => choose(item.id)}>{item.label}<span aria-hidden="true">{need === item.id ? "−" : "+"}</span></button>)}</div>
      <div className={`ct-need-stage ct-need-${need}`}>
        <div className="ct-need-copy" id="ct-need-copy" aria-live="polite" aria-atomic="true"><h3>{selected.title}</h3><p>{selected.copy}</p><span>{selected.detail}</span><a href="#contact">{t("Let’s talk about it", "La oss snakke om det")}<span aria-hidden="true">↗</span></a></div>
        <div className="ct-need-board" ref={board} aria-label={t("Different works, different expressions", "Ulike arbeider, ulike uttrykk")}>
          <div className="ct-board-team" data-ct-card="team"><FilmTrigger id="the-team" className="ct-study-frame"><NativeFrame id="the-team" /><span>The team <span aria-hidden="true">↗</span></span></FilmTrigger></div>
          <div className="ct-board-food" data-ct-card="food"><FilmTrigger id="texyy" className="ct-study-frame"><NativeFrame id="texyy" /><span>Helt texyy <span aria-hidden="true">↗</span></span></FilmTrigger></div>
          <div className="ct-board-jewels" data-ct-card="jewels"><FilmTrigger id="jewels" className="ct-study-frame"><NativeFrame id="jewels" /><span>Grillz <span aria-hidden="true">↗</span></span></FilmTrigger></div>
        </div>
      </div>
    </section>

    <section id="work" className="ct-sheet" aria-labelledby="ct-sheet-title">
      <div className="ct-sheet-heading"><h2 id="ct-sheet-title">{t("Room for", "Plass til")}<br />{t("more.", "mer.")}</h2><p>{t("Different worlds. Different formats. The same attention to what makes each one its own.", "Ulike verdener. Ulike formater. Den samme oppmerksomheten på det som gjør hvert arbeid til sitt eget.")}</p></div>
      <div className="ct-sheet-grid">
        <div className="ct-sheet-culture"><Work id="ilden" large /></div>
        <div className="ct-sheet-product"><Work id="jewels" /></div>
        <div className="ct-sheet-portrait"><Work id="texyy" /></div>
        <div className="ct-sheet-essay"><Work id="passages" large /></div>
        <p className="ct-sheet-note">{t("A product, a person, a place. The starting point changes. The curiosity stays.", "Et produkt, et menneske, et sted. Utgangspunktet skifter. Nysgjerrigheten blir.")}</p>
      </div>
      <Link href="/work" className="ct-archive-link">{t("All the work", "Alle arbeidene")}<span aria-hidden="true">↗</span></Link>
    </section>

    <section className="ct-studio" aria-labelledby="ct-studio-title"><p>35MM / Syntax</p><h2 id="ct-studio-title">{t("We bring a point of view.", "Vi kommer med et blikk.")}<br />{t("And see it through.", "Og følger det helt ut.")}</h2><div><p>{t("A strong image starts before the shoot. We work with the idea, the production and the edit as one connected process. Directly with you, or together with your agency.", "Et godt bilde begynner før opptak. Vi jobber med ideen, produksjonen og klippen som én sammenhengende prosess. Direkte med dere, eller sammen med byrået deres.")}</p><Link href="/studio">{t("Meet 35MM", "Om 35MM")}<span aria-hidden="true">↗</span></Link></div></section>
    <Contact className="ct-contact" />
  </div>;
}

export function TitleSequence() {
  const { t } = useLanguage();
  const sequence = useRef<HTMLElement>(null);
  useSequenceProgress(sequence);
  return <div className="ts-experience">
    <section className="ts-opening" aria-labelledby="ts-heading">
      <div className="ts-opening-top"><p>{t("A creative production company.", "Et kreativt produksjonshus.")}</p><span>{t("Films / campaigns / content", "Film / kampanjer / innhold")}</span></div>
      <h1 id="ts-heading" className="ts-heading"><span>{t("Give it", "Gi ideen")}</span><span>{t("an audience.", "et publikum.")}</span></h1>
      <div className="ts-opening-bottom"><div className="ts-opening-copy"><p>{t("We turn ideas into films, campaigns and content. For brands, agencies and artists with something to put into the world.", "Vi gjør ideer til filmer, kampanjer og innhold. For merkevarer, byråer og artister som har noe å vise verden.")}</p><a href="#ts-first-scene">{t("The work begins here", "Arbeidet begynner her")}<span aria-hidden="true">↓</span></a></div><FilmTrigger id="ilden" className="ts-opening-film"><NativeFrame id="ilden" priority /><span>{t("Watch", "Se")} Ilden puster liv <span aria-hidden="true">↗</span></span></FilmTrigger><div className="ts-opening-signature"><Mark /><span>{t("A Syntax production company", "Et produksjonshus i Syntax")}</span></div></div>
    </section>

    <section ref={sequence} className="ts-sequence" id="ts-first-scene" aria-label={t("A sequence across our work", "En sekvens fra ulike arbeider")}>
      <div className="ts-sequence-stage"><div className="ts-sequence-type" aria-hidden="true"><span>{t("Thought.", "Tanke.")}</span><span>{t("Action.", "Handling.")}</span></div><div className="ts-sequence-screen"><Reel kind="sequence" /></div><div className="ts-sequence-copy"><p>{t("An idea needs an expression.", "En idé trenger et uttrykk.")}<br />{t("We make it happen.", "Vi får det til å skje.")}</p><a href="#approach">{t("How we work", "Slik jobber vi")}<span aria-hidden="true">↓</span></a></div></div>
    </section>

    <section className="ts-act ts-act-work" id="work" aria-labelledby="ts-work-title">
      <div className="ts-act-title"><span>{t("The work", "Arbeidene")}</span><h2 id="ts-work-title">{t("Made to", "Laget for")}<br />{t("be seen.", "å bli sett.")}</h2><p>{t("From a campaign’s first impression to something worth stopping for in a feed.", "Fra kampanjens førsteinntrykk til noe det er verdt å stoppe opp for i feeden.")}</p></div>
      <div className="ts-first-pair"><div className="ts-campaign"><Work id="the-team" large /></div><div className="ts-social"><p>{t("A different screen. The same care.", "En annen skjerm. Den samme omtanken.")}</p><Work id="texyy" /></div></div>
    </section>

    <section className="ts-offer" id="approach" aria-labelledby="ts-offer-title">
      <div className="ts-offer-title"><p>{t("The next scene is yours.", "Neste scene er deres.")}</p><h2 id="ts-offer-title">{t("What are", "Hva skal")}<br />{t("we making?", "vi lage?")}</h2></div>
      <div className="ts-offer-list">
        <article><h3>{t("The film.", "Filmen.")}</h3><p>{t("An idea with room to unfold. We develop and produce films for brands and artists, from the first conversation to the final edit.", "En idé med plass til å folde seg ut. Vi utvikler og produserer film for merkevarer og artister, fra den første samtalen til den siste klippen.")}</p><a href="#contact">{t("Bring your idea", "Ta med ideen")}</a></article>
        <article><h3>{t("The launch.", "Lanseringen.")}</h3><p>{t("One release, several places to show up. We plan the main film and its versions together, around where the work needs to live.", "Ett slipp, flere steder å bli sett. Vi planlegger hovedfilmen og versjonene i sammenheng, ut fra hvor arbeidet skal leve.")}</p><a href="#contact">{t("Plan the release", "Planlegg slippet")}</a></article>
        <article><h3>{t("What comes next.", "Fortsettelsen.")}</h3><p>{t("Short films, reels and more to share. A production partner for the next piece of content, or a collaboration that keeps going.", "Korte filmer, reels og mer å dele. En produksjonspartner for det neste innholdet, eller et samarbeid som fortsetter.")}</p><a href="#contact">{t("Start a conversation", "Start en samtale")}</a></article>
      </div>
    </section>

    <section className="ts-culture" aria-labelledby="ts-culture-title"><div className="ts-culture-heading"><h2 id="ts-culture-title">{t("Let it", "La det")}<br />{t("take hold.", "sette seg.")}</h2><p>{t("Music, culture and the images that stay with us.", "Musikk, kultur og bildene som blir med oss videre.")}</p></div><Work id="ilden" large /><div className="ts-afterimage"><span>35MM</span><p>{t("The pace can change.", "Tempoet kan skifte.")}<br />{t("The intention stays.", "Intensjonen består.")}</p></div></section>

    <section className="ts-product-pair"><div className="ts-product"><Work id="jewels" large /></div><div className="ts-place"><Work id="solstreif" /><p>{t("A close look. A wider world. Every production asks for its own language.", "Et nært blikk. En større verden. Hver produksjon trenger sitt eget språk.")}</p></div><Link href="/work">{t("See all the work", "Se alle arbeidene")}<span aria-hidden="true">↗</span></Link></section>

    <section className="ts-studio" aria-labelledby="ts-studio-title"><p>{t("The people behind the work.", "Menneskene bak arbeidet.")}</p><h2 id="ts-studio-title">{t("In it from", "Med fra")}<br />{t("the beginning.", "begynnelsen.")}</h2><div><p>{t("35MM is a creative production company, part of Syntax. We bring ideas, production and post together. Directly with brands and artists, or alongside the agency behind the brief.", "35MM er et kreativt produksjonshus, en del av Syntax. Vi samler idé, produksjon og etterarbeid. Direkte med merkevarer og artister, eller sammen med byrået bak briefen.")}</p><Link href="/studio">{t("More about 35MM", "Mer om 35MM")}<span aria-hidden="true">↗</span></Link></div></section>
    <Contact className="ts-contact" />
  </div>;
}
