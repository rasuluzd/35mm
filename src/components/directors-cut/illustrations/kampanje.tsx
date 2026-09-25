"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { processMedia } from "@/lib/process-media";
import { useLanguage } from "../../language-provider";
import { Illustration, LiveCrop, StageVideo, timecode, useFigure, useVideoClock } from "./base";
import "./kampanje.css";

/* Kampanje: one campaign followed through three tools, all with Overhand's own footage. The brief's message is the line
   printed on the garment, and the key visual is the push-in on that print; the versions are live reframes of one
   open-gate take; the delivery is the set of files that campaign needs. */
const media = processMedia.kampanje;
const vars = (value: Record<string, string | number>) => value as CSSProperties;
const OPEN_GATE = media.master.width / media.master.height;
const OUTPUTS = [
  { id: "wide", ratio: "16:9", size: "1920×1080", crop: { x: 0, y: (1 - OPEN_GATE / (16 / 9)) / 2, w: 1, h: OPEN_GATE / (16 / 9) } },
  { id: "feed", ratio: "4:5", size: "1080×1350", crop: { x: (1 - .8 / OPEN_GATE) / 2, y: 0, w: .8 / OPEN_GATE, h: 1 } },
  { id: "story", ratio: "9:16", size: "1080×1920", crop: { x: (1 - .5625 / OPEN_GATE) / 2, y: 0, w: .5625 / OPEN_GATE, h: 1 } },
];

/* ------------------------------------------------------------------ */
/* 01 The message: the brief and the key visual it becomes.           */
/* ------------------------------------------------------------------ */

export function BriefIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="16 / 10" narrow="3 / 4" className="il-kampanje il-kampanje-brief" caption={caption} label={t(
    "A campaign brief with goal, audience, message, placements and deliverables. The message is the line printed on the garment, and the key visual next to it is a slow push-in on that print, in 4:5.",
    "En kampanjebrief med mål, målgruppe, budskap, flater og leveranser. Budskapet er linjen som står på plagget, og hovedbildet ved siden av er en rolig inntoning mot det trykket, i 4:5.")}><BriefScene /></Illustration>;
}

function BriefScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const rows = [
    { key: "goal", label: t("Goal", "Mål"), value: t("Show the garment in use, not on a rack.", "Vise plagget i bruk, ikke på et stativ.") },
    { key: "audience", label: t("Audience", "Målgruppe"), value: t("People who train combat sports.", "Folk som trener kampsport.") },
    { key: "message", label: t("Message", "Budskap"), value: "Heavy hands only." },
    { key: "placements", label: t("Placements", "Flater"), chips: ["16:9", "4:5", "9:16", t("Stills", "Stills")] },
    { key: "deliver", label: t("Deliverables", "Leveranser"), value: t("Main film 0:30, two cutdowns, stills", "Hovedfilm 0:30, to kortversjoner, stills") },
  ];
  return <>
    <div className="ilk-doc il-window" aria-hidden="true">
      <div className="il-titlebar"><span className="il-lights"><i /><i /><i /></span><span>Brief</span><span className="ilk-end">{t("Shared", "Delt")} · 35mm</span></div>
      <div className="ilk-doc-body">
        <span className="ilk-kicker il-caps">{t("Campaign", "Kampanje")}</span>
        <h4 className="ilk-title">{t("Launch — training apparel", "Lansering — treningsklær")}</h4>
        <dl className="ilk-props">{rows.map(row => <div key={row.key} className="ilk-prop" data-key={row.key}>
          <dt>{row.label}</dt>
          <dd>{row.chips ? row.chips.map(chip => <span key={chip} className="ilk-chip">{chip}</span>) : row.key === "message" ? <mark>{row.value}</mark> : row.value}</dd>
        </div>)}</dl>
      </div>
    </div>
    <figure className="ilk-kv" aria-hidden="true">
      <div className="ilk-kv-bar"><span className="il-caps">{t("Key visual", "Hovedbilde")}</span><span className="il-mono">4:5 · 1080×1350</span></div>
      <div className="ilk-kv-picture">
        <StageVideo videoRef={video} src={media.keyvisual.src} poster={media.keyvisual.poster} className="ilk-kv-video" />
        {/* The key visual as a selected layer: the whole picture carries the message. */}
        <span className="ilk-select"><b className="il-caps">{t("Message", "Budskap")}</b><i /><i /><i /><i /></span>
      </div>
      <figcaption className="ilk-kv-note">{t("The message is already on the garment.", "Budskapet står allerede på plagget.")}</figcaption>
    </figure>
  </>;
}

