"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import type { Service } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { PlayDisc, PlayGlyph } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, ServiceTabs, useArrived, type Words } from "./service-system";
import "./service-social.css";

// Social content (/services/sosialt). A feed: the thumb flicks past two empty posts and stops on one of our reels, which plays
// while its colours take the room. Three reels, one for each thing that stops a thumb. Under it a month's work as thirty small
// screens, and the ask. All the reels are on the work page.

const reel = (id: string, cut: string): MediaAsset => ({ ...originalFilm(id).media, src: `/media/klippet/${cut}.mp4`, poster: `/media/klippet/${cut}.webp`, mobileSrc: `/media/klippet/${cut}-mobile.mp4`, mobilePoster: `/media/klippet/${cut}-mobile.webp` });
// Each passage (scripts/encode-service-cards.py) shows what its line says. Ground and type are JØNK's own colours, from the reels.
const REELS: (Words & { film: string; media: MediaAsset; ground: string; type: string; text: Words })[] = [
  { film: "jonk-wingman", media: reel("jonk-wingman", "wingman-feed"), ground: "#05513e", type: "#fcc638", nb: "Første sekund", en: "First second", text: { nb: "Det beste kommer først.", en: "The best part comes first." } },
  { film: "jonk-10kr", media: reel("jonk-10kr", "10kr-feed"), ground: "#fcc638", type: "#05513e", nb: "Uten lyd", en: "No sound", text: { nb: "Teksten står i bildet.", en: "The words are in the picture." } },
  { film: "jonk-burgerbygg", media: reel("jonk-burgerbygg", "burgerbygg-feed"), ground: "#66d297", type: "#101b1e", nb: "Siste sekund", en: "Last second", text: { nb: "Folk vil se hvordan det ender.", en: "People want to see how it ends." } },
];

function Feed({ name }: { name: string }) {
  const { locale, t } = useLanguage(); const { playing, reduced } = useMotion(); const { slot, active } = useSlot();
  // A feed only runs one way: `at` counts the reels it has stopped on, and `landed` is the stop it last came to rest at.
  const [{ at, current, last }, setStop] = useState({ at: 0, current: 0, last: -1 });
  const go = useCallback((index: number) => setStop(stop => stop.current === index ? stop : { at: stop.at + 1, current: index, last: stop.current }), []);
  const [landed, setLanded] = useState(-1); const [held, setHeld] = useState(false);
  const still = landed === at; const running = active && playing && still;
  const track = useRef<HTMLDivElement>(null); const rules = useRef<HTMLOListElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [attach] = useState(() => REELS.map((_, index) => (video: HTMLVideoElement | null) => { videos.current[index] = video; }));
  // The flicks are the stylesheet's, a transition of the track. When they are over, or where there are none, the reel has landed.
  useEffect(() => {
    let live = true; const land = () => { if (live) setLanded(at); };
    Promise.all(track.current!.getAnimations().map(animation => animation.finished)).then(land, land);
    return () => { live = false; };
  }, [at]);
  // While a reel plays its line fills, as a story's does. The ones that have left are wound back to their first frame.
  useEffect(() => {
    const video = videos.current[current]; if (!running || !video) return;
    videos.current.forEach((other, index) => { if (index !== current && other?.readyState) other.currentTime = 0; });
    const line = rules.current?.querySelector<HTMLElement>("[data-on='true'] i"); let frame = 0;
    const follow = () => { if (video.duration) line?.style.setProperty("--now", (video.currentTime / video.duration).toFixed(3)); frame = requestAnimationFrame(follow); };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [running, current]);
  // At its end the thumb moves on, but never while the pointer is on the reel.
  useEffect(() => {
    const video = videos.current[current]; if (!running || held || !video) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const leave = () => { timer = setTimeout(() => go((current + 1) % REELS.length), 700); };
    if (video.ended) leave(); else video.addEventListener("ended", leave);
    return () => { clearTimeout(timer); video.removeEventListener("ended", leave); };
  }, [running, held, current, go]);
  const pick = (index: number) => {
    const video = videos.current[index]; if (index !== current) go(index);
    else if (video && running) { video.currentTime = 0; video.play().catch(() => {}); }
  };

  const film = originalFilm(REELS[current].film); const title = displayFilmTitle(film.id);
  return <div className="so-stage" data-first={at === 0 || undefined} data-still={still} style={{ "--ground": REELS[current].ground, "--type": REELS[current].type, "--at": at } as CSSProperties}>
    <h1 className="sv-name">{name}</h1>
    <p className="so-headline">{t("Stop", "Stopp")}<br />{t("the thumb.", "tommelen.")}</p>
    <ol ref={rules} className="so-rules">{REELS.map((item, index) => <li key={item.film} data-on={index === current} data-past={index < current || undefined}>
      <button type="button" aria-pressed={index === current} onClick={() => pick(index)}><i key={index === current ? at : "off"} /><strong>{item[locale]}</strong>{" "}<span>{item.text[locale]}</span></button>
    </li>)}</ol>
    <div className="so-feed" data-preview-slot={slot} onPointerEnter={event => { if (event.pointerType === "mouse") setHeld(true); }} onPointerLeave={() => setHeld(false)}>
      {/* A stop is three posts on from the last: two empty ones, then a reel. A reel that waits its turn lies hidden under the
          one on screen, so its film is loaded when it is needed. */}
      <div ref={track} className="so-track" aria-hidden="true">
        {[at - 2, at - 1, at].flatMap(gap => [1, 2].map(post => <span key={`${(gap + 3) % 3}-${post}`} className="so-post" style={{ "--post": gap * 3 + post } as CSSProperties}><span className="so-blank" /></span>))}
        {REELS.map((item, index) => { const on = index === current; const left = index === last && !still; return <span key={item.film} className="so-post" data-wait={!on && !left || undefined} style={{ "--post": 3 * (left ? at - 1 : at) } as CSSProperties}>
          <span className="so-reel"><MotionMedia media={reduced ? originalFilm(item.film).media : item.media} active={on && still && active} cue={on || index === (current + 1) % REELS.length} loop={false} priority={index === 0 && "eager"} className="sv-media" sizes="(max-width: 699px) 50vw, 26vw" onVideo={attach[index]} /></span>
        </span>; })}
      </div>
      <i key={at} className="so-thumb" aria-hidden="true" />
      <FilmTrigger id={film.id} className="so-open" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}><PlayDisc size="small" /></FilmTrigger>
    </div>
  </div>;
}

