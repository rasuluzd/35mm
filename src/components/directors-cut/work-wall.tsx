"use client";

import Link from "next/link";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, ViewTransition, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { ownStudies } from "@/lib/cgi";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import type { Copy } from "@/lib/services";
import { ads, details, filmGroups, idents, filmsOf, reels, type WorkGroup } from "@/lib/work-groups";
import { workPath } from "@/lib/work-paths";
import { ArchiveOriginLink } from "../archive-origin-link";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Arrow, cgiHref } from "./service-kit";
import { FilmTrigger } from "./shared";
import "./work-wall.css";

// All the work on one page. Each kind stands together with its name running up the margin beside it, in rows that fill
// the page: every film in its own shape, nothing cropped. Phones and tablets get one sideways rail per kind instead.
// Everything stands on a chosen still. One film moves at a time: the one under the pointer or the keyboard, or, on a
// touch screen, the one nearest the middle.

type Work = { id: string; title: Copy; duration?: string; aspect: number; media: MediaAsset };
const aspectOf = (ratio: string) => { const [width, height] = ratio.split("/").map(Number); return width / height; };
const still = (id: string) => ({ poster: `/media/work/${id}.webp`, mobilePoster: `/media/work/${id}-mobile.webp` });
// The loop is the film's small cut (720 px across), but for two: Gatelys plays the services card's cut, which leaves out the
// thin black bars the film itself carries, and Savastan the barber, its first scene, cut for the large place.
const ownLoops: Record<string, string> = { gatelys: "/media/klippet/gatelys-card-mobile.mp4", savastan: "/media/work/savastan.mp4" };
// Built once: MotionMedia restarts its loading when the media object changes.
function film(id: string): Work {
  const { media, duration, ratio } = originalFilm(id); const title = displayFilmTitle(id);
  const src = ownLoops[id] ?? media.mobileSrc;
  return { id, title: { nb: title, en: title }, duration, aspect: aspectOf(ratio), media: { ...media, ...still(id), src, mobileSrc: src, alt: "" } };
}
// Every reel is a phone, so the wall is one grid: the few that aren't quite 9:16 are cut to it.
const reel = (id: string): Work => ({ ...film(id), aspect: 9 / 16 });
// A study is a pair, two 4:5 halves in one picture: the finished one, and how it is built or its stones close up. The forest is
// a film, so it stands whole in its own scope.
const study = ({ id, title }: (typeof ownStudies)[number]): Work => {
  const aspectRatio = id === "forest" ? "64 / 27" : "8 / 5";
  return { id, title, aspect: aspectOf(aspectRatio), media: { ...originalFilm("ilden").media, ...still(id), src: `/media/work/${id}.mp4`, mobileSrc: `/media/work/${id}.mp4`, aspectRatio, alt: "" } };
};
const works = new Map<string, Work>([
  ...filmGroups.flatMap(filmsOf).map(id => [id, film(id)] as const),
  ...reels.map(id => [id, reel(id)] as const),
  ...[...ads, ...idents].map(id => [id, film(id)] as const),
  ...ownStudies.map(item => [item.id, study(item)] as const),
]);
/** Each column as wide as its work's own shape, so the frames in a row share one height. */
const columns = (row: string[]) => row.map(id => `minmax(0, ${works.get(id)!.aspect.toFixed(4)}fr)`).join(" ");
const kinds: { id: string; name: Copy; count: number }[] = [
  { ...filmGroups[0], count: filmsOf(filmGroups[0]).length },
  { id: "3d", name: { nb: "3D", en: "3D" }, count: ads.length + idents.length + ownStudies.length },
  { ...filmGroups[1], count: filmsOf(filmGroups[1]).length },
  { id: "reels", name: { nb: "Reels", en: "Reels" }, count: reels.length },
  { ...filmGroups[2], count: filmsOf(filmGroups[2]).length },
];

const LAST = "35mm:work-last"; // the film the visitor opened, so its rail can stand where they left it
const TOUCH = "(hover: none)";
const subscribe = (callback: () => void) => { const query = window.matchMedia(TOUCH); query.addEventListener("change", callback); return () => query.removeEventListener("change", callback); };

