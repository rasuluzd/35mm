"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { DirectorsShell } from "../directors-cut/shared";
import { useMotion } from "../motion-provider";
import { HeroArrow, HeroMark } from "./shared";
import { heroConcepts, heroRankingKey, savedHeroOrder, type HeroConceptSlug } from "./concepts";
import { NegativeHero, ContactHero } from "./pair-a";
import { SideTrackHero, CrossCutHero } from "./pair-b";
import { PanoramaHero, OffsetHero } from "./pair-c";
import "./shell.css";

const surfaces = { negativ: NegativeHero, kontaktark: ContactHero, sidespor: SideTrackHero, kryssfelt: CrossCutHero, panorering: PanoramaHero, forskyvning: OffsetHero };

function HeroNavigation() {
  const { toggle, paused, reduced } = useMotion();
  return <header className="hx-nav">
    <Link className="hx-nav-brand" href="/" aria-label="35mm forside"><HeroMark /></Link>
    <span className="hx-nav-description">Kreativ produksjon</span>
    <nav aria-label="Hovedmeny"><Link href="/work">Arbeid</Link><Link href="/contact">Kontakt</Link></nav>
    <button type="button" className="hx-motion" onClick={toggle} disabled={reduced} aria-pressed={paused || reduced} aria-label={paused || reduced ? "Fortsett bevegelse" : "Pause bevegelse"}>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">{paused || reduced ? <path d="m7 4 8 6-8 6V4Z" stroke="currentColor" strokeWidth="1.3" /> : <path d="M7 4v12M13 4v12" stroke="currentColor" strokeWidth="1.3" />}</svg>
    </button>
  </header>;
}

export function HeroExperience({ concept }: { concept: HeroConceptSlug }) {
  const index = heroConcepts.findIndex(item => item.slug === concept);
  const selected = heroConcepts[index];
  const previous = heroConcepts[(index + 5) % 6];
  const next = heroConcepts[(index + 1) % 6];
  const Surface = surfaces[concept];
  return <DirectorsShell concept="second fc-dybde hx-root" navigation={<HeroNavigation />}>
    <div className="hx-surface"><Surface key={concept} /></div>
    <nav className="hx-review" aria-label="Sammenlign hero-design">
      <Link href="/utforsk/heroer" className="hx-all"><span>Alle 6</span><span className="hx-review-desktop"> / Ranger</span></Link>
      <div className="hx-review-pages"><Link href={`/utforsk/heroer/${previous.slug}`} aria-label={`Forrige: ${previous.name}`}><span className="hx-reverse"><HeroArrow /></span></Link><span><b>{index + 1}/6</b> {selected.name}</span><Link href={`/utforsk/heroer/${next.slug}`} aria-label={`Neste: ${next.name}`}><HeroArrow /></Link></div>
      <Link href="/utforsk/heroer#rangering" className="hx-rank-link">Ranger</Link>
    </nav>
  </DirectorsShell>;
}

function Thumbnail({ slug, poster, name }: { slug: string; poster: string; name: string }) {
  const [fallback, setFallback] = useState(false);
  return <div className={`hx-thumb hx-thumb-${slug}`}><Image src={fallback ? poster : `/media/hero-explorations/previews/${slug}.png`} onError={() => setFallback(true)} alt={`Mobilvisning av ${name}`} fill sizes="(max-width:700px) 45vw, 28vw" unoptimized />{fallback && <HeroMark className="hx-thumb-mark" />}</div>;
}

export function HeroGallery() {
  const [order, setOrder] = useState<HeroConceptSlug[]>(heroConcepts.map(item => item.slug));
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const saved = savedHeroOrder(localStorage.getItem(heroRankingKey));
      const frame = requestAnimationFrame(() => setOrder(saved));
      return () => cancelAnimationFrame(frame);
    } catch { /* The full comparison also works when browser storage is disabled. */ }
  }, []);

  function persist(next: HeroConceptSlug[]) {
    setOrder(next);
    try { localStorage.setItem(heroRankingKey, JSON.stringify(next)); setNotice("Rangeringen er lagret i denne nettleseren."); }
    catch { setNotice("Rangeringen vises her, men nettleseren kunne ikke lagre den."); }
  }
  function move(index: number, delta: number) {
    const next = [...order];
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    persist(next);
  }
  async function copy() {
    const ranking = order.map((slug, i) => `${i + 1}. ${heroConcepts.find(item => item.slug === slug)!.name}`).join("\n");
    try { await navigator.clipboard.writeText(ranking); setNotice("Rangeringen er kopiert. Lim den gjerne inn i chatten."); }
    catch { setNotice(ranking); }
  }

  return <DirectorsShell concept="second fc-dybde hx-root hx-gallery-root" navigation={<HeroNavigation />}>
    <div className="hx-gallery">
      <div className="hx-gallery-intro"><h1>Seks åpninger.<br />35mm.</h1><p>Prøv hver retning i full størrelse.<br />Mobilvisningene under viser de faktiske designene.</p></div>
      <div className="hx-gallery-grid">{heroConcepts.map((item, i) => <article key={item.slug} className="hx-concept">
        <Link className="hx-concept-preview" href={`/utforsk/heroer/${item.slug}`} aria-label={`Åpne ${item.name}`}><Thumbnail slug={item.slug} poster={item.poster} name={item.name} /><span className="hx-open">Prøv designet<HeroArrow /></span></Link>
        <div className="hx-concept-heading"><span>{String(i + 1).padStart(2, "0")}</span><h2><Link href={`/utforsk/heroer/${item.slug}`}>{item.name}</Link></h2></div>
        <p>{item.description}</p>
      </article>)}</div>
      <section className="hx-ranking" id="rangering" aria-labelledby="hx-ranking-title">
        <div><h2 id="hx-ranking-title">Din rekkefølge.</h2><p>Flytt favoritten øverst. Du kan endre plasseringen på alle seks.</p><button className="hx-copy-ranking" type="button" onClick={() => void copy()}>Kopier rangeringen<HeroArrow /></button></div>
        <ol>{order.map((slug, index) => { const item = heroConcepts.find(entry => entry.slug === slug)!; return <li key={slug}><span>{index + 1}</span><Link href={`/utforsk/heroer/${slug}`}>{item.name}</Link><div><button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Flytt ${item.name} opp`}><span className="hx-rank-up"><HeroArrow /></span></button><button type="button" disabled={index === 5} onClick={() => move(index, 1)} aria-label={`Flytt ${item.name} ned`}><HeroArrow direction="down" /></button></div></li>; })}</ol>
        <p className="hx-ranking-status" role="status">{notice || "Rangeringen lagres lokalt i denne nettleseren."}</p>
      </section>
      <footer className="hx-gallery-footer"><Link href="/">Til dagens forside<HeroArrow /></Link><p>Designstudier. Ingen av retningene er valgt som ny forside.</p><p className="hx-research-links">Utgangspunkt: 35mm-logoen og deres egne filmer. Referanser: <a href="https://www.division.global/">DIVISION</a>, <a href="https://feelm.no/">FEELM</a> og <a href="https://syntaxstudio.no/en">Syntax</a>.</p></footer>
    </div>
  </DirectorsShell>;
}
