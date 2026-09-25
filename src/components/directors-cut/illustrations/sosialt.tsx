"use client";

import { useCallback, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { processMedia } from "@/lib/process-media";
import { useLanguage } from "../../language-provider";
import { Illustration, SoundToggle, StageVideo, Waveform, timecode, useVideoClock } from "./base";
import "./sosialt.css";

/* Sosialt: one short-form film followed through three tools, all Svarte hansker (the 18-second vertical film).
   The plan fills a week from one shoot day, the phone plays the film under a short-video interface with its safe area
   measured, and the editor plays the real cut: nine clips at their real lengths, the poster at the end, the real sound. */
const media = processMedia.sosialt;
const CUTS = media.cuts;
const TOTAL = CUTS[CUTS.length - 1];
const vars = (value: Record<string, string | number>) => value as CSSProperties;
const tile = (index: number, count: number) => ({ backgroundImage: `url(${media.clips.src})`, backgroundSize: `${count * 100}% 100%`, backgroundPosition: `${index / (count - 1) * 100}% 0` });
const cover = (index: number) => ({ backgroundImage: `url(${media.posts.src})`, backgroundSize: "300% 100%", backgroundPosition: `${index * 50}% 50%` });

/* ------------------------------------------------------------------ */
/* 01 Channel and rhythm: one shoot day, a week of posts.              */
/* ------------------------------------------------------------------ */

export function CalendarIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  const days = [t("Mon", "Man"), t("Tue", "Tir"), t("Wed", "Ons"), t("Thu", "Tor"), t("Fri", "Fre"), t("Sat", "Lør"), t("Sun", "Søn")];
  const posts = [
    { day: 2, time: "12:00", format: "Feed", ratio: "4:5", tile: 0, note: t("The finished burger", "Den ferdige burgeren") },
    { day: 4, time: "18:00", format: "Reels", ratio: "9:16", tile: 1, note: t("The 18-second edit", "Klippet på 18 sekunder") },
    { day: 6, time: "10:00", format: "Stories", ratio: "9:16", tile: 2, note: t("Behind the counter", "Bak disken") },
  ];
  const takes = [1, 2, 5];
  return <Illustration ratio="4 / 3" narrow="4 / 5" className="il-sosialt il-sosialt-cal" caption={caption} label={t(
    "A content plan for one week: a shoot day on Monday, 09 to 16, gives three scheduled posts from the same material, a feed post on Wednesday at 12:00, a reel on Friday at 18:00 and a story on Sunday at 10:00.",
    "En innholdsplan for én uke: en opptaksdag mandag, 09–16, gir tre planlagte publiseringer fra det samme materialet, et feed-innlegg onsdag 12:00, en reel fredag 18:00 og en story søndag 10:00.")}>
    <div className="ils-planner il-window" aria-hidden="true">
      <div className="il-titlebar"><span className="il-lights"><i /><i /><i /></span><span>{t("Content plan", "Innholdsplan")}</span></div>
      <div className="ils-planner-head">
        <b className="il-caps">{t("Week 39", "Uke 39")}</b><span className="il-mono">{t("21–27 Sep", "21.–27. sep")}</span>
        <span className="ils-seg"><b>{t("Week", "Uke")}</b><span>{t("Month", "Måned")}</span></span>
      </div>
      {/* Wide: the week as a grid. */}
      <div className="ils-week">
        {days.map((day, index) => <div key={day} className="ils-day" data-weekend={index > 4} style={vars({ "--d": index })}><span className="il-caps">{day}</span><span className="il-mono">{21 + index}</span></div>)}
        <div className="ils-shoot" style={vars({ "--d": 0 })}>
          <span className="ils-shoot-head"><i />{t("Shoot", "Opptak")}</span>
          <span className="il-mono">09–16</span>
          <span className="ils-takes">{takes.map(index => <i key={index} style={tile(index, 9)} />)}</span>
        </div>
        {posts.map((post, index) => <div key={post.day} className="ils-post" style={vars({ "--d": post.day, "--n": index })}>
          <span className="il-mono ils-post-time">{post.time}</span>
          <span className="ils-post-cover" data-feed={post.ratio === "4:5"} style={cover(post.tile)} />
          <span className="ils-post-meta"><b className="il-caps">{post.format}</b><span className="il-mono">{post.ratio}</span></span>
        </div>)}
        <svg className="ils-links" viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 60 H650 M250 60 V20 M450 60 V20 M650 60 V20" /></svg>
      </div>
      {/* Phone column: the same week as an agenda. */}
      <ol className="ils-agenda">
        <li className="ils-row" data-kind="shoot">
          <span className="ils-date"><b className="il-caps">{days[0]}</b><span className="il-mono">21</span></span>
          <span className="ils-row-text"><b><i className="ils-dot" />{t("Shoot", "Opptak")} <span className="il-mono">09–16</span></b><span>{t("Kitchen · three set-ups", "Kjøkken · tre oppsett")}</span></span>
          <span className="ils-takes">{takes.map(index => <i key={index} style={tile(index, 9)} />)}</span>
        </li>
        {posts.map(post => <li key={post.day} className="ils-row">
          <span className="ils-date"><b className="il-caps">{days[post.day]}</b><span className="il-mono">{21 + post.day}</span></span>
          <span className="ils-row-text"><b><span className="il-mono">{post.time}</span> {post.format} <span className="il-mono ils-ratio">{post.ratio}</span></b><span>{post.note}</span></span>
          <span className="ils-post-cover" data-feed={post.ratio === "4:5"} style={cover(post.tile)} />
        </li>)}
      </ol>
      <div className="ils-toast"><span className="ils-ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4 6.8 11 12 5.4" /></svg></span><span><b>{t("3 posts scheduled", "3 publiseringer planlagt")}</b><span>{t("from one shoot day", "fra én opptaksdag")}</span></span></div>
    </div>
  </Illustration>;
}

