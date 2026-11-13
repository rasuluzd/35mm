"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { openingEdits } from "@/lib/home-program";
import { originalFilm } from "@/lib/original-films";
import type { Service } from "@/lib/services";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { SiteFrame } from "./site-content";
import { Arrow } from "./service-kit";
import { Ask, Call, Frame, Phone, Sequence, ServiceTabs, Together, type Passage } from "./service-system";
import "./service-social.css";

// Social content (/services/sosialt). The same opening as the film page, turned upright: the kinds of short-form we make,
// each shown by a vertical passage (a JØNK event, and the hero's portrait reframes of Dårlig taper and Operation Deichman,
// cut by scripts/encode-klippet.py). Then each kind with its videos, a month as a dial, and the ask.
const upright = (id: string, edit: { src: string; poster: string }, ratio: string): MediaAsset => ({ ...originalFilm(id).media, src: edit.src, poster: edit.poster, mobileSrc: undefined, mobilePoster: undefined, aspectRatio: ratio });
const bjorvika = originalFilm("jonk-bjorvika").media;
const KINDS: Passage[] = [
  { id: "lanseringer", en: "Launches", nb: "Lanseringer", film: "jonk-bjorvika", media: upright("jonk-bjorvika", { src: bjorvika.mobileSrc!, poster: bjorvika.mobilePoster! }, "9 / 16"), hold: 5950 },
  { id: "sketsjer", en: "Sketches", nb: "Sketsjer", film: "darlig-taper", media: upright("darlig-taper", { src: openingEdits["darlig-taper"].mobileSrc, poster: openingEdits["darlig-taper"].mobilePoster }, "2 / 3"), hold: 6880 },
  { id: "portretter", en: "Portraits", nb: "Portretter", film: "hoang", media: upright("hoang", { src: openingEdits.hoang.mobileSrc, poster: openingEdits.hoang.mobilePoster }, "2 / 3"), hold: 7200 },
];

