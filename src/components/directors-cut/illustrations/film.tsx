"use client";

import { useCallback, useMemo, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { processMedia } from "@/lib/process-media";
import { useLanguage } from "../../language-provider";
import { Illustration, LumaScope, SoundToggle, StageVideo, Waveform, timecode, useFigure, useVideoClock } from "./base";
import "./film.css";

/* Film: one production followed through three tools. Every figure shows the same scene from Pauserommet, the handover
   at the bench (24.1-40.3 s in the film): the storyboard panels are drawn from its shots, the monitor plays its last
   take, and the editor plays the scene exactly as the film cuts it. Cut points and sound are measured on the master
   (scripts/encode-process-media.py). */
const film = processMedia.film;
const SCENE = film.cuts[film.cuts.length - 1];
const FPS = 24;
const TAKE_OFFSET = film.cuts[6]; // the monitor's take is the scene's last shot
const vars = (value: Record<string, string | number>) => value as CSSProperties;

/* ------------------------------------------------------------------ */
/* 01 Before the shoot: the storyboard.                                */
/* ------------------------------------------------------------------ */

function BoardImage({ index }: { index: number }) {
  const { near } = useFigure();
  return <img src={near ? film.boards[index] : undefined} alt="" decoding="async" draggable={false} />;
}

export function ShotPlanIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  const seconds = (from: number, to: number) => `${Math.round(film.cuts[to] - film.cuts[from])} s`;
  const panels = [
    { n: "01", angle: t("Top shot", "Topp"), how: t("Static", "Statisk"), note: t("Waits by the bench.", "Venter ved benken."), time: seconds(0, 1) },
    { n: "02", angle: t("From behind", "Rygg"), how: t("Handheld", "Håndholdt"), note: t("Walks into frame.", "Går inn i bildet."), time: seconds(1, 2) },
    { n: "03", angle: t("Low angle", "Frosk"), how: t("Red light", "Rødt lys"), note: t("Looks down into the lens.", "Ser ned i linsen."), time: seconds(3, 6) },
    { n: "04", angle: t("Top shot", "Topp"), how: t("Static", "Statisk"), note: t("The handover.", "Overleveringen."), time: seconds(6, 7) },
  ];
  return <Illustration ratio="4 / 3" narrow="3 / 4" className="il-film il-film-board" caption={caption} label={t(
    "A storyboard for one scene, four drawn panels: a top shot of a man waiting by a bench, a handheld shot from behind as the other man walks in, a low angle looking up at faces lit red, and the top shot of the handover. Each panel notes angle, movement and length.",
    "En storyboard for én scene, fire tegnede ruter: toppbilde av en mann som venter ved en benk, håndholdt bilde bakfra når den andre kommer inn, froskeperspektiv opp mot ansikter i rødt lys, og toppbildet av overleveringen. Hver rute har vinkel, bevegelse og lengde.")}>
    <div className="ilf-sheet" aria-hidden="true">
      <header className="ilf-sheet-head">
        <span className="il-caps ilf-sheet-kicker">Storyboard</span>
        <span className="ilf-sheet-title">{t("Scene 04 · The handover", "Scene 04 · Overleveringen")}</span>
        <span className="il-mono ilf-sheet-meta">{t("4 shots · 16 s", "4 bilder · 16 s")}</span>
      </header>
      <ol className="ilf-panels">
        {panels.map((panel, index) => <li key={panel.n} className="ilf-panel" style={vars({ "--i": index })}>
          <span className="ilf-panel-frame">
            <BoardImage index={index} />
            <b className="il-mono">{panel.n}</b>
            {index === 0 && <svg className="ilf-pencil" viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><path d="M58 31c9-4 17-10 24-19" /><path d="M76 11.5 82.6 12l-.8 6.2" /></svg>}
            {index === 2 && <svg className="ilf-pencil" viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><path d="M20 9c7 1 13 4 17 9" /><path d="m31.8 17.2 5.4 1.3.2-5.6" /></svg>}
            {index === 2 && <i className="ilf-pencil-note il-caps">{t("Red", "Rødt")}</i>}
          </span>
          <span className="ilf-panel-text">
            <span className="ilf-panel-line"><b className="il-caps">{panel.angle}</b><span>{panel.how}</span><span className="il-mono">{panel.time}</span></span>
            <span className="ilf-panel-note">{panel.note}</span>
          </span>
        </li>)}
      </ol>
    </div>
  </Illustration>;
}

