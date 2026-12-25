"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import type { MediaAsset } from "@/lib/projects";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import type { Service } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { PlayDisc } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, Run, ServiceTabs, type Words } from "./service-system";
import "./service-film.css";

// Film production (/services/film). One scene stands here twice: as it is written, on paper, and as it was filmed, on the
// other side of the 35mm seam. Under it the three kinds of film as words, each opening one film; a production as one line;
// and the ask. The films themselves are on the work page.

// The car scene of Savastan with its own cuts (scripts/encode-service-cards.py), and the same scene set as a script. What is
// said is what is said in the film, which has it as subtitles. `from` is the frame of the loop where the picture gets there.
const scene = "/media/klippet/savastan-scene";
const SCENE: MediaAsset = { ...originalFilm("savastan").media, src: `${scene}.mp4`, poster: `${scene}.webp`, mobileSrc: `${scene}-mobile.mp4`, mobilePoster: `${scene}-mobile.webp` };
const FPS = 24000 / 1001;
const FRAMES = 160;
const LINES: (Words & { who?: Words; from: number })[] = [
  { nb: "En bil bremser ved fortauet.", en: "A car pulls up at the kerb.", from: 0 },
  { who: { nb: "Sjåføren", en: "The driver" }, nb: "Yo Patz! Hopp inn!", en: "Yo Patz! Get in!", from: 18 },
  { who: { nb: "Patz", en: "Patz" }, nb: "Aiaa, hva skjeee –", en: "Aiaa, what's uuup –", from: 42 },
  { nb: "På brystet til sjåføren: SAVASTAN.", en: "On the driver's chest: SAVASTAN.", from: 91 },
  { nb: "Patz peker på jakka. Så på seg selv.", en: "Patz points at it. Then at himself.", from: 143 },
];

function Scene({ name }: { name: string }) {
  const { locale, t } = useLanguage(); const { playing } = useMotion(); const { slot, active } = useSlot();
  const film = originalFilm("savastan"); const title = displayFilmTitle(film.id);
  const script = useRef<HTMLDivElement>(null); const video = useRef<HTMLVideoElement | null>(null);
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; }, []);
  const running = active && playing;
  // A marker pen follows the script while the scene plays: it crosses a line as the picture reaches it, and rests on it
  // until the picture moves on.
  useEffect(() => {
    if (!running) return;
    const lines = [...script.current?.querySelectorAll("mark") ?? []]; const drawn = lines.map(() => "");
    const draw = (index: number, read: string) => { if (drawn[index] !== read) lines[index].style.setProperty("--read", drawn[index] = read); };
    let frame = 0;
    const follow = () => {
      const player = video.current; const at = player && !player.paused && player.readyState > 1 ? player.currentTime * FPS : -1;
      LINES.forEach(({ from }, index) => {
        const to = LINES[index + 1]?.from ?? FRAMES;
        draw(index, at < from || at >= to ? "0" : Math.min(1, (at - from) / Math.min(to - from, 15)).toFixed(3));
      });
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => { cancelAnimationFrame(frame); lines.forEach(line => line.style.removeProperty("--read")); };
  }, [running]);
  return <div className="sf-stage">
    <div className="sf-paper">
      <h1 className="sv-name">{name}</h1>
      <p className="sf-headline">{t("From words", "Fra ord")} <br />{t("to film.", "til film.")}</p>
      <div ref={script} className="sf-script">
        <p>{t("EXT. STREET, OSLO – DAY", "EXT. GATE, OSLO – DAG")}</p>
        {LINES.map(line => <p key={line.from} className={line.who && "sf-says"}>{line.who && <span>{line.who[locale]}</span>}<mark>{line[locale]}</mark></p>)}
      </div>
    </div>
    <FilmTrigger id={film.id} className="sf-film" label={t(`Play ${title}, ${film.duration}`, `Spill ${title}, ${film.duration}`)}>
      <span className="sf-picture" data-preview-slot={slot}><MotionMedia media={SCENE} active={active} priority className="sv-media" sizes="(max-width: 699px) 100vw, 57vw" onVideo={attach} /></span>
      <span className="sf-tag"><span><strong>{title}</strong>{film.duration}</span><PlayDisc size="small" /></span>
    </FilmTrigger>
  </div>;
}

