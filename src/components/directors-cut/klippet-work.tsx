"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { originalFilm } from "@/lib/original-films";
import { programmeFilms as films, programmeMedia, type ProgrammeFilm } from "@/lib/home-program";
import { displayFilmTitle } from "@/lib/display-film-title";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import { PlayDisc, PlayGlyph } from "../player/play-glyph";
import { KlippetTail } from "./klippet-tail";
import { loadScrollMotion } from "./scroll-motion";
import { ArchiveCredits } from "./archive-credits";
import "./klippet-work.css";

const descriptions = [
  { nb: "Kortfilm gjennom skog og byrom.", en: "A short film through woodland and city spaces." },
  { nb: "Sport og bekledning, fra innsiden av bokseringen.", en: "Sport and apparel, from inside the boxing ring." },
  { nb: "Nære ansikter og en brennende basketballbane.", en: "Close faces and a burning basketball court." },
];

/** Which edit fills the frame. Before hydration: landscape for wide screens, the portrait reframe for phones. */
type Frame = "portrait" | "landscape";
function mediaFor(id: ProgrammeFilm, frame: Frame | null): MediaAsset {
  const { landscape, portrait } = programmeMedia[id];
  const wide = frame === "portrait" ? portrait : landscape;
  const narrow = frame === "landscape" ? landscape : portrait;
  return { ...originalFilm(id).media, src: wide.src, poster: wide.poster, mobileSrc: narrow.src, mobilePoster: narrow.poster };
}
const media = {
  initial: films.map(id => mediaFor(id, null)),
  portrait: films.map(id => mediaFor(id, "portrait")),
  landscape: films.map(id => mediaFor(id, "landscape")),
};
const tallQuery = "(max-aspect-ratio: 1/1)";
function subscribeFrame(callback: () => void) {
  const query = window.matchMedia(tallQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const clientFrame = (): Frame | null => window.matchMedia(tallQuery).matches ? "portrait" : "landscape";
const serverFrame = (): Frame | null => null;

const desktopQuery = "(min-width: 901px) and (min-height: 600px)";
function subscribeDesktop(callback: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const isDesktop = () => window.matchMedia(desktopQuery).matches;
const serverDesktop = () => false;
const pad = (value: number) => String(value).padStart(2, "0");

function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }

function CutFilm({ index, current, cinema, onScreen, frame }: { index: number; current: boolean; cinema: boolean; onScreen: boolean; frame: Frame | null }) {
  const id = films[index];
  const film = originalFilm(id);
  const slot = useId();
  const active = useContext(Attention) === slot;
  const { t } = useLanguage();
  const title = displayFilmTitle(id);
  const hidden = cinema && !current;
  return <>
    <article className={`kp-shot kp-shot-${id}`} data-film-id={id} data-current={current} data-frame={frame ?? undefined}
      inert={hidden} aria-hidden={hidden ? true : undefined} aria-labelledby={`${slot}-title`}>
      <div className="kp-shot-attention">
        <div className="kp-screen">
          <MotionMedia media={media[frame ?? "initial"][index]} active={cinema ? onScreen : active} priority={cinema} deferPoster={!cinema} className="kp-footage" />
          <span className="kp-screen-shade" aria-hidden="true" />
          <FilmTrigger id={id} className="kp-screen-trigger" label={t(`Play ${title}`, `Spill ${title}`)}>
            <PlayDisc className="kp-play" />
          </FilmTrigger>
        </div>
        {/* On phones the rule fills while the film holds, then the next one arrives. */}
        <div className="kp-slate"><span aria-hidden="true"><b>{pad(index + 1)}</b> / {pad(films.length)}</span><span className="kp-slate-rule" aria-hidden="true" /><span>{t(film.category, film.categoryNb)}</span></div>
        <div className="kp-caption">
          <div><h3 id={`${slot}-title`}>{title}</h3><p>{t(descriptions[index].en, descriptions[index].nb)}</p></div>
          <div className="kp-actions">
            <FilmTrigger id={id} className="kp-watch" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
              <span className="play-pill-disc"><PlayGlyph /></span><span>{t("Play film", "Spill filmen")}</span><span className="kp-runtime">{film.duration}</span>
            </FilmTrigger>
            <Link className="kp-about" href={`/work/${id}`} aria-label={t(`About ${title}`, `Om ${title}`)}>{t("About the project", "Om prosjektet")}<Arrow /></Link>
          </div>
        </div>
        <span className="kp-dim" aria-hidden="true" />
      </div>
    </article>
    {/* Attention reads this in-flow span: stacked screenings overlap, their turns in the scroll do not. */}
    <span className="kp-sensor" data-preview-slot={slot} style={{ "--i": index } as CSSProperties} aria-hidden="true" />
  </>;
}

export function KlippetWork() {
  const { t } = useLanguage();
  const { reduced, paused } = useMotion();
  const wide = useSyncExternalStore(subscribeDesktop, isDesktop, serverDesktop);
  const frame = useSyncExternalStore(subscribeFrame, clientFrame, serverFrame);
  const cinema = wide && !reduced && !paused;
  const [shot, setShot] = useState({ current: 0, back: 0, front: 0 });
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio > .15), { threshold: [0, .15] });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [cinema]);

  useEffect(() => {
    if (!cinema || !root.current || !stage.current) return;
    const element = root.current;
    const screen = stage.current;
    const header = () => parseFloat(getComputedStyle(element).getPropertyValue("--kf-header")) || 88;
    const panels = [...screen.querySelectorAll<HTMLElement>(".kp-shot")];
    const captions = panels.map(panel => panel.querySelector<HTMLElement>(".kp-caption")!);
    const pictures = panels.map(panel => panel.querySelector<HTMLElement>(".kp-footage")!);
    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    const cuts = [[.23, .43], [.60, .80]];
    const cursor = { value: 0 };
    const paint = () => {
      const progress = cursor.value;
      const reveal = cuts.map(([start, end]) => clamp((progress - start) / (end - start)));
      const front = reveal[1] > 0 ? 2 : reveal[0] > 0 ? 1 : 0;
      const back = reveal[1] >= 1 ? 2 : reveal[0] >= 1 ? 1 : 0;
      const current = reveal[1] >= .5 ? 2 : reveal[0] >= .5 ? 1 : 0;
      screen.dataset.transitioning = String(front !== back);
      screen.dataset.progress = progress.toFixed(3);
      panels.forEach((panel, index) => {
        const enter = index === 0 ? 1 : reveal[index - 1];
        const leave = index === 2 ? 0 : reveal[index];
        const edge = 112 - enter * 124;
        panel.style.visibility = index >= back && index <= front ? "visible" : "hidden";
        panel.style.clipPath = index === 0 ? "none" : `polygon(${clamp(edge / 100) * 100}% 0,100% 0,100% 100%,${clamp((edge - 12) / 100) * 100}% 100%)`;
        pictures[index].style.transform = `scale(${1 + (1 - enter) * .075 + leave * .025}) translateX(${(1 - enter) * 2 - leave * 2}%)`;
        const caption = (index === 0 ? 1 : clamp((enter - .52) / .48)) * (1 - clamp(leave * 3));
        captions[index].style.opacity = String(caption);
        captions[index].style.transform = `translateY(${(1 - caption) * 14}px)`;
      });
      setShot(previous => previous.current === current && previous.back === back && previous.front === front ? previous : { current, back, front });
    };
    let sequence: gsap.core.Tween | undefined;
    let cancelled = false;
    void loadScrollMotion().then(gsap => {
      if (cancelled) return;
      sequence = gsap.to(cursor, {
        value: 1, ease: "none", onUpdate: paint,
        scrollTrigger: {
          trigger: element,
          start: () => `top top+=${header()}`,
          end: () => `+=${Math.max(1, element.offsetHeight - screen.offsetHeight)}`,
          scrub: .45,
          onRefresh: self => { cursor.value = self.progress; paint(); },
        },
      });
    });
    // The next composition opens over the previous one; both remain present through the cut.
    return () => {
      cancelled = true;
      sequence?.scrollTrigger?.kill(); sequence?.kill();
      panels.forEach(panel => { panel.style.removeProperty("visibility"); panel.style.removeProperty("clip-path"); });
      [...captions, ...pictures].forEach(node => { node.style.removeProperty("transform"); node.style.removeProperty("opacity"); });
      delete screen.dataset.transitioning; delete screen.dataset.progress;
    };
  }, [cinema]);

  // Wide, tall screens scrub one stage; everywhere else each film is a screening that stacks over the last.
  // Reduced motion and the manual pause keep the same screenings as a still, linear sequence.
  return <div className="kp-body" data-cinema={cinema}>
    <section className="kp-work" id="work" ref={root} data-cinema={cinema} data-quiet={reduced || paused} aria-labelledby="kp-work-title">
      <h2 id="kp-work-title" className="sr-only">{t("Selected films", "Utvalgte filmer")}</h2>
      <div className="kp-stage" ref={stage}>
        {films.map((id, index) => <CutFilm key={id} index={index} current={index === shot.current} cinema={cinema} frame={frame} onScreen={inView && (index === shot.back || index === shot.front)} />)}
      </div>
    </section>
    <ArchiveCredits />
    <KlippetTail />
  </div>;
}
