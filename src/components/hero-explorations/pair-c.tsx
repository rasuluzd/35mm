"use client";

import Image from "next/image";
import { useRef, useState, type UIEvent } from "react";
import { useMotion } from "../motion-provider";
import { originalFilm } from "../../lib/original-films";
import { HeroArrow, HeroMark, HeroMedia, HeroPlay } from "./shared";
import "./pair-c.css";

const panoramaWorks = ["solstreif", "pauserommet", "ilden"] as const;

export function PanoramaHero() {
  const [selected, setSelected] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const { reduced } = useMotion();
  const film = originalFilm(panoramaWorks[selected]);

  function select(index: number) {
    const node = track.current;
    const panel = node?.children[index] as HTMLElement | undefined;
    if (!node || !panel) return;
    const first = node.children[0] as HTMLElement;
    node.scrollTo({ left: panel.offsetLeft - first.offsetLeft, behavior: reduced ? "instant" : "smooth" });
  }

  function followScroll(event: UIEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const panels = Array.from(node.children) as HTMLElement[];
    const firstOffset = panels[0]?.offsetLeft ?? 0;
    let nearest = 0;
    let distance = Infinity;
    panels.forEach((panel, index) => {
      const current = Math.abs(panel.offsetLeft - firstOffset - node.scrollLeft);
      if (current < distance) { distance = current; nearest = index; }
    });
    setSelected(nearest);
  }

  return (
    <section className="hx-hero hx-panorama" aria-label="35mm, film og kreativ produksjon">
      <div className="hx-panorama-brand">
        <h1><HeroMark /></h1>
        <p>Film. Kampanje.<br />3D &amp; CGI.</p>
      </div>

      <div className="hx-panorama-track" ref={track} onScroll={followScroll} aria-label="Utvalgte filmer" tabIndex={0}>
        {panoramaWorks.map((id, index) => (
          <article className="hx-panorama-panel" key={id} aria-label={originalFilm(id).title}>
            <HeroMedia id={id} active={selected === index} className="hx-panorama-picture" position={id === "solstreif" ? "58% 50%" : "50% 50%"} />
            <span className="hx-panorama-edge" aria-hidden="true">{originalFilm(id).title}</span>
          </article>
        ))}
      </div>

      <div className="hx-panorama-bottom">
        <div className="hx-panorama-caption" aria-live="polite" aria-atomic="true">
          <h2>{film.title}</h2>
          <HeroPlay id={film.id} className="hx-panorama-play">Se film <HeroArrow /></HeroPlay>
        </div>
        <div className="hx-panorama-pagination" aria-label="Bytt film">
          <span>{String(selected + 1).padStart(2, "0")} <span>/ 03</span></span>
          <div>
            <button className="hx-panorama-previous" type="button" aria-label="Forrige film" onClick={() => select(Math.max(0, selected - 1))} disabled={selected === 0}><HeroArrow /></button>
            <button type="button" aria-label="Neste film" onClick={() => select(Math.min(panoramaWorks.length - 1, selected + 1))} disabled={selected === panoramaWorks.length - 1}><HeroArrow /></button>
          </div>
        </div>
      </div>
      <div className="hx-panorama-progress" aria-hidden="true"><span style={{ transform: `translateX(${selected * 100}%)` }} /></div>
    </section>
  );
}

export function OffsetHero() {
  const [aligned, setAligned] = useState(false);

  return (
    <section className="hx-hero hx-offset" data-aligned={aligned} aria-label="35mm, film og kreativ produksjon">
      <div className="hx-offset-brand">
        <h1><HeroMark /></h1>
        <p>Film<br />Kampanje<br />3D &amp; CGI</p>
      </div>

      <div className="hx-offset-composition">
        <div className="hx-offset-canvas" role="img" aria-label="Hoang mellom rulletrapper. Bildet er delt i tre forskjøvede felt.">
          {[0, 1, 2].map((band) => (
            <div className={`hx-offset-band hx-offset-band-${band}`} key={band}>
              <Image src="/media/bildefelt/new-cut/hoang-escalator.webp" alt="" fill sizes="(min-width: 900px) 65vw, 100vw" priority />
            </div>
          ))}
        </div>
        <div className="hx-offset-film-title"><span>Hoang</span><span>Portrett</span></div>
        <span className="hx-offset-cut hx-offset-cut-one" aria-hidden="true" />
        <span className="hx-offset-cut hx-offset-cut-two" aria-hidden="true" />
      </div>

      <div className="hx-offset-actions">
        <button className="hx-offset-align" type="button" aria-pressed={aligned} onClick={() => setAligned(value => !value)}>
          <svg viewBox="0 0 28 28" aria-hidden="true"><path d={aligned ? "M3 7h22M3 14h22M3 21h22" : "M7 7h18M3 14h18M7 21h18"} /></svg>
          {aligned ? "Forskyv bildet" : "Samle bildet"}
        </button>
        <HeroPlay id="hoang" className="hx-offset-play">Se film <HeroArrow /></HeroPlay>
      </div>
    </section>
  );
}
