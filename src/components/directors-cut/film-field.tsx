"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { FilmTrigger, PlayIcon } from "./shared";
import { workPath } from "@/lib/work-paths";
export const Attention = createContext<string | null>(null);
function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }

/** One living image in the viewport. Layout, links and posters never depend on this. */
function useAttention(root: RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!root.current) return;
    const slots = [...root.current.querySelectorAll<HTMLElement>("[data-preview-slot]")];
    let frame = 0;
    const choose = () => {
      frame = 0;
      let best: string | null = null; let score = 0;
      const height = window.innerHeight;
      for (const slot of slots) {
        const rect = slot.getBoundingClientRect();
        const visible = Math.max(0, Math.min(height, rect.bottom) - Math.max(0, rect.top));
        if (visible < Math.min(rect.height, height) * .35 || !rect.width) continue;
        const distance = Math.abs((Math.max(0, rect.top) + Math.min(height, rect.bottom)) / 2 - height * .5);
        const rank = visible / Math.min(rect.height, height) * (1 - distance / height);
        if (rank > score) { score = rank; best = slot.dataset.previewSlot || null; }
      }
      setActive(previous => previous === best ? previous : best);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(choose); };
    const observer = new IntersectionObserver(schedule, { threshold: [0, .35, .6, 1] });
    slots.forEach(slot => observer.observe(slot));
    window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule);
    choose();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [root]);
  return active;
}

export function Film({ id, className = "", reveal = false }: { id: string; className?: string; reveal?: boolean }) {
  const film = originalFilm(id); const { t } = useLanguage();
  const slot = useId(); const active = useContext(Attention) === slot;
  const picture = useRef<HTMLDivElement>(null); const seen = useRef(false); const { playing, reduced } = useMotion();
  useEffect(() => {
    if (!reveal || reduced || !playing || seen.current || !picture.current) return;
    let animation: Animation | undefined;
    const element = picture.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .62 && !seen.current) {
        seen.current = true;
        animation = element.animate([{ clipPath: "inset(13% 4% 13% 4%)" }, { clipPath: "inset(0% 0% 0% 0%)" }], { duration: 720, easing: "cubic-bezier(.16,1,.3,1)" });
      }
      if (!entry.isIntersecting) animation?.cancel();
    }, { threshold: [0, .62] });
    observer.observe(element);
    return () => { observer.disconnect(); animation?.cancel(); };
  }, [reveal, playing, reduced]);
  return <figure className={`fc-film ${className}`} data-film-id={id} style={{ "--film-ratio": film.ratio, "--film-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <FilmTrigger id={id} label={t(`Watch ${film.title}`, `Se ${film.title}`)} className="fc-film-window">
      <div className="fc-film-picture" data-preview-slot={slot} ref={picture}><MotionMedia media={film.media} active={active} /></div>
      <span className="fc-film-play"><PlayIcon /><span>{t("Watch film", "Se filmen")}</span></span>
    </FilmTrigger>
    <figcaption><Link href={workPath(id)}>{film.title}<Arrow /></Link><span>{t(film.category, film.categoryNb)}</span><span>{film.duration}</span></figcaption>
  </figure>;
}

export function FilmField({ children, className = "" }: { children: ReactNode; className?: string }) {
 const root = useRef<HTMLDivElement>(null); const active = useAttention(root);
 return <Attention.Provider value={active}><div ref={root} className={className}>{children}</div></Attention.Provider>;
}
