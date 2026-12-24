"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { MediaAsset } from "@/lib/projects";
import { displayFilmTitle } from "@/lib/display-film-title";
import { jonkViews, viewsLabel } from "@/lib/jonk";
import { originalFilm } from "@/lib/original-films";
import { services } from "@/lib/services";
import { contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import { workPath } from "@/lib/work-paths";
import { BookMeeting } from "../book-meeting";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { PlayDisc } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { Arrow, cgiHref, useSlot } from "./service-kit";
import "./service-system.css";

// What the film, campaign, social and 3D pages and the services index share: the same ground, tabs, ask and type, so they
// read as one studio. Each page brings its own composition; colour beyond 35MM's own comes only from the work (a client's
// campaign keeps its client's colours). Motion is cuts: a frame opens like a gate once as it arrives, a line draws once.

export type Words = { en: string; nb: string };

/** A film's ratio as it is spoken: 16:9, 9:16, 5:4; odd ones as 2.37:1. */
export function ratioLabel(ratio: string) {
  const [w, h] = ratio.split("/").map(Number);
  return w <= 16 && h <= 16 ? `${w}:${h}` : `${(w / h).toFixed(2)}:1`;
}

/** Marks its element once it has come up the screen, so a frame can open or a line draw itself, once.
 *  Until then (and without script) the element simply stands in its finished state. */
export function useArrived<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current; if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { element.dataset.arrived = "true"; observer.disconnect(); } }, { rootMargin: "0px 0px -6% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}

const Group = createContext<{ slot: string; active: boolean } | null>(null);
/** Frames in one row play together: the row claims one attention slot for all of them. */
export function Together({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const group = useSlot();
  return <Group.Provider value={group}><div className={className} style={style} data-preview-slot={group.slot}>{children}</div></Group.Provider>;
}
/** The slot a picture plays in: its row's, or its own. */
function usePlace() {
  const own = useSlot(); const group = useContext(Group);
  return group ? { slot: undefined, active: group.active } : own;
}

/** A film in its own ratio. It previews silently while it (or its row) is the picture on screen; a press plays it whole,
 *  with sound. The caption is the film's own metadata: title, kind, length, ratio. `media` shows another cut of the film,
 *  and `line` says what that cut shows in place of the metadata. */
export function Frame({ id, sizes = "100vw", priority = false, className = "", media, line, start }: { id: string; sizes?: string; priority?: boolean; className?: string; media?: MediaAsset; line?: string; start?: number }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  const { slot, active } = usePlace(); const arrived = useArrived<HTMLElement>();
  const ratio = media?.aspectRatio ?? film.ratio;
  return <figure ref={priority ? undefined : arrived} className={`sv-frame ${className}`} style={{ "--sv-ratio": ratio, "--sv-aspect": ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <FilmTrigger id={id} start={start} className="sv-frame-screen" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
      <span className="sv-frame-picture" data-preview-slot={slot}><MotionMedia media={media ?? film.media} active={active} priority={priority} className="sv-media" sizes={sizes} /></span>
      <PlayDisc size="small" className="sv-frame-play play-disc-hover" />
    </FilmTrigger>
    <figcaption><Link href={workPath(film.partOf ?? id)}>{title}</Link>{line ? <span>{line}</span> : <><span>{t(film.category, film.categoryNb)}</span><span>{film.duration}</span><span>{ratioLabel(film.ratio)}</span></>}</figcaption>
  </figure>;
}

/** A loop in the same frame as the films. It is all there is to see, so it is no link. */
export function Loop({ media, title, line, sizes = "100vw", className = "" }: { media: MediaAsset; title: string; line: string; sizes?: string; className?: string }) {
  const { slot, active } = usePlace(); const arrived = useArrived<HTMLElement>();
  return <figure ref={arrived} className={`sv-frame ${className}`} style={{ "--sv-ratio": media.aspectRatio, "--sv-aspect": media.aspectRatio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <div className="sv-frame-screen"><span className="sv-frame-picture" data-preview-slot={slot}><MotionMedia media={media} active={active} className="sv-media" sizes={sizes} /></span></div>
    <figcaption><strong>{title}</strong><span>{line}</span></figcaption>
  </figure>;
}

/** A vertical clip as a phone: the small cut on every screen (a phone here is never wide), its name and length under it,
 *  and its Instagram views where they are known (src/lib/jonk.ts). `role` names what the clip does in its campaign. */
export function Phone({ id, role, className = "" }: { id: string; role?: string; className?: string }) {
  const { locale, t } = useLanguage(); const film = originalFilm(id); const title = displayFilmTitle(id);
  const { slot, active } = usePlace();
  const seen = jonkViews[id] ? viewsLabel(jonkViews[id], locale) : null;
  const media = useMemo<MediaAsset>(() => ({ ...film.media, src: film.media.mobileSrc, poster: film.media.mobilePoster ?? film.media.poster, mobilePoster: undefined }), [film]);
  return <div className={`sv-phone ${className}`} style={{ "--sv-ratio": film.ratio } as CSSProperties}>
    {role && <span className="sv-phone-role">{role}</span>}
    <FilmTrigger id={id} className="sv-phone-screen" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`) + (seen ? t(`, ${seen} views on Instagram`, `, ${seen} visninger på Instagram`) : "")}>
      <span className="sv-phone-picture" data-preview-slot={slot}><MotionMedia media={media} active={active} className="sv-media" sizes="(max-width: 699px) 46vw, 220px" /></span>
      <PlayDisc size="small" className="sv-phone-play play-disc-hover" />
    </FilmTrigger>
    <span className="sv-phone-line"><strong>{title}</strong><span>{film.duration}</span></span>
    {seen && <span className="sv-phone-seen">{seen} {t("views", "visninger")}</span>}
  </div>;
}

/** One passage of a title sequence: the kind it stands for, the film it is cut from, the cut, and how long it holds (ms).
 *  A passage of our own 3D has no film to open: it brings its title and what it shows. One page uses one or the other. */
export type Passage = Words & { id: string; media: MediaAsset; hold: number } & ({ film: string; shows?: undefined } | { film?: undefined; shows: { title: Words; line: Words } });

/** A page's opening as a title sequence: the kinds stand as a list (each a link to its section) and the screen beside them
 *  plays one passage of one film per kind, once, then cuts to the next. Each passage is masked to its own ratio inside a
 *  screen of fixed height, as a cinema masks its screen. The pointer or keyboard focus on a kind takes the cut. */
export function Sequence({ name, kinds, lead, actions, shape = "wide" }: { name: string; kinds: Passage[]; lead: string; actions: ReactNode; shape?: "wide" | "tall" }) {
  const { locale, t } = useLanguage(); const { playing } = useMotion(); const { slot, active } = useSlot();
  const [current, setCurrent] = useState(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const attach = useMemo(() => kinds.map((_, index) => (video: HTMLVideoElement | null) => { videos.current[index] = video; }), [kinds]);
  const running = active && playing;
  useEffect(() => {
    // A passage that has left the screen is wound back, so it starts on its first frame (its poster) next time.
    videos.current.forEach((video, index) => { if (video && index !== current && video.readyState > 0) video.currentTime = 0; });
    if (!running) return;
    const timer = setTimeout(() => setCurrent(value => (value + 1) % kinds.length), kinds[current].hold);
    return () => clearTimeout(timer);
  }, [running, current, kinds]);
  const passage = kinds[current]; const film = passage.film ? originalFilm(passage.film) : null; const title = film ? displayFilmTitle(film.id) : passage.shows?.title[locale];
  const pictures = <span className="sv-stage-box" data-preview-slot={slot}>{kinds.map((kind, index) => <span key={kind.id} className="sv-stage-picture" data-on={index === current} style={{ "--r": kind.media.aspectRatio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <MotionMedia media={kind.media} active={active && index === current} cue={index === (current + 1) % kinds.length} priority={index === 0} className="sv-media" sizes={shape === "wide" ? "(max-width: 899px) 100vw, 58vw" : "(max-width: 899px) 70vw, 30vw"} onVideo={attach[index]} />
    {kind.film && <PlayDisc size="small" className="sv-stage-play play-disc-hover" />}
  </span>)}</span>;
  return <div className="sv-seq" data-shape={shape} data-running={running} style={{ "--hold": `${passage.hold}ms` } as CSSProperties}>
    <h1 className="sv-name">{name}</h1>
    <ol className="sv-kinds">{kinds.map((kind, index) => <li key={kind.id} data-on={index === current}>
      <a href={`#${kind.id}`} onPointerEnter={event => { if (event.pointerType === "mouse") setCurrent(index); }} onFocus={() => setCurrent(index)}>{kind[locale]}</a>
    </li>)}</ol>
    <div className="sv-screen">
      {film ? <FilmTrigger id={film.id} className="sv-stage" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>{pictures}</FilmTrigger> : <div className="sv-stage">{pictures}</div>}
      <p className="sv-credit"><strong>{title}</strong>{film ? <><span>{t(film.category, film.categoryNb)}</span><span>{film.duration}</span><span>{ratioLabel(passage.media.aspectRatio)}</span></> : <span>{passage.shows?.line[locale]}</span>}</p>
    </div>
    <p className="sv-say sv-lead">{lead}</p>
    <div className="sv-actions">{actions}</div>
  </div>;
}

/** The number to ring, as a plain link: the same wherever a page offers it. */
export function Call() {
  const { t } = useLanguage();
  return <a className="sv-call" href={contactPhoneHref}>{t("Call", "Ring")} {contactPhone}</a>;
}

/** Work as one line: the steps from first to last. Square, filled marks are the moments the client has something to do. */
export function Run({ title, steps }: { title: string; steps: { name: string; text: string; you?: string }[] }) {
  const line = useArrived<HTMLOListElement>(); const id = useId();
  return <section className="sv-run" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <ol className="sv-line" ref={line} style={{ "--n": steps.length } as CSSProperties}>{steps.map((step, index) => <li key={step.name} data-you={step.you ? true : undefined} style={{ "--i": index } as CSSProperties}>
      <h3>{step.name}</h3><p>{step.text}</p>{step.you && <p className="sv-you">{step.you}</p>}
    </li>)}</ol>
  </section>;
}

/** The four services as tabs at the head of each service page, and the number to ring. */
export function ServiceTabs({ current }: { current: string }) {
  const { locale, t } = useLanguage();
  const items = [...services.map(item => ({ href: `/services/${item.slug}`, slug: item.slug as string, label: item.short[locale] })), { href: cgiHref, slug: "3d-modellering", label: t("3D and CGI", "3D og CGI") }];
  return <nav className="sv-tabs" aria-label={t("Services", "Tjenester")}>
    <Link className="sv-tabs-all" href="/services">{t("Services", "Tjenester")}</Link>
    <ul>{items.map(item => <li key={item.slug}><Link href={item.href} aria-current={item.slug === current ? "page" : undefined}>{item.label}</Link></li>)}</ul>
    <a className="sv-tabs-call" href={contactPhoneHref}>{t("Call", "Ring")} {contactPhone}</a>
  </nav>;
}

/** The ask that ends every service page, the same on each: what decides the price, what we need to quote, and four ways
 *  to reach us, the phone first. `type` names the service in the brief form. */
export function Ask({ title, type, children }: { title: string; type: string; children: ReactNode }) {
  const { t } = useLanguage(); const id = useId();
  return <section className="sv-ask" aria-labelledby={id}>
    <div className="sv-ask-copy"><h2 id={id}>{title}</h2>{children}</div>
    <ul className="sv-ask-ways">
      <li><span>{t("Call", "Ring")}</span><a href={contactPhoneHref}>{contactPhone}</a></li>
      <li><span>{t("Write", "Skriv")}</span><a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>
      <li><span>{t("Meet", "Møt oss")}</span><BookMeeting>{t("Book a meeting", "Book et møte")}</BookMeeting></li>
      <li><span>{t("Form", "Skjema")}</span><Link href={`/contact?type=${encodeURIComponent(type)}`}>{t("Send a brief", "Send forespørsel")}<Arrow /></Link></li>
    </ul>
  </section>;
}
