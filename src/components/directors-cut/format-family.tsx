"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { MotionMedia } from "../motion-media";
import "./format-family.css";

/** The films the homepage services section shows for Film, Campaign and Social. */
export const serviceFilms = { film: "spillervinne", kampanje: "jewels", sosialt: "texyy" } as const;

/** One campaign source reframed for three placements; canvases follow the single playing video. */
export function FormatFamily({ live, id = serviceFilms.kampanje, sizes = "(max-width: 999px) 50vw, 30vw", priority = false }: { live: boolean; id?: string; sizes?: string; priority?: boolean }) {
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
  return <div className="sb-formats" ref={host} data-live={live} data-drawing={drawing}>
    {formats.map((format, index) => <figure key={format.id} className={`sb-format sb-format-${format.id}`} style={{ "--sb-ratio": format.ratio } as CSSProperties}>
      <div className="sb-format-frame">
        {index === 0 ? <MotionMedia media={source} active={live} priority={priority} className="sb-media" sizes={sizes} />
          : <><img className="sb-format-poster" src={source.poster} alt="" loading={priority ? "eager" : "lazy"} decoding="async" /><canvas ref={element => { canvases.current[index - 1] = element; }} aria-hidden="true" /></>}
      </div>
      <figcaption aria-hidden="true">{format.label}</figcaption>
    </figure>)}
  </div>;
}
