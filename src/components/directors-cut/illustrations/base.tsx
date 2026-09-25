"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useMotion } from "../../motion-provider";
import { onUserGesture } from "@/lib/user-gesture";
import "./base.css";

/* Process figures: each service's production drawn as the tools it happens in, with the studio's own footage playing in
   them. The stage is a container (container-type: inline-size): a wide frame on desktop, a taller one in a phone column,
   and every size inside is in cqi, so a figure scales like one picture. Its pictures load once it comes within a screen
   and a half (never before the page's first screen), its footage when it is on screen, and nothing moves with reduced
   motion or the site's pause. */
type Figure = { on: boolean; near: boolean; running: boolean };
const FigureContext = createContext<Figure>({ on: false, near: false, running: false });
export const useFigure = () => useContext(FigureContext);
const noSubscription = () => () => {};

export function Illustration({ children, label, caption, ratio = "4 / 3", narrow = "3 / 4", className = "" }: { children: ReactNode; label: string; caption?: string; ratio?: string; narrow?: string; className?: string }) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [near, setNear] = useState(false);
  const { playing } = useMotion();
  useEffect(() => {
    const element = root.current; if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), { threshold: .2 });
    // Posters, drawings and thumbnails: requested ahead of the figure, once, so they are there when it arrives.
    const approach = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); approach.disconnect(); } }, { rootMargin: "150% 0px 150% 0px" });
    observer.observe(element); approach.observe(element);
    return () => { observer.disconnect(); approach.disconnect(); };
  }, []);
  const running = on && playing;
  const value = useMemo(() => ({ on, near: near || on, running }), [on, near, running]);
  // Entrance animations wait for the client, so without script every figure simply shows its finished state.
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  return <figure ref={root} className={`il ${className}`} data-on={on} data-running={running} data-near={near || on ? "" : undefined} data-js={hydrated ? "" : undefined}>
    <div className="il-stage" style={{ "--il-ratio": ratio, "--il-narrow": narrow } as CSSProperties}>
      <div className="il-frame">
        <p className="sr-only">{label}</p>
        <FigureContext.Provider value={value}><div className="il-scene">{children}</div></FigureContext.Provider>
      </div>
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** Footage inside a figure: requested the first time the figure is on screen, playing only while it runs. */
export function StageVideo({ src, poster, className = "", videoRef, loop = true }: { src: string; poster: string; className?: string; videoRef: RefObject<HTMLVideoElement | null>; loop?: boolean }) {
  const { on, near, running } = useFigure();
  const [armed, setArmed] = useState(false);
  // Once the figure has been on screen the footage stays requested (adjusting state during render, not in an effect).
  if (on && !armed) setArmed(true);
  useEffect(() => {
    const video = videoRef.current; if (!video || !armed) return;
    if (!video.dataset.sound) video.muted = true;
    if (running) video.play().catch(() => { /* The poster stays until the browser allows playback. */ });
    else video.pause();
    // A phone that refused to start it (Low Power Mode) starts it on the visitor's next tap.
    if (!running) return;
    return onUserGesture(() => { if (videoRef.current?.paused) videoRef.current.play().catch(() => {}); });
  }, [running, armed, videoRef]);
  return <video ref={videoRef} className={className} src={armed ? src : undefined} poster={near ? poster : undefined} muted loop={loop} playsInline preload={armed ? "auto" : "none"} aria-hidden="true" tabIndex={-1} />;
}

/** Calls `paint(time)` every frame while the figure runs, and once whenever the picture moves without it (a seek). */
export function useVideoClock(video: RefObject<HTMLVideoElement | null>, paint: (time: number, video: HTMLVideoElement) => void) {
  const { running } = useFigure();
  const latest = useRef(paint);
  useEffect(() => { latest.current = paint; });
  useEffect(() => {
    const element = video.current; if (!element) return;
    const once = () => latest.current(element.currentTime, element);
    element.addEventListener("seeked", once); element.addEventListener("loadeddata", once);
    if (!running) { once(); return () => { element.removeEventListener("seeked", once); element.removeEventListener("loadeddata", once); }; }
    let frame = 0;
    const tick = () => { latest.current(element.currentTime, element); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); element.removeEventListener("seeked", once); element.removeEventListener("loadeddata", once); };
  }, [running, video]);
}

type Crop = { x: number; y: number; w: number; h: number };
/** One region of a playing video, drawn live, so several reframes of one take stay frame-for-frame together.
    Until the video has a frame (or with motion off) the same region of its poster shows. */
