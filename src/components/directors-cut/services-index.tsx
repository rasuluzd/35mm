"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import { services, type Copy } from "@/lib/services";
import { contactPhone, contactPhoneHref } from "@/lib/site";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { SiteFrame } from "./site-content";
import { Arrow, cgiHref, useSlot } from "./service-kit";
import "./service-system.css";
import "./services-index.css";

// /services: four words on one screen in the site's own ink, one of them lit, and its work on the right of the 35mm seam.
// The colour is in the films; the page has none of its own. Nothing changes by itself and nothing fades: a pointer or the
// keyboard on another word cuts straight to its picture, and it stays there. Each loop is a single take.
// Phones stand the four on top of each other, tablets two and two, and what is mid-screen plays.

/** A service with its loop (scripts/encode-services-stage.py). */
type Stage = { key: string; href: string; name: Copy; line: Copy; media: MediaAsset };
const loop = (name: string): MediaAsset => ({
  ...originalFilm("ilden").media, aspectRatio: "6 / 5", alt: "", src: `/media/klippet/services-${name}.mp4`, poster: `/media/klippet/services-${name}.webp`,
  mobileSrc: `/media/klippet/services-${name}-mobile.mp4`, mobilePoster: `/media/klippet/services-${name}-mobile.webp`,
});
const [film, campaign, social] = services.map(service => ({ key: service.slug, href: `/services/${service.slug}`, name: service.short, media: loop(service.slug) }));
const stages: Stage[] = [
  { ...film, line: { nb: "Reklamefilm, produktfilm og kortfilm", en: "Commercials, product and short films" } },
  { ...campaign, line: { nb: "Idéen, lanseringen og alt som følger", en: "The idea, the launch and everything after" } },
  // Two people side by side: a narrow window takes its cut off the right, so both stay in the picture.
  { ...social, media: { ...social.media, position: "10% 50%" }, line: { nb: "Reels og serier, måned etter måned", en: "Reels and series, month after month" } },
  { key: "3d", href: cgiHref, name: { nb: "3D", en: "3D" }, media: loop("3d"), line: { nb: "Produkter, rom og logoer", en: "Products, places and logos" } },
];

// Without a pointer that can rest on a word there is nothing to light one with, so a tablet gets the stack at any width.
const STACKED = "(max-width: 899px), (hover: none)";
const subscribe = (callback: () => void) => { const query = window.matchMedia(STACKED); query.addEventListener("change", callback); return () => query.removeEventListener("change", callback); };

export function ServicesIndex() { return <SiteFrame className="sv-page tj-page"><Stages /></SiteFrame>; }

function Stages() {
  const { locale, t } = useLanguage(); const { slot, active } = useSlot();
  const stacked = useSyncExternalStore(subscribe, () => window.matchMedia(STACKED).matches, () => false);
  // The one that is on; stacked two and two, the two of a row.
  const [lit, setLit] = useState<readonly number[]>([0]);
  const isOn = (index: number) => stacked ? lit.includes(index) : index === lit[0];
  // The other three are fetched when somebody is about to choose, so they never compete with the one that opens the page.
  const [choosing, setChoosing] = useState(false);
  // A pointer on its way across the words passes over some it doesn't mean: a word waits a moment before it is lit.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const point = useCallback((index: number, wait = 0) => { clearTimeout(timer.current); timer.current = setTimeout(() => setLit([index]), wait); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Stacked, what crosses the middle of the screen is on, and stays on until something else does.
  const films = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!stacked) return;
    const all = [...films.current?.children ?? []]; const crossing = new Set<number>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) crossing[entry.isIntersecting ? "add" : "delete"](all.indexOf(entry.target));
      if (crossing.size) setLit([...crossing]);
    }, { rootMargin: "-50% 0px -50% 0px" });
    all.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [stacked]);

  return <div className="tj" data-preview-slot={slot} onPointerMove={choosing ? undefined : () => setChoosing(true)} onFocus={() => setChoosing(true)}>
    <h1>{t("Services", "Tjenester")}</h1>
    <p className="tj-ask">{t("Not sure what you need?", "Usikker på hva dere trenger?")} <a href={contactPhoneHref}>{t("Call", "Ring")} {contactPhone}</a></p>
    <div className="tj-stage">
      <div ref={films} className="tj-films" aria-hidden="true">{stages.map((item, index) => <div key={item.key} className="tj-film" data-on={isOn(index)}>
        <MotionMedia media={item.media} active={isOn(index) && active} cue={choosing && !stacked && active} priority={index === 0} className="sv-media" sizes="(max-width: 899px) 100vw, 57vw" />
      </div>)}</div>
      {/* On a wide screen the lit word's link lies over the picture too, so the picture leads where its word leads. */}
      <ol className="tj-words">{stages.map((item, index) => <li key={item.key} data-on={isOn(index)}>
        <Link href={item.href} onPointerEnter={event => { if (event.pointerType === "mouse") point(index, 110); }} onPointerLeave={() => clearTimeout(timer.current)} onFocus={event => { if (event.target.matches(":focus-visible")) point(index); }}>
          <strong>{item.name[locale]}<Arrow /></strong><span>{item.line[locale]}</span>
        </Link>
      </li>)}</ol>
    </div>
  </div>;
}