/* ------------------------------------------------------------------ */
/* 02 On set: the camera monitor while the last shot is rolling.       */
/* ------------------------------------------------------------------ */

function Battery() {
  return <svg className="ilf-battery" viewBox="0 0 22 10" aria-hidden="true"><rect x=".5" y=".5" width="18.5" height="9" rx="1.6" fill="none" stroke="currentColor" /><rect x="19.6" y="3" width="1.9" height="4" rx=".6" fill="currentColor" /><rect x="2" y="2" width="12.5" height="6" rx=".7" fill="currentColor" /></svg>;
}

export function OnSetIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="4 / 3" narrow="4 / 5" className="il-film il-film-set" caption={caption} label={t(
    "A camera monitor on set while the last shot of the scene is recorded: the take plays with its frame lines, running timecode, a waveform read from the picture and audio meters, next to the shot list where three shots are done and the fourth is rolling.",
    "En kameramonitor på settet mens scenens siste bilde tas opp: opptaket spilles med rammelinjer, løpende tidskode, en waveform lest fra bildet og lydmålere, ved siden av opptakslisten der tre bilder er ferdige og det fjerde går.")}><OnSetScene /></Illustration>;
}

function OnSetScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const meters = useRef<HTMLDivElement>(null);
  const takeLabel = useRef<HTMLSpanElement>(null);
  const takes = useRef({ last: 0, count: 0 });
  const takeStart = ((1 * 60 + 2) * 60 + 14) * FPS;
  const takeName = t("Take", "Opptak");
  // A camera's clock never runs backwards: each time the take comes round it is the next take, about forty seconds
  // after the last one began. The meters read the film's own soundtrack at the same moment.
  const paint = useCallback((time: number, element: HTMLVideoElement) => {
    const state = takes.current;
    if (time + .25 < state.last) { state.count += 1; if (takeLabel.current) takeLabel.current.textContent = `${takeName} ${3 + state.count}`; }
    state.last = time;
    const length = element.duration || film.take.duration;
    if (clock.current) clock.current.textContent = timecode(takeStart / FPS + state.count * (length + 36) + time, FPS);
    const at = Math.min(film.peaks.length - 1, Math.floor((TAKE_OFFSET + time) * 50));
    const level = film.peaks[at] / 100, next = film.peaks[Math.min(film.peaks.length - 1, at + 3)] / 100;
    meters.current?.style.setProperty("--l", level.toFixed(3));
    meters.current?.style.setProperty("--r", (level * .7 + next * .3).toFixed(3));
  }, [takeStart, takeName]);
  useVideoClock(video, paint);
  const rows = [
    { n: "01", name: t("Top shot", "Topp"), state: "done" },
    { n: "02", name: t("From behind", "Rygg"), state: "done" },
    { n: "03", name: t("Low angle", "Frosk"), state: "done" },
    { n: "04", name: t("Top shot", "Topp"), state: "now" },
  ];
  return <>
    <div className="ilf-monitor" aria-hidden="true">
      <i className="ilf-tally" />
      <span className="ilf-knobs" aria-hidden="true"><i /><i /><i /></span>
      <div className="ilf-screen">
        <StageVideo videoRef={video} src={film.take.src} poster={film.take.poster} className="ilf-feed" />
        <div className="ilf-osd ilf-osd-top il-mono">
          <span className="ilf-rec"><i />REC</span>
          <span ref={clock} className="ilf-tc">{timecode(takeStart / FPS, FPS)}</span>
          <span className="ilf-dim">A004_C012</span>
          <span className="ilf-dim ilf-wide">23.98p</span>
          <span className="ilf-end"><span className="ilf-wide">ISO 800 · 1/48 · 5600K</span><Battery /></span>
        </div>
        <span className="ilf-lines" aria-hidden="true"><i /><i /><i /><i /><b /></span>
        <div className="ilf-scopebox"><span className="ilf-grat" /><LumaScope video={video} /></div>
        <div ref={meters} className="ilf-meters" aria-hidden="true"><i /><i /></div>
        <div className="ilf-osd ilf-osd-bottom il-mono"><span>2.39:1</span><span className="ilf-dim">LUT Rec709</span><span className="ilf-end ilf-dim ilf-wide">A-CAM</span></div>
      </div>
    </div>
    <div className="ilf-shots" aria-hidden="true">
      <div className="ilf-shots-head"><span className="il-caps">{t("Shot list", "Opptaksliste")}</span><span className="il-mono ilf-dim">{t("Scene 04", "Scene 04")}</span></div>
      {rows.map(row => <div key={row.n} className="ilf-shot" data-state={row.state}>
        <span className="il-mono">{row.n}</span><b className="il-caps">{row.name}</b>
        <span className="ilf-shot-state">{row.state === "done" ? <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 5 8.8 9.6 3.4" /></svg> : <span className="il-mono"><i /><span ref={takeLabel}>{takeName} 3</span></span>}</span>
      </div>)}
    </div>
  </>;
}

