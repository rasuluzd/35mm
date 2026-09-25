"use client";

import { useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { cgiReel, cgiStages, cgiStudyTitle, stageAt, type CgiMedia, type CgiStudy } from "@/lib/cgi";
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
 * "hero" and "chapter" carry an index of the shots (it fills as each shot plays and jumps to one when pressed);
 * "monitor" is the bare picture with its caption, for the homepage programme monitor.
 */
export function CgiReel({ variant = "hero", active: forced, priority = false, sizes = "(max-width: 899px) 100vw, 40vw" }: { variant?: "hero" | "chapter" | "monitor"; active?: boolean; priority?: boolean; sizes?: string }) {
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
        <span aria-hidden="true" />
      </button>)}
    </div>}
  </figure>;
}

// The model stage straddles the loop point (7.2 s to 8 s, then 0 to 2.2 s), so its line keeps filling across it.
const LOOP = 8;
function stageProgress(time: number) {
  const stage = stageAt(time);
  if (stage === 0) { const tail = LOOP - 173 / 24; return (time >= cgiStages[1].from ? time - 173 / 24 : time + tail) / (tail + cgiStages[1].from); }
  const end = stage === 1 ? cgiStages[2].from : 173 / 24;
  return (time - cgiStages[stage].from) / (end - cgiStages[stage].from);
}

/** One study: its breakdown loop cuts model → light → final, the stage buttons follow it and jump to a stage. */
export function CgiStudyCase({ study, index, count }: { study: CgiStudy; index: number; count: number }) {
  const { t, locale } = useLanguage();
  const { slot, active } = useSlot();
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [stage, setStage] = useState(0);
  const stages = useRef<HTMLDivElement>(null);
  const title = study.title[locale];
  const media = useMemo(() => asset(study.media, t(`${study.title.en} study, from wireframe to the finished render.`, `Studien ${study.title.nb}, fra wireframe til ferdig render.`)), [study, t]);
  usePlayhead(video, time => {
    const current = stageAt(time);
    setStage(previous => previous === current ? previous : current);
    stages.current?.style.setProperty("--cg-progress", String(Math.max(0, Math.min(1, stageProgress(time)))));
  });
  return <article className="cg-study" data-study={study.id} aria-labelledby={`cg-${study.id}`}>
    <div className="cg-study-media">
      <div className="cg-study-screen" data-preview-slot={slot}>
        <MotionMedia media={media} active={active} className="cg-media" sizes="(max-width: 899px) 100vw, 44vw" onVideo={setVideo} />
        <span className="cg-study-count" aria-hidden="true">{pad(index + 1)} / {pad(count)}</span>
        <div className="cg-stages" ref={stages} role="group" aria-label={t(`Stages of the ${study.title.en} study`, `Trinn i studien ${study.title.nb}`)}>
          {cgiStages.map((item, i) => <button key={item.id} type="button" aria-pressed={stage === i} onClick={() => { setStage(i); seek(video, item.from + .02); }}>{item.title[locale]}</button>)}
        </div>
      </div>
      <p className="cg-stage-note"><b>{cgiStages[stage].title[locale]}</b> {cgiStages[stage].note[locale]}</p>
    </div>
    <div className="cg-study-copy">
      <p className="cg-study-number" aria-hidden="true">{pad(index + 1)}</p>
      <h3 id={`cg-${study.id}`}>{title}</h3>
      <p className="cg-study-lead">{study.lead[locale]}</p>
      <p>{study.body[locale]}</p>
      <dl className="cg-build">{study.build.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.text[locale]}</dd></div>)}</dl>
      <p className="cg-uses"><span>{t("Used for", "Brukes til")}</span>{study.uses[locale]}</p>
    </div>
  </article>;
}
