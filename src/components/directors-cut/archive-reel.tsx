"use client";

import { useContext, useEffect, useId, useRef, useState, ViewTransition, type CSSProperties, type ReactNode } from "react";
import type { MediaAsset } from "@/lib/projects";
import { MotionMedia } from "../motion-media";
import { ArchiveOriginLink } from "../archive-origin-link";
import { Attention, FilmField } from "./film-field";
import "./archive-reel.css";
import { workPath } from "@/lib/work-paths";

/** kind is the category word used on the chips; details are the parts of the film's own caption that add to it. */
export type ReelItem = { slug: string; title: string; kind: string; details: string[]; duration?: string; ratio: string; media: MediaAsset; label: string };

/** "Kampanje · Motionview × Festningen": the chip's word first, then any detail, one separator throughout. */
export function CaptionMeta({ kind, details }: { kind: string; details: string[] }) {
  return <><span className="ar-kind">{kind}</span>{details.map(detail => <span className="ar-detail" key={detail}><span className="ar-sep" aria-hidden="true">·</span><span className="sr-only">, </span>{detail}</span>)}</>;
}

function aspectOf(ratio: string) {
  const [width, height] = ratio.split("/").map(Number);
  return width > 0 && height > 0 ? width / height : 16 / 9;
}

// A row closes once its frames are wide enough to read as one line: two landscape films,
// or a single scope frame. A portrait frame is narrow, so its row takes one more film
// and stays within one screen at full width. Every film in a row shares one height
// because each column is as wide as its own aspect ratio. Nothing is cropped.
const ROW_WIDTH = 1.8;
const PORTRAIT_ROW_WIDTH = 2.3;
function toRows(items: ReelItem[]) {
  const rows: ReelItem[][] = [];
  let row: ReelItem[] = []; let width = 0; let portrait = false;
  for (const item of items) {
    const aspect = aspectOf(item.ratio);
    row.push(item); width += aspect; portrait ||= aspect < 1;
    if (width >= (portrait ? PORTRAIT_ROW_WIDTH : ROW_WIDTH)) { rows.push(row); row = []; width = 0; portrait = false; }
  }
  // A single film left over joins the last row instead of standing alone at full width.
  if (row.length === 1 && rows.length && rows[rows.length - 1].length <= 2) rows[rows.length - 1].push(row[0]);
  else if (row.length) rows.push(row);
  return rows;
}

function ReelFilm({ item, first, share, hover, onHover }: { item: ReelItem; first: boolean; share: number; hover: string | null; onHover: (slug: string | null) => void }) {
  const slot = useId();
  const attention = useContext(Attention) === slot;
  const aspect = aspectOf(item.ratio);
  // The film nearest the middle of the screen plays; a pointer over another film takes over.
  const live = hover ? hover === item.slug : attention;
  const frame = useRef<HTMLDivElement>(null);
  // The playhead is the clip's own position: it resumes with the video and wraps when it loops.
  useEffect(() => {
    const element = frame.current; if (!live || !element) return;
    let request = 0; let last = -1;
    const tick = () => {
      const video = element.querySelector("video");
      const progress = video && video.readyState > 0 && video.duration > 0 && Number.isFinite(video.duration) ? video.currentTime / video.duration : 0;
      if (Math.abs(progress - last) > .0005) { element.style.setProperty("--ar-progress", progress.toFixed(4)); last = progress; }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [live]);
  return <article className="ar-item" data-portrait={aspect < 1} data-live={live} style={{ "--ar-ratio": item.ratio, "--ar-aspect": aspect } as CSSProperties}>
    <ArchiveOriginLink href={workPath(item.slug)} prefetch={false} className="ar-link" aria-label={item.label}
      onPointerEnter={event => { if (event.pointerType === "mouse") onHover(item.slug); }} onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(item.slug)} onBlur={() => onHover(null)}>
      <ViewTransition name={`film-${item.slug}`} share="morph" default="none">
        <div className="ar-frame" data-preview-slot={slot} ref={frame}>
          <MotionMedia media={item.media} active={live} priority={first} className="ar-media"
            sizes={`(max-width: 759px) 100vw, ${Math.max(24, Math.round(share * 92))}vw`} />
        </div>
      </ViewTransition>
      <div className="ar-caption">
        <h3>{item.title}</h3>
        {item.duration && <span className="ar-duration">{item.duration}</span>}
        <p><CaptionMeta kind={item.kind} details={item.details} /></p>
      </div>
    </ArchiveOriginLink>
  </article>;
}

export function ArchiveReel({ items }: { items: ReelItem[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const rows = toRows(items);
  // Remount the attention field when the result set changes so new frames are observed.
  return <FilmField key={items.map(item => item.slug).join(" ")} className="ar-reel">
    {rows.map((row, rowIndex) => {
      const sum = row.reduce((total, item) => total + aspectOf(item.ratio), 0);
      const columns = (films: ReelItem[]) => films.map(item => `minmax(0, ${aspectOf(item.ratio).toFixed(4)}fr)`).join(" ");
      // Tablets set a row of three as a pair with the third film full width below (--ar-pair).
      return <div className="ar-row" key={row[0].slug} data-count={row.length}
        style={{ "--ar-cols": columns(row), "--ar-pair": columns(row.slice(0, 2)), "--ar-sum": sum.toFixed(4), "--ar-n": row.length } as CSSProperties}>
        {row.map(item => <ReelFilm key={item.slug} item={item} first={rowIndex === 0} share={aspectOf(item.ratio) / sum}
          hover={hover} onHover={setHover} />)}
      </div>;
    })}
  </FilmField>;
}

// Browser Back (or an iOS/Android back swipe) into an archive URL that carries a #fragment
// makes the router jump to the anchor. The last traversal time lets the archive return the
// visitor to where they were instead. Recorded at module level: /work is unmounted when it fires.
let traversedAt = -Infinity;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { traversedAt = performance.now(); });

export function ArchiveReturn() {
  useEffect(() => {
    if (performance.now() - traversedAt > 3000) return;
    let top: number;
    try {
      if (sessionStorage.getItem("35mm:archive-origin") !== location.pathname + location.search + location.hash) return;
      top = Number(sessionStorage.getItem("35mm:archive-scroll"));
    } catch { return; }
    if (!Number.isFinite(top) || top <= 0) return;
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "instant" }); }); });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}

/** The category rail scrolls sideways on phones. The lead ("All") stands outside the scroller,
 *  so it is always in reach; a chosen category that sits out of view is brought into it. */
export function ArchiveChipRail({ children, lead, label, active }: { children: ReactNode; lead: ReactNode; label: string; active: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const element = rail.current; if (!element) return;
    const update = () => setEdges({ start: element.scrollLeft <= 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2 });
    update();
    element.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update);
    return () => { element.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  useEffect(() => {
    const element = rail.current; if (!element || element.scrollWidth <= element.clientWidth) return;
    const current = element.querySelector<HTMLElement>("[aria-current=\"true\"]"); if (!current) return;
    // A chip already in full view stays where the visitor tapped it.
    const fade = 48;
    if (current.offsetLeft >= element.scrollLeft && current.offsetLeft + current.offsetWidth <= element.scrollLeft + element.clientWidth - fade) return;
    element.scrollLeft = Math.max(0, current.offsetLeft - (element.clientWidth - current.offsetWidth) / 2);
  }, [active]);
  return <nav className="wk-rail" aria-label={label}>
    {lead}
    <span className="wk-rail-rule" aria-hidden="true" />
    <div ref={rail} className="wk-chips" data-start={edges.start} data-end={edges.end}>{children}</div>
  </nav>;
}
