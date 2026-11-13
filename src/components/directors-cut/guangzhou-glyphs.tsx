"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { MotionMedia } from "../motion-media";
import "./guangzhou-glyphs.css";

// 广州 as two windows onto the footage: a cinnabar sheet with the city's name cut out of it, the film running behind.
// The opening of /work/guangzhou and the project's panel on the homepage are the same picture at two sizes.

// The system's Chinese sans: the same heavy gothic on Apple, Windows and Android.
const HAN = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Heiti SC", sans-serif';

/** Where the two characters stand: side by side in a wide box, one above the other in a tall one. `centred` sets them in
 *  the middle of the box; otherwise they stand high, leaving the foot for the page's own lines. */
function setting({ w, h }: { w: number; h: number }, centred: boolean) {
  const across = w / h >= 1.15;
  const size = across ? Math.min(w * (centred ? .42 : .39), h * (centred ? .8 : .7)) : Math.min(w * .8, h * (centred ? .42 : .36));
  const y = centred ? (across ? h / 2 : h / 2 - size / 2) : across ? h * .43 : h * .27;
  return {
    size, marks: across ? [[w / 2 - size * .53, y], [w / 2 + size * .53, y]] : [[w / 2, y], [w / 2, y + size]],
    // In a tall box the footage only fills the band the characters stand in, so less of each frame is lost at the sides.
    film: across ? undefined : { top: y - size * .6, height: size * 2.2 },
  };
}
/** How far the middle of a character's ink sits above its baseline in the system's font, in ems, so the page can centre the
 *  ink itself in any font. Read from the drawn glyph, not assumed. */
const rises = new Map<string, number>();
function rise(character: string) {
  const known = rises.get(character); if (known !== undefined) return known;
  const side = 320; const em = side * .8; const base = Math.round(side * .82);
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = side;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let result = .38;
  if (context) {
    context.font = `700 ${em}px ${HAN}`; context.textAlign = "center"; context.fillText(character, side / 2, base);
    const data = context.getImageData(0, 0, side, side).data;
    const row = (y: number) => { for (let x = 0; x < side; x++) if (data[(y * side + x) * 4 + 3] > 128) return true; return false; };
    let top = 0; while (top < side - 1 && !row(top)) top++;
    let bottom = side - 1; while (bottom > top && !row(bottom)) bottom--;
    result = (base - (top + bottom) / 2) / em;
  }
  rises.set(character, result); return result;
}

/** The sheet and the film behind it, filling whatever box it is given; `children` lie over it. */
export function GlyphStage({ children, className = "", centred = false, priority = false, active, sizes = "100vw" }: { children?: ReactNode; className?: string; centred?: boolean; priority?: boolean; active?: boolean; sizes?: string }) {
  const stage = useRef<HTMLDivElement>(null); const mask = `gz-glyphs-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const element = stage.current; if (!element) return;
    const sizes = new ResizeObserver(() => setBox(previous => previous?.w === element.clientWidth && previous.h === element.clientHeight ? previous : { w: element.clientWidth, h: element.clientHeight }));
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);
  const set = box && box.w > 0 && box.h > 0 ? setting(box, centred) : null;
  return <div className={`gz-stage ${className}`} ref={stage} data-ready={set ? "" : undefined}>
    <div className="gz-gate-film" style={set?.film}><MotionMedia media={originalFilm("guangzhou").media} active={active} priority={priority} className="gz-gate-media" sizes={sizes} /></div>
    {/* The cinnabar sheet, with the two characters cut out of it; each is set by the middle of its ink. */}
    {box && set && <svg className="gz-gate-sheet" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
      <defs><mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={box.w} height={box.h}>
        <rect width={box.w} height={box.h} fill="#fff" />
        <g lang="zh-Hans" textAnchor="middle" style={{ fontFamily: HAN, fontWeight: 700, fontSize: set.size }}>
          {["广", "州"].map((character, index) => <text key={character} x={set.marks[index][0]} y={set.marks[index][1] + rise(character) * set.size}>{character}</text>)}
        </g>
      </mask></defs>
      <rect className="gz-gate-ground" width={box.w} height={box.h} mask={`url(#${mask})`} />
    </svg>}
    {children}
  </div>;
}
