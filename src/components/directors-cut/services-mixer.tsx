"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { MediaAsset } from "@/lib/projects";
import type { Copy } from "@/lib/services";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FormatFamily, serviceFilms } from "./format-family";
import { CgiReel } from "./cgi-media";
import "./services-mixer.css";

const copy = (nb: string, en: string): Copy => ({ nb, en });
type Channel = { id: string; href: string; title: Copy; line: Copy; craft: Copy; format: string; source: Copy };
const channels: Channel[] = [
  { id: "film", href: "/services/film", title: copy("Film", "Film"),
    line: copy("Reklamefilm, musikkvideo og fortellende film.", "Commercials, music videos and narrative film."),
    craft: copy("Idé · regi · opptak · klipp", "Concept · direction · shooting · edit"), format: "2.39:1",
    source: copy(displayFilmTitle(serviceFilms.film), displayFilmTitle(serviceFilms.film)) },
  { id: "kampanje", href: "/services/kampanje", title: copy("Kampanje", "Campaign"),
    line: copy("Én produksjon, alle flater. Hovedfilm og versjoner til hver kanal.", "One production, every placement. A main film and versions for each channel."),
    craft: copy("Lansering · produktfilm · versjoner", "Launch · product film · versions"), format: "16:9 · 4:5 · 9:16",
    source: copy(`${displayFilmTitle(serviceFilms.kampanje)}, beskåret for tre flater`, `${displayFilmTitle(serviceFilms.kampanje)}, reframed for three placements`) },
  { id: "sosialt", href: "/services/sosialt", title: copy("Sosialt", "Social"),
    line: copy("Reels, korte filmer og løpende innhold, planlagt for formatet.", "Reels, short films and ongoing content, planned for the format."),
    craft: copy("Reels · serier · stående format", "Reels · series · vertical"), format: "9:16",
    source: copy(displayFilmTitle(serviceFilms.sosialt), displayFilmTitle(serviceFilms.sosialt)) },
  { id: "cgi", href: "/services/3d-modellering", title: copy("3D og CGI", "3D and CGI"),
    line: copy("Produkter, logoer og miljøer i 3D. Modellert, lyssatt og animert i Blender.", "Products, logos and sets in 3D. Modelled, lit and animated in Blender."),
    craft: copy("Modell · lys · animasjon · kompositt", "Model · light · animation · compositing"), format: "4:5",
    source: copy("Egne studier laget i Blender", "Our own studies, made in Blender") },
];
// Previews inside the monitor are decorative: each row names its service. The film rests on a lit frame, not its dark opening.
const filmMedia: MediaAsset = { ...originalFilm(serviceFilms.film).media, poster: "/media/frames/spillervinne-2.webp", mobilePoster: "/media/frames/spillervinne-2.webp", alt: "" };
const socialMedia: MediaAsset = { ...originalFilm(serviceFilms.sosialt).media, alt: "" };
const HOLD = 6000;

const stackedQuery = "(max-width: 999px)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(stackedQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const pad = (value: number) => String(value).padStart(2, "0");
function timecode(seconds: number) {
  const frames = Math.floor(seconds * 24);
  return `00:${pad(Math.floor(frames / 1440) % 60)}:${pad(Math.floor(frames / 24) % 60)}:${pad(frames % 24)}`;
}

/**
 * What we make, as a vision mixer: one programme monitor and four sources. Every change of source is a straight cut.
 * Phones scroll the sources past the monitor, which holds at the top; wider screens cut on hover and otherwise
 * take the next source every few seconds.
 */