/* ------------------------------------------------------------------ */
/* 03 In the edit: the scene, cut, playing in the editor.              */
/* ------------------------------------------------------------------ */

const CLIPS = [
  { name: "01 TOPP", take: "T2" }, { name: "02 RYGG", take: "T1" }, { name: "INNKLIPP", take: "T1" },
  { name: "03 FROSK", take: "T3" }, { name: "03 FROSK", take: "T4" }, { name: "03 FROSK", take: "T3" }, { name: "04 TOPP", take: "T3" },
];
const pct = (seconds: number) => `${(seconds / SCENE * 100).toFixed(3)}%`;

export function EditIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="4 / 3" narrow="3 / 4" className="il-film il-film-edit" caption={caption} label={t(
    "An editor with the scene cut together: the program monitor plays it, the timeline below shows its seven clips with their thumbnails and the real soundtrack, and the playhead moves across the cuts. Review comments from the client are pinned to moments in the cut.",
    "Et klippeprogram med scenen klippet sammen: programmonitoren spiller den, tidslinjen under viser de sju klippene med miniatyrbilder og det ekte lydsporet, og spillehodet går over klippene. Kommentarer fra gjennomsynet er festet til øyeblikk i klippen.")}><EditScene /></Illustration>;
}

function EditScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const clockA = useRef<HTMLSpanElement>(null);
  const clockB = useRef<HTMLSpanElement>(null);
  const comments = useMemo(() => [
    { at: 2.2, who: t("You", "Dere"), text: t("Hold the top shot until he turns.", "Hold toppbildet til han snur seg.") },
    { at: 8.1, who: t("You", "Dere"), text: t("The red light works. Keep it.", "Det røde lyset sitter. Behold det.") },
    { at: 12.8, who: "35mm", text: t("Cut out on the handover in v3.", "Kutter ut på overleveringen i v3.") },
  ], [t]);
  const paint = useCallback((time: number) => {
    const root = timeline.current?.closest<HTMLElement>(".ilf-editor"); if (!root) return;
    root.style.setProperty("--p", (time / SCENE).toFixed(5));
    const text = timecode(time, FPS);
    if (clockA.current) clockA.current.textContent = text;
    if (clockB.current) clockB.current.textContent = text;
    const clip = String(Math.max(0, film.cuts.findLastIndex(cut => cut <= time)));
    if (root.dataset.clip !== clip) root.dataset.clip = clip;
    const note = String(comments.findIndex(comment => Math.abs(comment.at - time) < 1.6));
    if (root.dataset.note !== note) root.dataset.note = note;
  }, [comments]);
  useVideoClock(video, paint);
  // The timeline is the scrubber: press and drag to move through the cut.
  function scrub(event: ReactPointerEvent<HTMLDivElement>) {
    const element = video.current; const lane = event.currentTarget;
    if (!element || (event.type === "pointermove" && !lane.hasPointerCapture(event.pointerId))) return;
    if (event.type === "pointerdown") lane.setPointerCapture(event.pointerId);
    const box = (lane.querySelector(".ilf-ruler") ?? lane).getBoundingClientRect(); const fraction = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    element.currentTime = fraction * Math.min(SCENE, element.duration || SCENE);
    paint(element.currentTime);
  }
  const ticks = Array.from({ length: Math.floor(SCENE) + 1 }, (_, second) => second);
  return <>
    <div className="ilf-editor il-window" data-clip="0" data-note="-1">
      <div className="il-titlebar" aria-hidden="true"><span className="il-lights"><i /><i /><i /></span><span>{t("Scene 04 — Edit v2", "Scene 04 — Klipp v2")}</span><span className="il-mono ilf-end">24 fps</span></div>
      <div className="ilf-top">
        <div className="ilf-viewer">
          <div className="ilf-panelbar" aria-hidden="true"><span className="il-caps">Program</span><span ref={clockA} className="il-mono ilf-tc">{timecode(0, FPS)}</span></div>
          <div className="ilf-picture">
            <StageVideo videoRef={video} src={film.scene.src} poster={film.scene.poster} className="ilf-program" />
            <SoundToggle video={video} className="ilf-sound" label={{ on: t("Hear the edit", "Hør klippen"), off: t("Mute the edit", "Slå av lyden") }} />
          </div>
        </div>
        <aside className="ilf-review" aria-hidden="true">
          <div className="ilf-panelbar"><span className="il-caps">{t("Review", "Gjennomsyn")}</span><span className="ilf-chip">{t("Draft 2", "Utkast 2")}</span></div>
          <ol className="ilf-notes">
            {comments.map((comment, index) => <li key={comment.at} className="ilf-note" data-index={index}>
              <span className="ilf-note-head"><b className="ilf-avatar" data-studio={comment.who === "35mm"}>{comment.who === "35mm" ? "35" : comment.who.slice(0, 1)}</b><span>{comment.who}</span><span className="il-mono ilf-note-time">{timecode(comment.at, FPS).slice(3, 8)}</span></span>
              <span className="ilf-note-text">{comment.text}</span>
            </li>)}
          </ol>
          <span className="ilf-approve">{t("Approve draft", "Godkjenn utkast")}</span>
        </aside>
      </div>
      <div ref={timeline} className="ilf-timeline" aria-hidden="true">
        <div className="ilf-panelbar ilf-timebar"><span ref={clockB} className="il-mono ilf-bigtc">{timecode(0, FPS)}</span><span className="il-caps">{t("Scene 04", "Scene 04")}</span><span className="il-mono ilf-end ilf-dim">{timecode(SCENE, FPS)}</span></div>
        <div className="ilf-tracks" onPointerDown={scrub} onPointerMove={scrub} aria-hidden="true">
          <div className="ilf-ruler">
            {ticks.map(second => <i key={second} style={{ left: pct(second) }} data-major={second % 2 === 0} />)}
            {ticks.filter(second => second % 4 === 0).map(second => <span key={second} className="il-mono" style={{ left: pct(second) }}>{timecode(second, FPS).slice(3, 8)}</span>)}
            {comments.map(comment => <b key={comment.at} className="ilf-marker" style={{ left: pct(comment.at) }} />)}
          </div>
          <div className="ilf-track" data-kind="video">
            <span className="ilf-head il-mono">V1</span>
            <div className="ilf-lane">
              {CLIPS.map((clip, index) => <span key={index} className="ilf-clip" data-index={index} style={vars({ left: pct(film.cuts[index]), width: pct(film.cuts[index + 1] - film.cuts[index]), "--tile": index })}>
                <i className="ilf-thumb" style={{ backgroundImage: `url(${film.clips.src})` }} /><span className="ilf-clip-name">{clip.name}<em>{clip.take}</em></span>
              </span>)}
            </div>
          </div>
          <div className="ilf-track" data-kind="audio">
            <span className="ilf-head il-mono">A1</span>
            <div className="ilf-lane"><span className="ilf-clip ilf-audio" style={{ left: 0, width: "100%" }}><Waveform peaks={film.peaks} /><span className="ilf-clip-name">{t("Music + sound", "Musikk + lyd")}</span></span></div>
          </div>
          <div className="ilf-playhead"><i /></div>
        </div>
      </div>
      <div className="ilf-toast" aria-hidden="true">{comments.map((comment, index) => <span key={comment.at} className="ilf-toast-item" data-index={index}>
        <b className="ilf-avatar" data-studio={comment.who === "35mm"}>{comment.who === "35mm" ? "35" : comment.who.slice(0, 1)}</b>
        <span><span className="il-mono">{timecode(comment.at, FPS).slice(3, 8)}</span> {comment.text}</span>
      </span>)}</div>
    </div>
  </>;
}