/* ------------------------------------------------------------------ */
/* 02 Shoot and versions: one open-gate take, every placement framed.  */
/* ------------------------------------------------------------------ */

export function FormatsIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="16 / 10" narrow="4 / 5" className="il-kampanje il-kampanje-formats" caption={caption} label={t(
    "A camera monitor recording one open-gate take with frame lines for 16:9, 4:5 and 9:16, and the three versions cut from that same take, playing side by side: 1920×1080, 1080×1350 and 1080×1920.",
    "En kameramonitor som tar opp ett opptak i full sensor med rammelinjer for 16:9, 4:5 og 9:16, og de tre versjonene hentet ut av det samme opptaket, spilt side om side: 1920×1080, 1080×1350 og 1080×1920.")}><FormatsScene /></Illustration>;
}

function FormatsScene() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const takes = useRef({ last: 0, count: 0 });
  const start = ((2 * 60 + 41) * 60 + 5) * 24;
  // The camera's clock keeps running across takes; the loop is the next take, not a rewind.
  useVideoClock(video, (time, element) => {
    const state = takes.current;
    if (time + .25 < state.last) state.count += 1;
    state.last = time;
    if (clock.current) clock.current.textContent = timecode(start / 24 + state.count * ((element.duration || media.master.duration) + 29) + time, 24);
  });
  const wide = OUTPUTS[0].crop, feed = OUTPUTS[1].crop, story = OUTPUTS[2].crop;
  return <>
    <div className="ilk-monitor" aria-hidden="true">
      <i className="ilk-tally" />
      <div className="ilk-screen" style={vars({ "--gate": OPEN_GATE })}>
        <StageVideo videoRef={video} src={media.master.src} poster={media.master.poster} className="ilk-feed" />
        <span className="ilk-guide" data-id="wide" style={vars({ top: `${wide.y * 100}%`, bottom: `${wide.y * 100}%` })}><b>16:9</b></span>
        <span className="ilk-guide" data-id="feed" style={vars({ left: `${feed.x * 100}%`, right: `${feed.x * 100}%` })}><b>4:5</b></span>
        <span className="ilk-guide" data-id="story" style={vars({ left: `${story.x * 100}%`, right: `${story.x * 100}%` })}><b>9:16</b></span>
        <i className="ilk-cross" />
        <div className="ilk-osd il-mono"><span className="ilk-rec"><i />REC</span><span ref={clock} className="ilk-tc">{timecode(start / 24, 24)}</span><span className="ilk-dim">{t("A-cam", "A-kam")}</span><span className="ilk-end ilk-dim">{t("Open gate", "Full sensor")} 1.44:1</span></div>
      </div>
    </div>
    <div className="ilk-versions" aria-hidden="true">
      <div className="ilk-versions-head"><span className="il-caps">{t("Versions", "Versjoner")}</span><span className="il-mono">{t("1 take · 3 formats", "1 opptak · 3 formater")}</span></div>
      <div className="ilk-outs">
        {OUTPUTS.map(output => <figure key={output.id} className="ilk-out" data-id={output.id}>
          <LiveCrop video={video} poster={media.master.poster} crop={output.crop} className="ilk-out-picture" />
          <figcaption><b>{output.ratio}</b><span className="il-mono">{output.size}</span></figcaption>
        </figure>)}
      </div>
    </div>
  </>;
}

/* ------------------------------------------------------------------ */
/* 03 Delivery: every agreed file, exported and handed over in turn.   */
/* ------------------------------------------------------------------ */

export function DeliveryIllustration({ caption }: { caption?: string }) {
  const { t } = useLanguage();
  return <Illustration ratio="16 / 10" narrow="4 / 5" className="il-kampanje il-kampanje-delivery" caption={caption} label={t(
    "A delivery for the launch: the main film in 16:9 as ProRes, two cutdowns in 4:5 and 9:16, and twelve stills, each with its size, uploaded and delivered one after another behind a share link.",
    "En leveranse for lanseringen: hovedfilmen i 16:9 som ProRes, to kortversjoner i 4:5 og 9:16, og tolv stillbilder, hver med størrelse, lastet opp og levert etter tur bak en delingslenke.")}><DeliveryScene /></Illustration>;
}