// A month in days: what each is for, and the ones a video goes out on.
const POSTS = [14, 17, 20, 23, 26, 29];
function Month() {
  const { t } = useLanguage(); const days = useArrived<HTMLDivElement>();
  const stretches = [
    { key: "plan", name: "Plan", to: 5, text: t("Ideas and series for the weeks ahead.", "Ideer og serier for ukene som kommer.") },
    { key: "shoot", name: t("Shoot", "Opptak"), to: 7, text: t("One day gives content for several weeks.", "Én dag gir innhold til flere uker.") },
    { key: "edit", name: t("Edit", "Klipp"), to: 12, text: t("9:16, captioned, and framed clear of the app's buttons.", "9:16, tekstet, og med bildet fritt for appens knapper.") },
    { key: "out", name: t("Out", "Ut"), to: 30, text: t("While the videos go out, we plan the next shoot.", "Mens videoene går ut, planlegger vi neste opptak.") },
  ];
  return <section className="so-month" aria-labelledby="so-month-title">
    <h2 id="so-month-title">{t("A month with us", "En måned med oss")}</h2>
    <div ref={days} className="so-days" aria-hidden="true">{Array.from({ length: 30 }, (_, index) => { const day = index + 1; const post = POSTS.includes(day);
      return <span key={day} className={`so-day so-${post ? "sent" : stretches.find(stretch => day <= stretch.to)!.key}`} style={{ "--i": index } as CSSProperties}>{post && <PlayGlyph />}{day}</span>; })}</div>
    <ol className="so-parts">{stretches.map(stretch => <li key={stretch.key}><h3><i className={`so-day so-${stretch.key === "out" ? "sent" : stretch.key}`} aria-hidden="true" />{stretch.name}</h3><p>{stretch.text}</p></li>)}</ol>
    <p className="so-incl">{t("Included: ideas for short-form, reels and series, and new edits of footage you already have.", "I pakken: ideer til kortformat, reels og serier, og nye klipp av opptak dere allerede har.")}</p>
  </section>;
}

export function SocialService({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <SiteFrame className="sv-page so-page" invite={false}>
    <header>
      <ServiceTabs current={service.slug} />
      <Feed name={service.title[locale]} />
      <div className="sv-intro"><p className="sv-say">{service.lead[locale]}</p><div className="sv-actions"><Link className="sv-go" href="/work#reels">{t("See all the reels", "Se alle reelsene")}<Arrow /></Link><Call /></div></div>
    </header>

    <Month />

    <Ask type={service.type} title={t("What does it cost?", "Hva koster det?")}>
      <p>{t("The price follows the number of shoot days and videos in a month.", "Prisen følger antall opptaksdager og videoer i måneden.")}</p>
      <p>{t("Say how often you want to publish, and we work backwards to a plan and a quote.", "Si hvor ofte dere vil publisere, så regner vi oss bakover til en plan og et tilbud.")}</p>
    </Ask>
  </SiteFrame>;
}