type Point = (id: string | null, at?: "once") => void;
/** One work: its still, and its loop while it is the live one. A film leads to its page, a reel plays where it is. */
const Frame = memo(function Frame({ id, live, near, point, kind }: { id: string; live: boolean; near: boolean; point: Point; kind: "film" | "reel" | "study" }) {
  const { locale, t } = useLanguage(); const work = works.get(id)!; const title = work.title[locale];
  const video = useRef<HTMLVideoElement | null>(null);
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; }, []);
  // Out of play the still stands again, and the loop starts from the top next time.
  useEffect(() => { if (!live && video.current?.readyState) video.current.currentTime = 0; }, [live]);
  const picture = <span className="ww-frame"><MotionMedia media={work.media} active={live} priority={near ? "eager" : false} className="ww-media" sizes="(max-width: 700px) 70vw, 40vw" onVideo={attach} /></span>;
  const caption = <span className="ww-caption"><strong>{title}</strong>{details[id] && <span>{details[id]}</span>}{work.duration && <time>{work.duration}</time>}</span>;
  return <div role="listitem" className={`ww-work ww-${kind}`} data-work-id={id} data-on={live} style={{ "--a": work.aspect.toFixed(4) } as CSSProperties}
    onPointerEnter={event => { if (event.pointerType === "mouse") point(id); }} onPointerLeave={event => { if (event.pointerType === "mouse") point(null); }}
    onFocus={event => { if (event.target.matches(":focus-visible")) point(id, "once"); }} onBlur={() => point(null)}>
    {kind === "reel" ? <FilmTrigger id={id} className="ww-link" label={t(`Play ${title}, ${work.duration}`, `Spill ${title}, ${work.duration}`)}>{picture}{caption}</FilmTrigger>
      : kind === "study" ? <Link href={cgiHref} className="ww-link">{picture}{caption}</Link>
      : <ArchiveOriginLink href={workPath(id)} prefetch={false} className="ww-link">
        <ViewTransition name={`film-${id}`} share="morph" default="none">{picture}</ViewTransition>{caption}
      </ArchiveOriginLink>}
  </div>;
});

/** On a touch screen the film nearest the middle of the screen plays, once the scrolling has come to rest. */
function useNearest(root: RefObject<HTMLElement | null>) {
  const touch = useSyncExternalStore(subscribe, () => window.matchMedia(TOUCH).matches, () => false);
  const [nearest, setNearest] = useState<string | null>(null);
  useEffect(() => {
    const element = root.current; if (!touch || !element) return;
    const frames = [...element.querySelectorAll<HTMLElement>("[data-work-id]")];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const choose = () => {
      const middle = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      let best: string | null = null; let least = Infinity;
      for (const frame of frames) {
        const box = frame.getBoundingClientRect();
        const wide = Math.min(window.innerWidth, box.right) - Math.max(0, box.left); const high = Math.min(window.innerHeight, box.bottom) - Math.max(0, box.top);
        if (wide < box.width * .75 || high < box.height * .75) continue;
        // The rail in the middle first, then the film in the middle of it.
        const distance = Math.abs((box.top + box.bottom) / 2 - middle.y) * 3 + Math.abs((box.left + box.right) / 2 - middle.x);
        if (distance < least) { least = distance; best = frame.dataset.workId!; }
      }
      setNearest(best);
    };
    const settle = () => { clearTimeout(timer); timer = setTimeout(choose, 160); };
    // Captured, so the rails' own scrolling counts too.
    document.addEventListener("scroll", settle, { passive: true, capture: true }); window.addEventListener("resize", settle);
    settle();
    return () => { clearTimeout(timer); document.removeEventListener("scroll", settle, { capture: true }); window.removeEventListener("resize", settle); };
  }, [root, touch]);
  return touch ? nearest : null;
}

/** One kind of work. Its stills are fetched together as it comes near, so a rail never shows an empty frame mid-swipe. */
function Kind({ id, name, first, children }: { id: string; name: string; first: boolean; children: (near: boolean) => ReactNode }) {
  const section = useRef<HTMLElement>(null); const [near, setNear] = useState(first);
  useEffect(() => {
    if (near || !section.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: "700px 0px" });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [near]);
  return <section ref={section} id={id} className={`ww-kind ww-kind-${id}`} aria-labelledby={`ww-${id}`}>
    <div className="ww-margin"><h2 id={`ww-${id}`}>{name}</h2></div>
    {children(near)}
  </section>;
}

