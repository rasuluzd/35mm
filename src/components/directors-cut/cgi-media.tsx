"use client";

import { useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { cgiReel, cgiStudyTitle, type CgiMedia } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import "./cgi-media.css";

const pad = (value: number) => String(value).padStart(2, "0");
const asset = (media: CgiMedia, alt: string): MediaAsset => ({ ...media, aspectRatio: "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final" });

/** Calls onFrame with the playhead on every animation frame while the video plays, and after each seek. */
function usePlayhead(video: HTMLVideoElement | null, onFrame: (time: number) => void) {
  const latest = useRef(onFrame);
  useEffect(() => { latest.current = onFrame; });
  useEffect(() => {
    if (!video) return;
    let frame = 0;
    const read = () => latest.current(video.currentTime);
    const tick = () => { read(); frame = requestAnimationFrame(tick); };
    const start = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); };
    const stop = () => { cancelAnimationFrame(frame); read(); };
    const events = [["play", start], ["pause", stop], ["seeked", read], ["emptied", read]] as const;
    events.forEach(([name, handler]) => video.addEventListener(name, handler));
    if (!video.paused) start();
    return () => { cancelAnimationFrame(frame); events.forEach(([name, handler]) => video.removeEventListener(name, handler)); };
  }, [video]);
}

/** Jumps within a loaded video; before the first load the page shows the poster and the loop starts from its top. */
function seek(video: HTMLVideoElement | null, time: number) {
  if (video?.getAttribute("src")) video.currentTime = time;
}

function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }

/**
 * The CGI reel: six shots in one file, so each change of shot is a straight cut in the picture itself.
 * "list" names every shot beside the picture (number, study, what it shows): the line under a shot fills as it plays,
 * and a press jumps to it;
 * "monitor" is the bare picture with its caption, for the homepage programme monitor.
 */
export function CgiReel({ variant = "list", active: forced, priority = false, sizes = "(max-width: 899px) 100vw, 40vw" }: { variant?: "list" | "monitor"; active?: boolean; priority?: boolean; sizes?: string }) {
  const { t, locale } = useLanguage();
  const { slot, active: attended } = useSlot();
  const active = forced ?? attended;
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [shot, setShot] = useState(0);
  const index = useRef<HTMLDivElement>(null);
  const shots = cgiReel.shots;
  const media = useMemo(() => asset(cgiReel, t("35MM's CGI reel: a can, an arcade and the 35MM mark in metal, made in Blender.", "CGI-reel fra 35MM: en boks, en arkade og 35MM-merket i metall, laget i Blender.")), [t]);
  usePlayhead(video, time => {
    const current = Math.min(shots.length - 1, Math.floor(time / cgiReel.shotSeconds));
    setShot(previous => previous === current ? previous : current);
    index.current?.style.setProperty("--cg-shot", String(current));
    index.current?.style.setProperty("--cg-progress", String((time % cgiReel.shotSeconds) / cgiReel.shotSeconds));
  });
  const current = shots[shot];
  return <figure className={`cg-reel cg-reel-${variant}`}>
    <div className="cg-reel-screen" data-preview-slot={forced === undefined ? slot : undefined}>
      <MotionMedia media={media} active={active} priority={priority} className="cg-media" sizes={sizes} onVideo={setVideo} />
      <span className="cg-reel-count" aria-hidden="true">{pad(shot + 1)} / {pad(shots.length)}</span>
    </div>
    <figcaption className="cg-reel-caption">
      <strong>{cgiStudyTitle(current.study)[locale]}</strong><span>{current.label[locale]}</span>
    </figcaption>
    {variant !== "monitor" && <div className="cg-reel-index" ref={index} role="group" aria-label={t("Shots in the reel", "Bildene i reelen")}>
      {shots.map((item, i) => <button key={i} type="button" aria-pressed={i === shot} style={{ "--i": i } as CSSProperties}
        aria-label={`${cgiStudyTitle(item.study)[locale]}: ${item.label[locale]}`} onClick={() => { setShot(i); seek(video, i * cgiReel.shotSeconds + .02); }}>
        <b aria-hidden="true">{pad(i + 1)}</b><strong aria-hidden="true">{cgiStudyTitle(item.study)[locale]}</strong><em aria-hidden="true">{item.label[locale]}</em><span aria-hidden="true" />
      </button>)}
    </div>}
  </figure>;
}
