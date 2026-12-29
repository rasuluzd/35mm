"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import { services, type Copy } from "@/lib/services";
import { contactPhone, contactPhoneHref } from "@/lib/site";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { SiteFrame } from "./site-content";
import { Arrow, cgiHref, useSlot } from "./service-kit";
import "./service-system.css";
import "./services-index.css";

// /services: four words on one screen, one of them lit. Its work plays on the right of the 35mm seam and the rest of the
// screen takes that work's own colour. Another word cuts in along the seam, and the type changes colour as the cut passes.
// Left alone, each work plays through once and gives way to the next; a pointer or the keyboard on a word holds it.
// Phones and tablets stand the four on top of each other, each in its colour, and the one mid-screen plays.

/** A service with its loop (scripts/encode-services-stage.py) and the loop's length, and the ground and type its work gives
 *  it; `rest` is for the words that are not lit. */
type Stage = { key: string; href: string; name: Copy; line: Copy; ground: string; type: string; rest: string; seconds: number; media: MediaAsset };
const loop = (name: string): MediaAsset => ({
  ...originalFilm("ilden").media, aspectRatio: "6 / 5", alt: "", src: `/media/klippet/services-${name}.mp4`, poster: `/media/klippet/services-${name}.webp`,
  mobileSrc: `/media/klippet/services-${name}-mobile.mp4`, mobilePoster: `/media/klippet/services-${name}-mobile.webp`,
});
const [film, campaign, social] = services.map(service => ({ key: service.slug, href: `/services/${service.slug}`, name: service.short, media: loop(service.slug) }));
const stages: Stage[] = [
  // The portrait's blue and the fire, from Ilden puster liv.
  { ...film, line: { nb: "Reklamefilm, produktfilm og kortfilm", en: "Commercials, product films and short films" }, ground: "#2f6580", type: "#ffdca6", rest: "#9cc0d2", seconds: 5.34 },
  // Motionview's orange: where the film turns to that flat colour, the picture and the page are one.
  { ...campaign, line: { nb: "Idéen, lanseringen og alt som følger", en: "The idea, the launch and everything after" }, ground: "#d67c09", type: "#101b1e", rest: "#663600", seconds: 5.59 },
  // JØNK's green and yellow.
  { ...social, line: { nb: "Reels og serier, måned etter måned", en: "Reels and series, month after month" }, ground: "#05513e", type: "#f7c645", rest: "#4fae90", seconds: 4.64 },
  // The white of the blossoms in the perfume ad.
  { key: "3d", href: cgiHref, name: { nb: "3D", en: "3D" }, media: loop("3d"), line: { nb: "Produkter, rom og logoer", en: "Products, places and logos" }, ground: "#e3cdb4", type: "#101b1e", rest: "#7a5534", seconds: 8 },
];

const COMPACT = "(max-width: 899px)";
const subscribe = (callback: () => void) => { const query = window.matchMedia(COMPACT); query.addEventListener("change", callback); return () => query.removeEventListener("change", callback); };

export function ServicesIndex() { return <SiteFrame className="sv-page tj-page"><Stages /></SiteFrame>; }