export function WorkWall() {
  const { locale, t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const nearest = useNearest(root); const live = pointed ?? nearest;
  // A pointer on its way across the wall passes over films it doesn't mean: a film waits a moment before it starts.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const point = useCallback<Point>((id, at) => { clearTimeout(timer.current); if (id && at !== "once") timer.current = setTimeout(() => setPointed(id), 90); else setPointed(id); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Back from a film: its rail stands where the visitor left it (the page's own scroll is restored by the router).
  useLayoutEffect(() => {
    try {
      const last = sessionStorage.getItem(LAST); if (!last) return;
      sessionStorage.removeItem(LAST);
      const work = root.current?.querySelector<HTMLElement>(`[data-work-id="${CSS.escape(last)}"]`); const rail = work?.closest<HTMLElement>(".ww-rail");
      if (work && rail && rail.scrollWidth > rail.clientWidth) rail.scrollLeft += work.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    } catch { /* Without storage the rails start from their first film. */ }
  }, []);
  const remember = (event: MouseEvent<HTMLElement>) => {
    const id = (event.target as Element).closest<HTMLElement>("[data-work-id]")?.dataset.workId;
    if (id) try { sessionStorage.setItem(LAST, id); } catch { /* The link works without it. */ }
  };
  // A jump keeps the address clean: with a #fragment in it, the browser's Back would return to the group's top instead of the film.
  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); const section = document.getElementById(id);
    section?.scrollIntoView(); section?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
  };
  const frame = (id: string, near: boolean, kind: "film" | "study" = "film") => <Frame key={id} id={id} live={live === id} near={near} point={point} kind={kind} />;
  const line = (row: string[], near: boolean) => <div className="ww-row" key={row[0]} style={{ "--cols": columns(row) } as CSSProperties}>{row.map(id => frame(id, near, ownStudies.some(study => study.id === id) ? "study" : "film"))}</div>;
  const films = (group: WorkGroup, near: boolean) => {
    const sums = group.rows.map(row => row.reduce((sum, id) => sum + works.get(id)!.aspect, 0));
    // The lead's width that makes it exactly as tall as the rows beside it (work-wall.css): Σ 1/sum, and Σ gaps/sum.
    const style = group.lead ? { "--lead": works.get(group.lead)!.aspect.toFixed(4), "--k": sums.reduce((k, sum) => k + 1 / sum, 0).toFixed(5), "--m": group.rows.reduce((m, row, index) => m + (row.length - 1) / sums[index], 0).toFixed(5) } as CSSProperties : undefined;
    return <div className="ww-rail" role="list" data-lead={Boolean(group.lead)} style={style}>
      {group.lead && frame(group.lead, near)}
      <div className="ww-rows">{group.rows.map(row => line(row, near))}</div>
      {group.last && line(group.last, near)}
    </div>;
  };
  const group = (index: number) => { const item = filmGroups[index]; return <Kind key={item.id} id={item.id} name={item.name[locale]} first={index === 0}>{near => films(item, near)}</Kind>; };
  return <>
    <header className="ww-head">
      <h1>{t("Work", "Arbeid")}</h1>
      <nav aria-label={t("Kinds of work", "Typer arbeid")}>{kinds.map(kind => <a key={kind.id} href={`#${kind.id}`} onClick={event => jump(event, kind.id)}>{kind.name[locale]} <small>{kind.count}</small></a>)}</nav>
    </header>
    <div ref={root} className="ww" onClickCapture={remember}>
      {group(0)}
      <Kind id="3d" name="3D" first={false}>{near => <div className="ww-rail" role="list">
        <div className="ww-rows">{line(ads, near)}{line([...idents, ...ownStudies.map(({ id }) => id)], near)}</div>
      </div>}</Kind>
      {group(1)}
      <Kind id="reels" name="Reels" first={false}>{near => <div className="ww-rail" role="list">
        {reels.map(id => <Frame key={id} id={id} live={live === id} near={near} point={point} kind="reel" />)}
        <div role="listitem" className="ww-jonk"><Link href={workPath("jonk")}><strong>JØNK</strong><span>{t("The whole project", "Hele prosjektet")}<Arrow /></span></Link></div>
      </div>}</Kind>
      {group(2)}
    </div>
  </>;
}
