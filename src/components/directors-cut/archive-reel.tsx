"use client";

import { useContext, useId, useState, useSyncExternalStore, ViewTransition, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { MotionMedia } from "../motion-media";
import { ArchiveOriginLink } from "../archive-origin-link";
import { Attention, FilmField } from "./film-field";
import "./archive-reel.css";

export type ReelItem = { slug: string; title: string; meta: string; duration?: string; ratio: string; media: MediaAsset; label: string };

// Seven beats, repeated: a lead screening, an offset pair, a single, then a dense trio.
const beats = ["lead", "pair-a", "pair-b", "single", "trio-1", "trio-2", "trio-3"] as const;
const fineQuery = "(hover: hover) and (pointer: fine)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(fineQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function ReelFilm({ item, index, hovered, fine, onHover }: { item: ReelItem; index: number; hovered: boolean; fine: boolean; onHover: (slug: string | null) => void }) {
  const slot = useId();
  const attention = useContext(Attention) === slot;
  const beat = beats[index % beats.length];
  const ratio = item.ratio.split("/").map(Number).reduce((w, h) => w / h);
  return <article className={`ar-item ar-${beat}`} data-portrait={ratio < 1} data-live={fine ? hovered : attention} style={{ "--ar-ratio": item.ratio, "--ar-aspect": ratio } as CSSProperties}>
    <ArchiveOriginLink href={`/work/${item.slug}`} prefetch={false} className="ar-link" aria-label={item.label}
      onPointerEnter={event => { if (event.pointerType === "mouse") onHover(item.slug); }} onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(item.slug)} onBlur={() => onHover(null)}>
      <ViewTransition name={`film-${item.slug}`} share="morph" default="none">
        <div className="ar-frame" data-preview-slot={fine ? undefined : slot}>
          <MotionMedia media={item.media} active={fine ? hovered : attention} priority={index === 0} className="ar-media"
            sizes={beat === "lead" ? "100vw" : beat.startsWith("trio") ? "(max-width: 999px) 50vw, 32vw" : "(max-width: 999px) 90vw, 58vw"} />
        </div>
      </ViewTransition>
      <div className="ar-caption">
        <h3>{item.title}</h3>
        <p>{item.meta}{item.duration && <span>{item.duration}</span>}</p>
      </div>
    </ArchiveOriginLink>
  </article>;
}

export function ArchiveReel({ items }: { items: ReelItem[] }) {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(fineQuery).matches, () => false);
  const [hovered, setHovered] = useState<string | null>(null);
  return <FilmField className="ar-reel">
    {items.map((item, index) => <ReelFilm key={item.slug} item={item} index={index} fine={fine} hovered={hovered === item.slug} onHover={setHovered} />)}
  </FilmField>;
}