export function ServicesMixer() {
  const { t, locale } = useLanguage();
  const { playing } = useMotion();
  const stacked = useSyncExternalStore(subscribe, () => window.matchMedia(stackedQuery).matches, () => false);
  const slot = useId();
  const active = useContext(Attention) === slot;
  const [live, setLive] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const rows = useRef<HTMLOListElement>(null);
  const monitor = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const current = held ?? live;
  // Letting go of a row leaves its source on air; the mixer carries on from there.
  const release = (index: number) => { setLive(index); setHeld(null); };

  // Wide screens: the mixer takes the next source unless a row is held under the pointer or focus.
  useEffect(() => {
    if (stacked || !active || !playing || held !== null) return;
    const timer = setTimeout(() => setLive(value => (value + 1) % channels.length), HOLD);
    return () => clearTimeout(timer);
  }, [stacked, active, playing, held, live]);
  // Phones: the row crossing the middle of the space left under the held monitor is on air.
  useEffect(() => {
    const list = rows.current; const held = monitor.current;
    if (!stacked || !list || !held) return;
    const items = [...list.querySelectorAll<HTMLElement>(".sm-row")];
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      const under = (parseFloat(getComputedStyle(held).top) || 0) + held.offsetHeight;
      const line = Math.min((under + innerHeight) / 2, innerHeight - 24);
      observer = new IntersectionObserver(entries => {
        const hit = entries.filter(entry => entry.isIntersecting).map(entry => items.indexOf(entry.target as HTMLElement));
        if (hit.length) setLive(Math.max(...hit));
      }, { rootMargin: `-${Math.round(line - 12)}px 0px -${Math.max(0, Math.round(innerHeight - line - 12))}px 0px` });
      items.forEach(item => observer!.observe(item));
    };
    watch();
    window.addEventListener("resize", watch);
    return () => { observer?.disconnect(); window.removeEventListener("resize", watch); };
  }, [stacked]);
  // The timecode reads the picture on air.
  useEffect(() => {
    if (!active || !playing) return;
    let frame = 0;
    const tick = () => {
      const video = screen.current?.querySelector<HTMLVideoElement>(`.sm-channel[data-on="true"] video`);
      if (clock.current) clock.current.textContent = timecode(video?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, playing, current]);

  const on = (index: number) => active && current === index;
  const channel = channels[current];
  return <section className="sm" id="approach" aria-labelledby="sm-title">
    <header className="sm-head">
      <h2 id="sm-title">{t("What we make", "Det vi lager")}</h2>
      <p>{t("Four disciplines in one studio: film, campaign, social and 3D. From the first idea to delivery.", "Fire fag i ett studio: film, kampanje, sosialt og 3D. Fra første idé til ferdig levering.")}</p>
      <Link href="/services" className="sm-all">{t("All services", "Alle tjenester")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
    </header>
    <div className="sm-desk" data-stacked={stacked}>
      <div className="sm-monitor" ref={monitor}>
        <div className="sm-bar" aria-hidden="true">
          <span className="sm-pgm"><i data-on={active && playing} />PGM</span>
          <span className="sm-source">{pad(current + 1)} {channel.title[locale]}</span>
          <span className="sm-format">{channel.format}</span>
          <span className="sm-clock" ref={clock}>00:00:00:00</span>
        </div>
        <div className="sm-screen" ref={screen} data-preview-slot={slot} data-channel={channel.id}>
          <div className="sm-channel sm-channel-film" data-film-id={serviceFilms.film} data-on={current === 0}><div className="sm-letterbox"><MotionMedia media={filmMedia} active={on(0)} className="sm-media" sizes="(max-width: 999px) 100vw, 56vw" /></div></div>
          <div className="sm-channel sm-channel-kampanje" data-film-id={serviceFilms.kampanje} data-on={current === 1}><FormatFamily live={on(1)} sizes="(max-width: 999px) 56vw, 32vw" /></div>
          <div className="sm-channel sm-channel-sosialt" data-film-id={serviceFilms.sosialt} data-on={current === 2}><div className="sm-vertical"><MotionMedia media={socialMedia} active={on(2)} className="sm-media" sizes="(max-width: 999px) 50vw, 20vw" /></div></div>
          <div className="sm-channel sm-channel-cgi" data-on={current === 3}><div className="sm-cgi"><CgiReel variant="monitor" active={on(3)} sizes="(max-width: 999px) 70vw, 26vw" /></div></div>
        </div>
        <p className="sm-caption" aria-hidden="true"><span>{t("On screen", "I bildet")}</span>{channel.source[locale]}</p>
      </div>
      <ol className="sm-rows" ref={rows}>
        {channels.map((item, index) => <li key={item.id} className="sm-row" data-live={index === current}>
          <Link href={item.href} className="sm-row-link"
            onPointerEnter={event => { if (event.pointerType === "mouse") setHeld(index); }} onPointerLeave={() => { if (held === index) release(index); }}
            onFocus={() => setHeld(index)} onBlur={() => release(index)}>
            <span className="sm-row-number" aria-hidden="true">{pad(index + 1)}</span>
            <h3>{item.title[locale]}</h3>
            <p>{item.line[locale]}</p>
            <span className="sm-row-craft">{item.craft[locale]}</span>
            <span className="sm-row-go">{t("See the service", "Se tjenesten")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></span>
          </Link>
          {!stacked && index === current && held === null && active && playing && <span key={live} className="sm-row-hold" aria-hidden="true" style={{ animationDuration: `${HOLD}ms` }} />}
        </li>)}
      </ol>
    </div>
  </section>;
}
