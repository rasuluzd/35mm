"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import "./services-board.css";

export const boardFilms = { film: "spillervinne", kampanje: "jewels", sosialt: "texyy" } as const;
// Previews inside a tile link are decorative: the tile is named by its heading and line.
// The film preview opens in darkness; rest on a lit frame from the same film.
const filmPoster: MediaAsset = { ...originalFilm(boardFilms.film).media, poster: "/media/frames/spillervinne-3.webp", mobilePoster: "/media/frames/spillervinne-3.webp", alt: "" };
const socialMedia: MediaAsset = { ...originalFilm(boardFilms.sosialt).media, alt: "" };

const cgiMedia = (alt: string): MediaAsset => ({
  src: "/media/cgi-study/final-mobile.mp4", poster: "/media/cgi-study/final-mobile.webp",
  aspectRatio: "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

function Arrow() { return <svg className="sb-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }

const stackedQuery = "(max-width: 999px)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(stackedQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** One campaign source reframed for three placements; canvases follow the single playing video. */
export function FormatFamily({ live, id = boardFilms.kampanje, sizes = "(max-width: 999px) 50vw, 30vw" }: { live: boolean; id?: string; sizes?: string }) {
  const film = originalFilm(id);
  // One full 16:9 source everywhere (the phone encodes are reframed), and decorative inside links.
  const source = useMemo<MediaAsset>(() => ({ ...film.media, mobileSrc: undefined, mobilePoster: undefined, alt: "" }), [film.media]);
  const drawn = useRef(false);
  const host = useRef<HTMLDivElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const [drawing, setDrawing] = useState(false);
  useEffect(() => {
    const video = host.current?.querySelector("video");
    if (!live || !video) { drawn.current = false; setDrawing(false); return; }
    type FrameVideo = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (handle: number) => void };
    const frameVideo = video as FrameVideo;
    const perFrame = typeof frameVideo.requestVideoFrameCallback === "function";
    let handle = 0; let stopped = false;
    const paint = () => {
      if (stopped) return;
      if (video.readyState >= 2 && video.videoWidth) {
        for (const canvas of canvases.current) {
          if (!canvas) continue;
          const box = canvas.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
          const w = Math.max(1, Math.round(box.width * dpr)); const h = Math.max(1, Math.round(box.height * dpr));
          if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
          // Centre crop, matching the reframing an editor would do for each placement.
          const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
          const sw = w / scale, sh = h / scale;
          canvas.getContext("2d")?.drawImage(video, (video.videoWidth - sw) / 2, (video.videoHeight - sh) / 2, sw, sh, 0, 0, w, h);
        }
        if (!drawn.current) { drawn.current = true; setDrawing(true); }
      }
      handle = perFrame ? frameVideo.requestVideoFrameCallback!(paint) : requestAnimationFrame(paint);
    };
    paint();
    return () => { stopped = true; if (perFrame) frameVideo.cancelVideoFrameCallback?.(handle); else cancelAnimationFrame(handle); };
  }, [live]);
  const formats = [{ id: "wide", ratio: "16 / 9", label: "16:9" }, { id: "feed", ratio: "4 / 5", label: "4:5" }, { id: "story", ratio: "9 / 16", label: "9:16" }];
  return <div className="sb-formats" ref={host} data-drawing={drawing}>
    {formats.map((format, index) => <figure key={format.id} className={`sb-format sb-format-${format.id}`} style={{ "--sb-ratio": format.ratio } as CSSProperties}>
      <div className="sb-format-frame">
        {index === 0 ? <MotionMedia media={source} active={live} className="sb-media" sizes={sizes} />
          : <><img className="sb-format-poster" src={source.poster} alt="" loading="lazy" decoding="async" /><canvas ref={element => { canvases.current[index - 1] = element; }} aria-hidden="true" /></>}
      </div>
      <figcaption aria-hidden="true">{format.label}</figcaption>
    </figure>)}
  </div>;
}

export function ServicesBoard() {
  const { t } = useLanguage();
  const cgi = useMemo(() => cgiMedia(""), []);
  const { playing } = useMotion();
  const stacked = useSyncExternalStore(subscribe, () => window.matchMedia(stackedQuery).matches, () => false);
  const slot = useId();
  const active = useContext(Attention) === slot;
  const [live, setLive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const board = useRef<HTMLDivElement>(null);

  // Desktop: a vision mixer cutting between the four disciplines; hover takes the cut.
  useEffect(() => {
    if (stacked || !active || !playing || hovered !== null) return;
    const timer = setInterval(() => setLive(value => (value + 1) % 4), 5200);
    return () => clearInterval(timer);
  }, [stacked, active, playing, hovered]);
  // Stacked: the tile nearest the middle of the screen is live.
  useEffect(() => {
    if (!stacked || !board.current) return;
    const tiles = [...board.current.querySelectorAll<HTMLElement>(".sb-tile")];
    const ratios = new Map<Element, number>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0));
      let best = -1; let score = 0;
      tiles.forEach((tile, index) => { const ratio = ratios.get(tile) ?? 0; if (ratio > score) { score = ratio; best = index; } });
      if (best >= 0) setLive(best);
    }, { threshold: [0, .25, .5, .75, 1], rootMargin: "-20% 0px -20% 0px" });
    tiles.forEach(tile => observer.observe(tile));
    return () => observer.disconnect();
  }, [stacked]);

  const current = hovered ?? live;
  const on = (index: number) => active && current === index;
  const bind = (index: number) => ({
    "data-live": on(index),
    onPointerEnter: (event: { pointerType: string }) => { if (event.pointerType === "mouse") setHovered(index); },
    onPointerLeave: () => setHovered(null),
    onFocus: () => setHovered(index), onBlur: () => setHovered(null),
  });

  return <section className="sb" id="approach" aria-labelledby="sb-title">
    <header className="sb-head">
      <h2 id="sb-title">{t("What we make", "Det vi lager")}</h2>
      <Link href="/services" className="sb-all">{t("All services", "Alle tjenester")}<Arrow /></Link>
    </header>
    <div className="sb-board" ref={board} data-preview-slot={slot}>
      <Link href="/services/film" className="sb-tile sb-film" {...bind(0)}>
        <div className="sb-screen">
          <MotionMedia media={filmPoster} active={on(0)} className="sb-media" sizes="(max-width: 999px) 100vw, 64vw" />
          <h3><span className="sb-tally" aria-hidden="true" />{t("Film", "Film")}</h3>
        </div>
        <p>{t("Commercials, music videos and narrative film. Concept, direction, shooting and edit.", "Reklamefilm, musikkvideo og fortellende film. Idé, regi, opptak og klipp.")}<Arrow /></p>
      </Link>

      <Link href="/services/3d-modellering" className="sb-tile sb-cgi" {...bind(1)}>
        <div className="sb-cgi-frame">
          <img className="sb-cgi-wire" src="/media/cgi-study/layout-mobile.webp" alt="" loading="lazy" decoding="async" />
          <div className="sb-cgi-render"><MotionMedia media={cgi} active={on(1)} className="sb-media" sizes="(max-width: 999px) 100vw, 32vw" /></div>
        </div>
        <h3><span className="sb-tally" aria-hidden="true" />{t("3D and CGI", "3D og CGI")}</h3>
        <p>{t("Modelling in Blender, materials, light, animation and compositing.", "Modellering i Blender, materialer, lys, animasjon og kompositt.")}<Arrow /></p>
      </Link>

      <Link href="/services/sosialt" className="sb-tile sb-social" {...bind(2)}>
        <div className="sb-phone">
          <MotionMedia media={socialMedia} active={on(2)} className="sb-media" sizes="(max-width: 999px) 60vw, 22vw" />
        </div>
        <h3><span className="sb-tally" aria-hidden="true" />{t("Social", "Sosialt")}</h3>
        <p>{t("Reels, short films and ongoing content, planned for the format.", "Reels, korte filmer og løpende innhold, planlagt for formatet.")}<Arrow /></p>
      </Link>

      <Link href="/services/kampanje" className="sb-tile sb-campaign" {...bind(3)}>
        <h3><span className="sb-tally" aria-hidden="true" />{t("Campaign", "Kampanje")}</h3>
        <FormatFamily live={on(3)} />
        <p>{t("One production, every placement. Campaign and product films with versions for each channel.", "Én produksjon, alle flater. Kampanje- og produktfilm med versjoner til hver kanal.")}<Arrow /></p>
      </Link>
    </div>
  </section>;
}