/* ------------------------------------------------------------------ */
/* 02 Framed for the format: the film in the phone, safe area measured.*/
/* ------------------------------------------------------------------ */

const glyph = {
  heart: "M12 20s-7.2-4.3-7.2-9.8A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.2 2.8C19.2 15.7 12 20 12 20Z",
  comment: "M20 11.6c0 3.9-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4.4 19.4l1.3-3.5A6.6 6.6 0 0 1 4 11.6c0-3.9 3.6-7 8-7s8 3.1 8 7Z",
  send: "M20.5 3.5 3.5 10.4l6.6 2.4 2.4 6.7 8-16ZM10.1 12.8l4.8-4.6",
  save: "M6.5 4h11v16l-5.5-4-5.5 4Z",
  home: "M4.5 10.8 12 4.5l7.5 6.3v8.7h-5v-5.6h-5v5.6h-5Z",
  search: "M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6ZM15.8 15.8l4 4",
  plus: "M5 5h14v14H5ZM12 8.8v6.4M8.8 12h6.4",
  reels: "M4.5 4.5h15v15h-15ZM10.4 9.2l4.6 2.8-4.6 2.8Z",
  camera: "M3.5 7.5h4l1.6-2.2h5.8l1.6 2.2h4v11.5h-17ZM12 16.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z",
};
function Glyph({ d }: { d: string }) { return <svg className="ils-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>; }

export function SafeZoneIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="4 / 3" narrow="4 / 5" className="il-sosialt il-sosialt-safe" caption={caption} label={t(
    "A phone playing the vertical film under a short-video interface. A dashed frame marks the safe area: the burger and any text stay clear of the platform's top bar, buttons, caption and menu.",
    "En telefon som spiller den stående filmen under grensesnittet til en kortvideo-app. En stiplet ramme markerer den trygge sonen: burgeren og eventuell tekst holdes unna plattformens toppfelt, knapper, tekst og meny.")}><SafeZoneScene /></Illustration>;
}

function SafeZoneScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLElement>(null);
  useVideoClock(video, (time, element) => { progress.current?.style.setProperty("--p", String(time / (element.duration || TOTAL))); });
  return <div className="ils-safe" aria-hidden="true"><div className="ils-device">
    <div className="ils-phone">
      <i className="ils-key" data-key="action" /><i className="ils-key" data-key="up" /><i className="ils-key" data-key="down" /><i className="ils-key" data-key="power" />
      <div className="ils-screen">
        <StageVideo videoRef={video} src={media.reel.src} poster={media.reel.poster} className="ils-video" />
        <div className="ils-shade" />
        <div className="ils-status"><span className="il-mono">9:41</span><i className="ils-island" /><span className="ils-status-icons"><i className="ils-signal"><b /><b /><b /><b /></i><i className="ils-battery" /></span></div>
        <div className="ils-tabs"><span>{t("Following", "Følger")}</span><b>{t("For you", "For deg")}</b><Glyph d={glyph.camera} /></div>
        <div className="ils-rail">
          {/* No counts: the figure shows where the buttons sit, not how a post performed. */}
          <span><Glyph d={glyph.heart} /><i /></span><span><Glyph d={glyph.comment} /><i /></span><span><Glyph d={glyph.send} /><i /></span><span><Glyph d={glyph.save} /></span>
        </div>
        <div className="ils-meta"><span className="ils-user"><i className="ils-avatar" /><b>{t("yourbrand", "dinbedrift")}</b><em>{t("Follow", "Følg")}</em></span><span className="ils-line">{t("Black gloves, one burger, 18 seconds.", "Svarte hansker, én burger, 18 sekunder.")}</span><span className="ils-soundrow"><i />{t("Original sound", "Original lyd")}</span></div>
        <i ref={progress} className="ils-progress" />
        <div className="ils-nav"><Glyph d={glyph.home} /><Glyph d={glyph.search} /><Glyph d={glyph.plus} /><Glyph d={glyph.reels} /><i className="ils-me" /></div>
        <span className="ils-zone" aria-hidden="true"><i /><i /><i /><i /></span>
      </div>
    </div>
    {/* The measure sits beside the screen and shares its height, so every mark lines up with the interface it names. */}
    <div className="ils-measure">
      <div className="ils-dim"><b className="il-caps">9:16</b><span className="il-mono">1080 × 1920</span></div>
      <div className="ils-ruler"><i data-part="ui" /><i data-part="safe" /><i data-part="ui-low" /></div>
      <div className="ils-note" data-part="ui"><b className="il-caps">{t("Platform UI", "Plattformens UI")}</b><span>{t("Status bar, tabs", "Statuslinje og faner")}</span></div>
      <div className="ils-note" data-part="safe"><b className="il-caps">{t("Safe zone", "Trygg sone")}</b><span>{t("Product and text here", "Produkt og tekst her")}</span></div>
      <div className="ils-note" data-part="ui-low"><b className="il-caps">{t("Platform UI", "Plattformens UI")}</b><span>{t("Caption, buttons, menu", "Tekst, knapper og meny")}</span></div>
    </div>
  </div></div>;
}

/* ------------------------------------------------------------------ */
/* 03 Edits and the next shoot: the vertical cut, playing.             */
/* ------------------------------------------------------------------ */

export function VerticalEditIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="4 / 3" narrow="3 / 4" className="il-sosialt il-sosialt-edit" caption={caption} label={t(
    "A vertical edit playing: the 9:16 preview, a timeline with the film's nine clips at their real lengths and the poster at the end, the real soundtrack, and a card for the next shoot with a date and a checklist.",
    "En stående klipp som spilles: forhåndsvisning i 9:16, en tidslinje med filmens ni klipp i ekte lengder og plakaten til slutt, det ekte lydsporet, og et kort for neste opptak med dato og sjekkliste.")}><VerticalEditScene /></Illustration>;
}

function VerticalEditScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const paint = useCallback((time: number) => {
    const element = root.current; if (!element) return;
    element.style.setProperty("--p", (time / TOTAL).toFixed(5));
    if (clock.current) clock.current.textContent = timecode(time);
    const clip = Math.max(0, CUTS.findLastIndex(cut => cut <= time));
    if (element.dataset.clip !== String(clip)) { element.dataset.clip = String(clip); if (counter.current) counter.current.textContent = String(clip + 1); }
  }, []);
  useVideoClock(video, paint);
  function scrub(event: ReactPointerEvent<HTMLDivElement>) {
    const element = video.current; const lane = event.currentTarget;
    if (!element || (event.type === "pointermove" && !lane.hasPointerCapture(event.pointerId))) return;
    if (event.type === "pointerdown") lane.setPointerCapture(event.pointerId);
    const box = (lane.querySelector(".ils-scale") ?? lane).getBoundingClientRect();
    element.currentTime = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * Math.min(TOTAL, element.duration || TOTAL);
    paint(element.currentTime);
  }
  const clips = CUTS.slice(0, -1).map((start, index) => ({ start, end: CUTS[index + 1], name: index === CUTS.length - 2 ? t("poster.png", "plakat.png") : `C${String(index + 1).padStart(2, "0")}` }));
  const checks = [t("Ideas picked", "Idéer valgt"), t("Products ready", "Produkter klare"), t("Location confirmed", "Sted bekreftet")];
  // One edit, the three placements in the week's plan.
  const exportsList = [{ name: "Reels", spec: "9:16 · 0:18", done: true }, { name: "Stories", spec: "9:16 · 0:15", done: true }, { name: "Feed", spec: "4:5 · 0:15", done: false }];
  return <div ref={root} className="ils-editor il-window" data-clip="0">
    <div className="il-titlebar" aria-hidden="true"><span className="il-lights"><i /><i /><i /></span><span>{t("Edit", "Klipp")}</span><span className="il-mono ils-file">svarte_hansker_9x16_v4</span></div>
    <div className="ils-work">
      <div className="ils-preview">
        <StageVideo videoRef={video} src={media.reel.src} poster={media.reel.poster} className="ils-preview-video" />
        <span className="ils-guides" aria-hidden="true" />
        <SoundToggle video={video} className="ils-sound" label={{ on: t("Hear the edit", "Hør klippen"), off: t("Mute the edit", "Slå av lyden") }} />
      </div>
      <div className="ils-side" aria-hidden="true">
        <div className="ils-inspect">
          <span ref={clock} className="il-mono ils-tc">{timecode(0)}</span>
          <span className="il-mono ils-count">{t("Clip", "Klipp")} <span ref={counter}>1</span> / {clips.length}</span>
          <span className="ils-chips"><span>9:16</span><span>25 fps</span><span>0:18</span></span>
        </div>
        <div className="ils-exports">
          <span className="il-caps">{t("Export", "Eksport")}</span>
          {exportsList.map(item => <span key={item.name} className="ils-export" data-done={item.done}><b>{item.name}</b><span className="il-mono">{item.spec}</span>{item.done ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4 6.8 11 12 5.4" /></svg> : <i />}</span>)}
        </div>
        <div className="ils-next">
          <span className="ils-next-head"><b className="il-caps">{t("Next shoot", "Neste opptak")}</b><span className="il-mono">2/3</span></span>
          <b className="ils-next-date">{t("Mon 28 Sep", "Man 28. sep")}<span className="il-mono">09–16</span></b>
          <span className="ils-checks">{checks.map((check, index) => <span key={check} data-done={index < 2}><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4 6.8 11 12 5.4" /></svg></i>{check}</span>)}</span>
        </div>
      </div>
    </div>
    <div className="ils-timeline" onPointerDown={scrub} onPointerMove={scrub} aria-hidden="true">
      <span className="ils-heads il-mono"><span>V1</span><span>A1</span></span>
      <div className="ils-lanes">
        <div className="ils-scale">{[0, 4, 8, 12, 16].map(second => <span key={second} className="il-mono" style={{ left: `${second / TOTAL * 100}%` }}>00:{String(second).padStart(2, "0")}</span>)}</div>
        <div className="ils-track">{clips.map((clip, index) => <span key={index} className="ils-clip" data-index={index} data-graphic={index === clips.length - 1} style={vars({ left: `${clip.start / TOTAL * 100}%`, width: `${(clip.end - clip.start) / TOTAL * 100}%` })}>
          <i style={tile(index, 9)} /><b className="il-mono">{clip.name}</b>
        </span>)}</div>
        <div className="ils-track ils-audio"><Waveform peaks={media.peaks} /></div>
        <div className="ils-playhead"><i /></div>
      </div>
    </div>
  </div>;
}