function Stages() {
  const { locale, t } = useLanguage(); const { playing } = useMotion(); const { slot, active } = useSlot();
  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(COMPACT).matches, () => false);
  const stage = useRef<HTMLDivElement>(null);
  // The service on screen, and the one it cut away from, which holds its last picture under the cut.
  const [[current, last], setCut] = useState<[number, number | null]>([0, null]);
  const show = useCallback((index: number) => setCut(state => state[0] === index ? state : [index, state[0]]), []);
  const [held, setHeld] = useState(false);
  // A pointer on its way across the words passes over some it doesn't mean: a word waits a moment before it cuts in.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const point = (index: number, at?: "once") => { clearTimeout(timer.current); setHeld(true); if (at) show(index); else timer.current = setTimeout(() => show(index), 90); };
  const leave = () => { clearTimeout(timer.current); setHeld(false); };
  // On the picture it holds while it moves, so a click leads where it was meant to; one left lying there holds nothing.
  const pass = () => { clearTimeout(timer.current); setHeld(true); timer.current = setTimeout(() => setHeld(false), 1600); };
  useEffect(() => () => clearTimeout(timer.current), []);

  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [attach] = useState(() => stages.map((_, index) => (video: HTMLVideoElement | null) => { videos.current[index] = video; }));
  useEffect(() => {
    if (compact || held || !active || !playing) return;
    // The cut comes a few frames before the loop's end, never on a restart. One that is almost there goes round again.
    const { seconds } = stages[current]; const left = seconds - .15 - (videos.current[current]?.currentTime ?? 0);
    const next = setTimeout(() => show((current + 1) % stages.length), (left > .9 ? left : left + seconds) * 1000);
    return () => clearTimeout(next);
  }, [compact, held, active, playing, current, show]);
  // Stacked, the one that crosses the middle of the screen is on.
  useEffect(() => {
    const layers = [...stage.current?.querySelectorAll("[data-layer]") ?? []]; if (!compact) return;
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) show(layers.indexOf(entry.target)); }, { rootMargin: "-50% 0px -50% 0px" });
    layers.forEach(layer => observer.observe(layer));
    return () => observer.disconnect();
  }, [compact, show]);
  // Once the cut has covered it, a work is wound back, so next time it starts on its first frame.
  useEffect(() => {
    const wind = setTimeout(() => videos.current.forEach((video, index) => { if (video?.readyState && index !== current) video.currentTime = 0; }), 700);
    return () => clearTimeout(wind);
  }, [current]);

  const title = t("Services", "Tjenester");
  const ask = t("Not sure what you need?", "Usikker på hva dere trenger?");
  const word = (index: number) => <><strong>{stages[index].name[locale]}<Arrow /></strong><span>{stages[index].line[locale]}</span></>;
  return <div className="tj" style={{ "--type": stages[current].type } as CSSProperties}>
    <div className="tj-head"><h1>{title}</h1><p>{ask} <a href={contactPhoneHref}>{t("Call", "Ring")} {contactPhone}</a></p></div>
    <div ref={stage} className="tj-stage" data-preview-slot={slot}>
      {/* The pictures and their type. Every layer carries the words in its own colours, so the cut can change them as it
          passes; the real words lie clear on top. */}
      {stages.map((item, index) => { const state = index === current ? "on" : index === last ? "was" : "off"; return <div key={item.key} className="tj-layer" data-layer={item.key} data-state={state} data-cut={last !== null || undefined} aria-hidden="true" style={{ "--ground": item.ground, "--type": item.type, "--rest": item.rest } as CSSProperties}>
        <div className="tj-film"><MotionMedia media={item.media} active={index === current && active} cue={!compact && index === (current + 1) % stages.length} priority={index === 0} className="sv-media" sizes="(max-width: 899px) 100vw, 57vw" onVideo={attach[index]} /></div>
        {state !== "off" && <div className="tj-head"><p className="tj-title">{title}</p><p>{ask} <u>{t("Call", "Ring")} {contactPhone}</u></p></div>}
        <ol className="tj-words">{stages.map((other, row) => (row === index || state !== "off") && <li key={other.key} data-on={row === index} style={{ gridRow: row + 1 }}><span>{word(row)}</span></li>)}</ol>
      </div>; })}
      <ol className="tj-words tj-links" onPointerLeave={leave}>{stages.map((item, index) => <li key={item.key} data-on={index === current}>
        <Link href={item.href} onPointerEnter={event => { if (event.pointerType === "mouse") point(index); }} onFocus={event => { if (event.target.matches(":focus-visible")) point(index, "once"); }} onBlur={leave}>{word(index)}</Link>
      </li>)}</ol>
      {/* The picture leads where its word leads. */}
      <Link className="tj-open" href={stages[current].href} aria-hidden="true" tabIndex={-1} onPointerMove={event => { if (event.pointerType === "mouse") pass(); }} onPointerLeave={leave} />
    </div>
  </div>;
}
