"use client";

import Link from "next/link";
import { useContext, useId, useState, useSyncExternalStore } from "react";
import { guangzhouRuntime, guangzhouShots } from "@/lib/guangzhou";
import { jonkFeature, jonkWall } from "@/lib/jonk";
import { originalFilm } from "@/lib/original-films";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc } from "../player/play-glyph";
import { Attention } from "./film-field";
import { GlyphStage } from "./guangzhou-glyphs";
import { Clip } from "./jonk-wall";
import { PumaMark } from "./pair-campaign";
import { FilmTrigger } from "./shared";
import "./project-shelf.css";

// The homepage's projects: the works that have a page of their own, standing together like books on a shelf. Each keeps
// its own colours and devices (JØNK's petrol and green, PUMA's paper, Guangzhou's cinnabar); the shelf is what they share.
// On wide screens one is open and the others show their spines; a press on a spine opens it. Phones get all three, one
// under the other. A fourth project is a fourth panel.
const WIDE = "(min-width: 1000px)"; // must match the shelf's layout in project-shelf.css
const subscribe = (callback: () => void) => { const query = window.matchMedia(WIDE); query.addEventListener("change", callback); return () => query.removeEventListener("change", callback); };
function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
const videos = jonkWall.reduce((sum, group) => sum + group.ids.length, 0);

export function ProjectShelf() {
  const { t } = useLanguage(); const [open, setOpen] = useState(0);
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
  const slot = useId(); const live = useContext(Attention) === slot;
  // A panel's pictures run while it is the open one (on phones, where all are open, while the shelf is on screen).
  const on = (index: number) => !wide || open === index;
  const puma = originalFilm("pakken");
  const spine = (index: number, name: string, kind: string) => <button type="button" className="ps-spine" aria-expanded={open === index} aria-controls={`ps-${index}`} onClick={() => setOpen(index)}>
    <span className="ps-n" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><strong>{name}</strong><span className="ps-kind">{kind}</span>
  </button>;
  return <section className="ps" aria-labelledby="ps-title">
    <div className="ps-head">
      <h2 id="ps-title">{t("Projects", "Prosjekter")}</h2>
      <Link className="ps-all" href="/work">{t("All work", "Alt arbeid")}<Arrow /></Link>
    </div>
    <div className="ps-shelf" data-open={open} data-preview-slot={slot}>
      <article className="ps-panel ps-jonk" data-on={open === 0}>
        {spine(0, "JØNK", t("Social content", "Sosialt innhold"))}
        <div className="ps-content" id="ps-0" inert={wide && open !== 0}>
          <div className="ps-copy">
            <p className="ps-meta">{t("Social content", "Sosialt innhold")} · {videos} × 9:16</p>
            <h3><Link href={workPath("jonk")}>JØNK</Link></h3>
            <p className="ps-lead">{t("Twenty-four videos. One burger chain.", "Tjuefire videoer. Én burgerkjede.")}</p>
            <Link className="ps-go" href={workPath("jonk")}>{t(`See all ${videos}`, `Se alle ${videos}`)}<Arrow /></Link>
          </div>
          <ol className="ps-phones">{jonkFeature.slice(0, 4).map(id => <li key={id}><Clip id={id} active={live && on(0)} /></li>)}</ol>
        </div>
      </article>
      <article className="ps-panel ps-puma" data-on={open === 1}>
        {spine(1, "PUMA", t("Campaign", "Kampanje"))}
        <div className="ps-content" id="ps-1" inert={wide && open !== 1}>
          <FilmTrigger id="pakken" className="ep-passage ps-film" label={t("Play Everybody wants a pair", "Spill av Everybody wants a pair")}>
            <MotionMedia media={puma.media} active={live && on(1)} className="ep-media" sizes="(max-width: 999px) 100vw, 52vw" />
            <PlayDisc size="small" className="ep-passage-play play-disc-hover" />
          </FilmTrigger>
          <div className="ps-copy">
            <PumaMark />
            <h3><Link href={workPath("pakken")}>Everybody<br />wants<br />a pair.</Link></h3>
            <p className="ps-meta">{t("Campaign film", "Kampanjefilm")} · {puma.duration}</p>
            <Link className="ps-go" href={workPath("pakken")}>{t("See the campaign", "Se kampanjen")}<Arrow /></Link>
          </div>
        </div>
      </article>
      <article className="ps-panel ps-gz" data-on={open === 2}>
        {spine(2, "Guangzhou", t("Footage", "Opptak"))}
        <div className="ps-content" id="ps-2" inert={wide && open !== 2}>
          <GlyphStage centred active={live && on(2)} className="ps-glyphs" sizes="(max-width: 999px) 100vw, 70vw" />
          <div className="ps-copy">
            <h3><Link href={workPath("guangzhou")}>Guangzhou</Link></h3>
            <p className="ps-meta">{guangzhouShots.length} {t("shots", "klipp")} · {guangzhouRuntime}</p>
            <Link className="ps-go" href={workPath("guangzhou")}>{t("See the shots", "Se klippene")}<Arrow /></Link>
          </div>
        </div>
      </article>
    </div>
  </section>;
}