export function LiveCrop({ video, poster, crop, className = "" }: { video: RefObject<HTMLVideoElement | null>; poster: string; crop: Crop; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  const draw = useCallback((_time: number, source: HTMLVideoElement) => {
    const target = canvas.current; if (!target || source.readyState < 2 || !source.videoWidth) return;
    const box = target.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(2, Math.round(box.width * dpr)), height = Math.max(2, Math.round(box.height * dpr));
    if (target.width !== width || target.height !== height) { target.width = width; target.height = height; }
    const context = target.getContext("2d"); if (!context) return;
    const sw = source.videoWidth, sh = source.videoHeight;
    context.drawImage(source, crop.x * sw, crop.y * sh, crop.w * sw, crop.h * sh, 0, 0, width, height);
    if (!drawn) setDrawn(true);
  }, [crop, drawn]);
  useVideoClock(video, draw);
  const style = { "--crop-w": 1 / crop.w, "--crop-h": 1 / crop.h, "--crop-x": crop.w < 1 ? crop.x / (1 - crop.w) : 0, "--crop-y": crop.h < 1 ? crop.y / (1 - crop.h) : 0, backgroundImage: `url(${poster})` } as CSSProperties;
  return <span className={`il-crop ${className}`} style={style} data-drawn={drawn}><canvas ref={canvas} /></span>;
}

/** A luma waveform read from the picture itself, the way a monitor's scope draws it: every column of the frame plotted
    as samples by brightness, glowing where many pixels share a level. */
export function LumaScope({ video, className = "" }: { video: RefObject<HTMLVideoElement | null>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sample = useRef<HTMLCanvasElement | null>(null);
  const draw = useCallback((_time: number, source: HTMLVideoElement) => {
    const target = canvas.current; if (!target || source.readyState < 2 || !source.videoWidth) return;
    const box = target.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(2, Math.round(box.width * dpr)), height = Math.max(2, Math.round(box.height * dpr));
    if (target.width !== width || target.height !== height) { target.width = width; target.height = height; }
    const columns = Math.min(160, Math.round(width / 1.5)), rows = 48;
    const small = sample.current ?? (sample.current = document.createElement("canvas"));
    small.width = columns; small.height = rows;
    const read = small.getContext("2d", { willReadFrequently: true }); const context = target.getContext("2d");
    if (!read || !context) return;
    read.drawImage(source, 0, 0, columns, rows);
    const pixels = read.getImageData(0, 0, columns, rows).data;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "rgba(170, 238, 214, 0.22)";
    const dot = Math.max(1, Math.round(dpr));
    for (let x = 0; x < columns; x++) {
      for (let y = 0; y < rows; y++) {
        const i = (y * columns + x) * 4;
        const luma = (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
        context.fillRect(Math.round((x + .5) / columns * width), Math.round((1 - luma) * (height - dot)), dot, dot);
      }
    }
  }, []);
  useVideoClock(video, draw);
  return <canvas ref={canvas} className={`il-scope ${className}`} aria-hidden="true" />;
}

/** The real soundtrack as a clip waveform: peaks per 1/50 s, drawn mirrored around the clip's centre line. */
export function Waveform({ peaks, from = 0, to, rate = 50, className = "" }: { peaks: readonly number[]; from?: number; to?: number; rate?: number; className?: string }) {
  const path = useMemo(() => {
    const start = Math.floor(from * rate), end = Math.min(peaks.length, Math.ceil((to ?? peaks.length / rate) * rate));
    const slice = peaks.slice(start, end); const count = Math.max(1, slice.length);
    const top: string[] = [], bottom: string[] = [];
    slice.forEach((value, index) => {
      const x = (index / count * 100).toFixed(2), a = Math.max(.6, value / 100 * 46);
      top.push(`${x},${(50 - a).toFixed(1)}`); bottom.unshift(`${x},${(50 + a).toFixed(1)}`);
    });
    return `M${top.join("L")}L${bottom.join("L")}Z`;
  }, [peaks, from, to, rate]);
  return <svg className={`il-wave ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={path} /></svg>;
}

export const FPS = 25;
export function timecode(seconds: number, fps = FPS, base = 0) {
  const total = Math.max(0, Math.floor((seconds + base) * fps));
  const f = total % fps, s = Math.floor(total / fps);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f].map(value => String(value).padStart(2, "0")).join(":");
}
export function SoundIcon({ on }: { on: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3z" fill="currentColor" />{on ? <path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /> : <path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}</svg>;
}
function setSound(element: HTMLVideoElement | null, on: boolean, done: (on: boolean) => void) {
  if (!element) return;
  element.muted = !on;
  if (on) { element.dataset.sound = "on"; element.play().catch(() => {}); } else delete element.dataset.sound;
  done(on);
}
/** Hear it: the one control in a figure. Sound starts from the press, and stops when the figure leaves the screen. */
export function SoundToggle({ video, className = "", label }: { video: RefObject<HTMLVideoElement | null>; className?: string; label: { on: string; off: string } }) {
  const [on, setOn] = useState(false);
  const { running } = useFigure();
  useEffect(() => { if (!running && on) setSound(video.current, false, setOn); }, [running, on, video]);
  return <button type="button" className={`il-sound ${className}`} aria-pressed={on} aria-label={on ? label.off : label.on}
    onClick={() => setSound(video.current, !on, setOn)}>
    <SoundIcon on={on} />
  </button>;
}