const CYCLE = 11, STEP = 1.7, UPLOAD = 1.35;
function DeliveryScene() {
  const { t } = useLanguage();
  const { running } = useFigure();
  const root = useRef<HTMLDivElement>(null);
  const rows = [
    { name: "Hovedfilm_16x9_v3.mov", kind: t("Main film", "Hovedfilm"), spec: "ProRes 422 HQ · 1920×1080 · 0:30", size: "690 MB", thumb: media.versions[0], ratio: "16 / 9" },
    { name: "Kortversjon_4x5_v3.mp4", kind: t("Cutdown", "Kortversjon"), spec: "H.264 · 1080×1350 · 0:15", size: "28 MB", thumb: media.versions[1], ratio: "4 / 5" },
    { name: "Kortversjon_9x16_v3.mp4", kind: t("Cutdown", "Kortversjon"), spec: "H.264 · 1080×1920 · 0:10", size: "19 MB", thumb: media.versions[2], ratio: "9 / 16" },
    { name: "Stills_12.zip", kind: t("Stills", "Stillbilder"), spec: "JPEG · 6000×4000 · 12", size: "36 MB", thumb: media.still, ratio: "3 / 2" },
  ];
  // Each file uploads in turn, then the whole set holds as delivered before the next pass. With motion off (or off
  // screen) the figure rests on the delivered state.
  useEffect(() => {
    const element = root.current; if (!element) return;
    const items = [...element.querySelectorAll<HTMLElement>(".ilk-file")];
    const count = element.querySelector<HTMLElement>("[data-count]");
    const paint = (time: number) => {
      let done = 0;
      items.forEach((item, index) => {
        const progress = Math.max(0, Math.min(1, (time - .6 - index * STEP) / UPLOAD));
        const state = progress <= 0 ? "queued" : progress < 1 ? "uploading" : "done";
        if (state === "done") done++;
        item.style.setProperty("--progress", progress.toFixed(3));
        if (item.dataset.state !== state) item.dataset.state = state;
        const percent = item.querySelector<HTMLElement>("[data-percent]"); if (percent) percent.textContent = `${Math.round(progress * 100)} %`;
      });
      if (count) count.textContent = `${done}/${items.length}`;
      element.dataset.complete = String(done === items.length);
    };
    if (!running) { paint(CYCLE); return; }
    let frame = 0; const origin = performance.now();
    const tick = (now: number) => { paint(((now - origin) / 1000) % CYCLE); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  return <div ref={root} className="ilk-delivery il-window" data-complete="true" aria-hidden="true">
    <div className="il-titlebar"><span className="il-lights"><i /><i /><i /></span><span>{t("Delivery", "Levering")}</span></div>
    <div className="ilk-delivery-head">
      <span className="ilk-delivery-meta"><span className="il-caps">{t("Delivery", "Levering")}</span><span className="il-mono ilk-count" data-count>4/4</span></span>
      <h4>{t("Launch — training apparel", "Lansering — treningsklær")}</h4>
      <span className="ilk-share"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.8 9.2 9.2 6.8M7.6 4.6l1.3-1.3a2.6 2.6 0 0 1 3.7 3.7l-1.3 1.3M8.4 11.4l-1.3 1.3a2.6 2.6 0 0 1-3.7-3.7l1.3-1.3" /></svg>{t("Share link", "Del lenke")}</span>
    </div>
    <ol className="ilk-files">
      {rows.map((row, index) => <li key={row.name} className="ilk-file" data-state="done" style={vars({ "--i": index, "--progress": 1 })}>
        <span className="ilk-thumb"><span data-landscape={row.ratio === "16 / 9" || row.ratio === "3 / 2"} style={vars({ aspectRatio: row.ratio, backgroundImage: `url(${row.thumb})` })} /></span>
        <span className="ilk-file-text">
          <span className="ilk-file-name"><b>{row.kind}</b><span className="il-mono">{row.name}</span></span>
          <span className="il-mono ilk-file-spec">{row.spec}<span className="ilk-size"> · {row.size}</span></span>
        </span>
        <span className="ilk-status">
          <span className="ilk-queued">{t("Queued", "I kø")}</span>
          <span className="il-mono ilk-percent" data-percent>100 %</span>
          <span className="ilk-done"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4 6.6 11.4 12.6 4.8" /></svg>{t("Delivered", "Levert")}</span>
        </span>
        <i className="ilk-bar"><b /></i>
      </li>)}
    </ol>
    <div className="ilk-toast"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4 6.6 11.4 12.6 4.8" /></svg><span>{t("All files delivered · 773 MB", "Alle filer levert · 773 MB")}</span></div>
  </div>;
}