// The three kinds, each with one film to see.
const KINDS: (Words & { id: string; film: string; text: Words })[] = [
  { id: "reklamefilm", film: "megamo", nb: "Reklamefilm", en: "Commercials", text: { nb: "Ett poeng og kort tid. Det som ikke hjelper, klipper vi bort.", en: "One point and not much time. What doesn't help is cut." } },
  { id: "produktfilm", film: "fairlane", nb: "Produktfilm", en: "Product films", text: { nb: "Så tett på at man ser hva det er laget av.", en: "Close enough to see what it is made of." } },
  { id: "kortfilm", film: "ilden", nb: "Kortfilm", en: "Short films", text: { nb: "For historier som trenger mer enn tretti sekunder.", en: "For stories that need more than thirty seconds." } },
];

export function FilmService({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <SiteFrame className="sv-page sf-page" invite={false}>
    <header>
      <ServiceTabs current={service.slug} />
      <Scene name={service.title[locale]} />
      <div className="sv-intro"><p className="sv-say">{service.lead[locale]}</p><div className="sv-actions"><Link className="sv-go" href="/work">{t("See the films", "Se filmene")}<Arrow /></Link><Call /></div></div>
    </header>

    <ul className="sf-kinds">{KINDS.map(kind => { const film = originalFilm(kind.film); return <li key={kind.id} id={kind.id}>
      <FilmTrigger id={film.id} className="sf-kind">
        <h2><mark>{kind[locale]}</mark></h2><p>{kind.text[locale]}</p>
        <span className="sf-see"><PlayDisc /><span><span className="sr-only">{t("Play", "Spill")} </span><strong>{displayFilmTitle(film.id)}</strong> {film.duration}</span></span>
      </FilmTrigger>
    </li>; })}</ul>

    <Run title={t("How a production runs", "Slik går en produksjon")} steps={[
      { name: t("The conversation", "Samtalen"), text: t("What the film should do, where it will be shown and when it has to be out.", "Hva filmen skal gjøre, hvor den skal vises og når den må være ute."), you: t("You tell us", "Dere forteller") },
      { name: t("Idea and plan", "Idé og plan"), text: t("We write the idea and plan every shot before the camera rolls.", "Vi skriver idéen og planlegger hvert bilde før kamera ruller."), you: t("You see the plan first", "Dere ser planen først") },
      { name: t("The shoot", "Opptak"), text: t("Direction, camera and light. We see the picture as it will look, take by take.", "Regi, foto og lys. Vi ser bildet slik det blir, opptak for opptak.") },
      { name: t("The edit", "Klipp"), text: t("A draft goes to you. We keep cutting until the film is locked.", "Et utkast går til dere. Vi klipper videre til filmen er låst."), you: t("You comment", "Dere kommenterer") },
      { name: t("Delivery", "Levering"), text: t("Colour, sound and graphics. Then the files, in the formats you need.", "Farge, lyd og grafikk. Så filene, i formatene dere trenger.") },
    ]} />

    <Ask type={service.type} title={t("What does a film cost?", "Hva koster en film?")}>
      <p>{t("The price follows the shoot days, how many people are needed, and how much is made in post.", "Prisen følger opptaksdagene, hvor mange som må være med, og hvor mye som lages i etterarbeidet.")}</p>
      <p>{t("Three things are enough for a quote: what the film should do, where it will be shown and when it has to be out.", "Tre ting holder for å få et tilbud: hva filmen skal gjøre, hvor den skal vises og når den må være ute.")}</p>
    </Ask>
  </SiteFrame>;
}
