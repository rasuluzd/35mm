"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger, PlayIcon } from "./shared";
import { KlippetTail } from "./klippet-tail";
import { ArchiveCredits } from "./archive-credits";
import { CgiBreakdown } from "./cgi-breakdown";
import "./klippet-work.css";

const films = ["pauserommet", "megamo", "hoang"] as const;
const descriptions = [
  { nb: "Kortfilm gjennom skog og byrom.", en: "A short film through woodland and city spaces." },
  { nb: "Sport og bekledning, fra innsiden av bokseringen.", en: "Sport and apparel, from inside the boxing ring." },
  { nb: "Portrettfilm på Deichman.", en: "Portrait film at Deichman." },
];
const media = films.map(id => ({
  ...originalFilm(id).media,
  src: `/media/klippet/${id}.mp4`, mobileSrc: `/media/klippet/${id}.mp4`,
  poster: `/media/klippet/${id}.webp`, mobilePoster: `/media/klippet/${id}.webp`,
}));
const desktopQuery = "(min-width: 901px) and (min-height: 600px)";
function subscribeDesktop(callback: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const isDesktop = () => window.matchMedia(desktopQuery).matches;
const serverDesktop = () => false;

function CutFilm({ index, current, cinema, onScreen }: { index: number; current: boolean; cinema: boolean; onScreen: boolean }) {
  const id = films[index];
  const slot = useId();
  const active = useContext(Attention) === slot;
  const { t } = useLanguage();
  const title = displayFilmTitle(id);
  return <article className={`kp-shot kp-shot-${id}`} data-film-id={id} data-current={current}
    inert={cinema && !current} aria-hidden={cinema && !current ? true : undefined}>
    <div className="kp-shot-attention" data-preview-slot={slot}>
      {id === "hoang" && <div className="kp-type-scenery" aria-hidden="true"><span>OPERATION</span><span>DEICHMAN</span></div>}
      <FilmTrigger id={id} className="kp-screen" label={t(`Play ${title}`, `Spill ${title}`)}>
        <MotionMedia media={media[index]} active={cinema ? onScreen : active} priority={cinema} className="kp-footage" sizes={id === "hoang" ? "(max-width: 900px) 90vw, 62vw" : "100vw"} />
        <span className="kp-screen-shade" aria-hidden="true" />
        <span className="kp-play"><PlayIcon /><span className="sr-only">{t("Play film", "Spill film")}</span></span>
      </FilmTrigger>
      <div className="kp-caption">
        <div><h3>{title}</h3><p>{t(descriptions[index].en, descriptions[index].nb)}</p></div>
        <Link href={`/work/${id}`} aria-label={t(`About ${title}`, `Om ${title}`)}>{t("About the project", "Om prosjektet")}</Link>
      </div>
    </div>
  </article>;
}

export function KlippetWork() {
  const { t } = useLanguage();
  const { reduced, paused } = useMotion();
  const wide = useSyncExternalStore(subscribeDesktop, isDesktop, serverDesktop);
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
    gsap.registerPlugin(ScrollTrigger);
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
    const sequence = gsap.to(cursor, {
      value: 1, ease: "none", onUpdate: paint,
      scrollTrigger: {
        trigger: element,
        start: () => `top top+=${header()}`,
        end: () => `+=${Math.max(1, element.offsetHeight - screen.offsetHeight)}`,
        scrub: .45,
        onRefresh: self => { cursor.value = self.progress; paint(); },
      },
    });
    // The next composition opens over the previous one; both remain present through the cut.
    return () => {
      sequence.scrollTrigger?.kill(); sequence.kill();
      panels.forEach(panel => { panel.style.removeProperty("visibility"); panel.style.removeProperty("clip-path"); });
      [...captions, ...pictures].forEach(node => { node.style.removeProperty("transform"); node.style.removeProperty("opacity"); });
      delete screen.dataset.transitioning; delete screen.dataset.progress;
    };
  }, [cinema]);

  return <div className="kp-body">
    <section className="kp-work" id="work" ref={root} data-cinema={cinema} aria-labelledby="kp-work-title">
      <h2 id="kp-work-title" className="sr-only">{t("Selected films", "Utvalgte filmer")}</h2>
      <div className="kp-stage" ref={stage}>
        {films.map((id, index) => <CutFilm key={id} index={index} current={index === shot.current} cinema={cinema} onScreen={inView && (index === shot.back || index === shot.front)} />)}
      </div>
    </section>
    <ArchiveCredits />
    <CgiBreakdown />
    <KlippetTail />
  </div>;
}