// A month on the dial, in days: planning, the shoot, the edit, and the weeks the videos go out (while the next is planned).
const DAYS = 30;
const point = (r: number, day: number) => { const a = day / DAYS * 2 * Math.PI; return [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map(v => v.toFixed(2)).join(" "); };
const arc = (r: number, from: number, to: number) => `M ${point(r, from)} A ${r} ${r} 0 ${to - from > DAYS / 2 ? 1 : 0} 1 ${point(r, to)}`;
const POSTS = [14, 17, 20, 23, 26, 29];

/** A month as a dial: thirty days round the rim, the four stretches of work as arcs, the videos going out as small
 *  upright marks. A hand goes round once every sixteen seconds; the stretch it is in lights in the list. */
function Month() {
  const { t } = useLanguage();
  const stretches = [
    { key: "plan", name: "Plan", from: 0, to: 5, text: t("Ideas and series for the weeks ahead.", "Ideer og serier for ukene som kommer.") },
    { key: "shoot", name: t("Shoot", "Opptak"), from: 5, to: 7, text: t("One day gives content for several weeks.", "Én dag gir innhold til flere uker.") },
    { key: "edit", name: t("Edit", "Klipp"), from: 7, to: 12, text: t("9:16, captioned, and framed clear of the app's buttons.", "9:16, tekstet, og med bildet fritt for appens knapper.") },
    { key: "out", name: t("Out", "Ut"), from: 12, to: 30, text: t("While the videos go out, we plan the next shoot.", "Mens videoene går ut, planlegger vi neste opptak.") },
  ];
  return <section className="so-month" aria-labelledby="so-month-title">
    <div className="so-dial" aria-hidden="true">
      <svg viewBox="0 0 400 400">
        {Array.from({ length: DAYS }, (_, day) => <path key={day} className={day % 7 === 0 ? "so-tick so-tick-week" : "so-tick"} d={`M ${point(day % 7 === 0 ? 168 : 174, day)} L ${point(186, day)}`} />)}
        {stretches.map(stretch => <path key={stretch.key} className={`so-arc so-arc-${stretch.key}`} d={arc(148, stretch.from + .15, stretch.to - .15)} />)}
        {POSTS.map(day => <rect key={day} className="so-post" x="-5" y="-9" width="10" height="18" rx="2" transform={`translate(${point(124, day)}) rotate(${day / DAYS * 360})`} style={{ "--at": `${day / DAYS * 16 - 16}s` } as CSSProperties} />)}
      </svg>
      <span className="so-hand" />
      {stretches.map(stretch => { const a = (stretch.from + stretch.to) / 2 / DAYS * 2 * Math.PI; return <b key={stretch.key} className="so-dial-label" style={{ left: `${(50 + 23 * Math.sin(a)).toFixed(1)}%`, top: `${(50 - 23 * Math.cos(a)).toFixed(1)}%` }}>{stretch.name}</b>; })}
      <strong>{t("One month", "En måned")}</strong>
    </div>
    <div className="so-month-copy">
      <h2 id="so-month-title">{t("A month with us", "En måned med oss")}</h2>
      <ol>{stretches.map(stretch => <li key={stretch.key} className={`so-${stretch.key}`}><h3>{stretch.name}</h3><p>{stretch.text}</p></li>)}</ol>
      <p className="so-incl">{t("Included: ideas for short-form, reels and series, and new edits of footage you already have.", "I pakken: ideer til kortformat, reels og serier, og nye klipp av opptak dere allerede har.")}</p>
    </div>
  </section>;
}

export function SocialService({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <SiteFrame className="sv-page so-page" invite={false}>
    <header><ServiceTabs current={service.slug} /><Sequence name={service.title[locale]} kinds={KINDS} shape="tall" lead={service.lead[locale]} actions={<Call />} /></header>

    <section id="lanseringer" className="so-kind" aria-labelledby="so-jonk-title">
      <div className="sv-head">
        <h2 id="so-jonk-title">{t("Launches, events and the menu", "Lanseringer, events og meny")}</h2>
        <p className="sv-text">{t("For JØNK we film what happens in the chain: a new restaurant, ten-kroner burgers on opening day, the events, and what is new on the menu.", "For JØNK filmer vi det som skjer i kjeden: en ny restaurant, burgere til ti kroner på åpningsdagen, eventene og det som er nytt på menyen.")}</p>
      </div>
      <Together className="so-rail">{["jonk-grorud", "jonk-10kr", "jonk-gulldressen", "jonk-kombo", "jonk-wingman"].map(id => <Phone key={id} id={id} />)}</Together>
      <Link className="sv-go" href={workPath("jonk")}>{t("All the JØNK videos", "Alle JØNK-videoene")}<Arrow /></Link>
    </section>

    <section id="sketsjer" className="so-kind" aria-labelledby="so-sketch-title">
      <div className="sv-head">
        <h2 id="so-sketch-title">{t("Sketches and short fiction", "Sketsjer og kortfiksjon")}</h2>
        <p className="sv-text">{t("A script, lines, and captions in the picture. Brødre is about friendship, Dårlig taper is a small comedy from the basketball court, and Lokern is a short night outside a blue door.", "Manus, replikker og teksting i bildet. Brødre handler om samhold, Dårlig taper er en liten komedie fra basketballbanen, og Lokern er en kort natt utenfor en blå dør.")}</p>
      </div>
      <Together className="sv-row"><Frame id="darlig-taper" sizes="(max-width: 699px) 100vw, 30vw" /><Frame id="brodre" sizes="(max-width: 699px) 100vw, 34vw" /><Frame id="lokern" sizes="(max-width: 699px) 100vw, 36vw" /></Together>
    </section>

    <section id="portretter" className="so-kind" aria-labelledby="so-portrait-title">
      <div className="sv-head">
        <h2 id="so-portrait-title">{t("Portraits and places", "Portretter og steder")}</h2>
        <p className="sv-text">{t("A person or a place, short enough to be watched to the end in the feed: a man among the escalators at Deichman, a night in Tokyo, a face under a streetlight.", "En person eller et sted, kort nok til å ses ferdig i feeden: en mann blant rulletrappene på Deichman, en natt i Tokyo, et ansikt under en gatelykt.")}</p>
      </div>
      <Together className="sv-row"><Frame id="hoang" sizes="(max-width: 699px) 100vw, 33vw" /><Frame id="tokyo" sizes="(max-width: 699px) 100vw, 33vw" /><Frame id="gatelys" sizes="(max-width: 699px) 100vw, 33vw" /></Together>
    </section>

    <Month />

    <Ask type={service.type} title={t("What does it cost?", "Hva koster det?")}>
      <p>{t("The price follows the number of shoot days and videos in a month.", "Prisen følger antall opptaksdager og videoer i måneden.")}</p>
      <p>{t("Say how often you want to publish, and we work backwards to a plan and a quote.", "Si hvor ofte dere vil publisere, så regner vi oss bakover til en plan og et tilbud.")}</p>
    </Ask>
  </SiteFrame>;
}
