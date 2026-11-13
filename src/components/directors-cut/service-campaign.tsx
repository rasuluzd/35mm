"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { MediaAsset } from "@/lib/projects";
import { jonkViewsOf } from "@/lib/jonk";
import { originalFilm } from "@/lib/original-films";
import type { Service } from "@/lib/services";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, Frame, Phone, Run, ServiceTabs, Together, useArrived } from "./service-system";
import "./service-campaign.css";

// Campaigns (/services/kampanje): what a whole campaign is, shown through four of them. The page is 35MM's ink; each
// campaign stands in its own client's colours, with a device taken from the campaign itself: Oskar mot Mathea is the
// duel on the diagonal of its own end card, the World Cup offer is a team sheet, PUMA is its line, and Motionview ×
// Festningen is the magazine it was handed out as. Every fact in the copy is read off the videos.

// Where each line of the headline comes to rest, in hundredths of the measure: on a wide screen, and on a phone.
const STAIR = { nb: [[0, 0], [14, 9], [30, 4], [50, 40]], en: [[0, 0], [14, 9], [30, 4], [50, 30]] };
// Views read off Instagram (src/lib/jonk.ts), rounded down to the thousand so the line stays true as counts are updated.
const seen = (ids: string[], locale: string) => (Math.floor(jonkViewsOf(ids) / 1000) * 1000).toLocaleString(locale === "nb" ? "nb-NO" : "en-GB");
const loop = (name: string, ratio: string, alt: string, mobile = true): MediaAsset => ({
  src: `/media/${name}.mp4`, poster: `/media/${name}.webp`, ...(mobile ? { mobileSrc: `/media/${name}-mobile.mp4`, mobilePoster: `/media/${name}-mobile.webp` } : {}),
  aspectRatio: ratio, position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

/** A passage of a film, in its own ratio and named for what it shows; a press plays the film from there. */
function Passage({ id, media, start, label, sizes }: { id: string; media: MediaAsset; start: number; label: string; sizes: string }) {
  const { t } = useLanguage(); const { slot, active } = useSlot(); const film = originalFilm(id);
  return <figure className="cc-passage" style={{ "--cc-ratio": media.aspectRatio } as CSSProperties}>
    <FilmTrigger id={id} start={start} className="cc-passage-screen" label={t(`Play ${film.title} from ${label}`, `Spill ${film.title} fra ${label.toLowerCase()}`)}>
      <span className="cc-passage-picture" data-preview-slot={slot}><MotionMedia media={media} active={active} className="sv-media" sizes={sizes} /></span>
      <PlayDisc size="small" className="sv-frame-play play-disc-hover" />
    </FilmTrigger>
    <figcaption>{label}</figcaption>
  </figure>;
}

/** The facts under a campaign: how many videos and how many watched, in display numerals. */
function Facts({ items }: { items: { n: string; label: string }[] }) {
  return <p className="cc-facts">{items.map(item => <span key={item.label}><b>{item.n}</b>{item.label}</span>)}</p>;
}

function Case({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  return <article id={id} className={`cc ${className}`} aria-labelledby={`${id}-title`}>{children}</article>;
}

/** Oskar mot Mathea (JØNK). The key visual is the campaign's own end card: JØNK green and yellow on a diagonal, the name
 *  cut by it (yellow on green, green on yellow). The five videos stand in front of it on a cream shelf, on the campaign's line. */
function Duel() {
  const { locale, t } = useLanguage(); const track = useArrived<HTMLDivElement>();
  const phases = [
    { label: t("Teaser", "Teaser"), ids: ["jonk-sheriff"] },
    { label: t("Launch 8 April", "Lansering 8. april"), ids: ["jonk-oskar-mathea"] },
    { label: t("Under way", "Underveis"), ids: ["jonk-oskar", "jonk-mathea", "jonk-smakstest"] },
  ];
  const ids = phases.flatMap(phase => phase.ids);
  const title = <><span>Oskar {t("vs", "mot")}</span><span>Mathea</span></>;
  const tags = <p className="cc-tags"><span>JØNK</span><span>{t("8 April – 8 May", "8. april – 8. mai")}</span></p>;
  return <Case id="oskar-mot-mathea" className="cc-om">
    <div className="cc-key">
      {tags}
      <h2 id="oskar-mot-mathea-title" className="cc-om-title">{title}</h2>
      {/* The same name again, in green, shown only where the yellow lies: the seam cuts the letters. */}
      <div className="cc-key-cut" aria-hidden="true"><div className="cc-tags-space">{tags}</div><p className="cc-om-title">{title}</p></div>
    </div>
    <div className="cc-shelf">
      <Together className="cc-track">
        <div className="cc-track-row" ref={track}>{phases.map((phase, index) => <div key={phase.label} className="cc-phase" style={{ "--n": phase.ids.length, "--i": index } as CSSProperties}>
          <div className="cc-phase-phones">{phase.ids.map(id => <Phone key={id} id={id} />)}</div>
          <span className="cc-phase-mark">{phase.label}</span>
        </div>)}<span className="cc-phase-end">{t("8 May", "8. mai")}</span></div>
      </Together>
      <div className="cc-copy">
        <p className="cc-say">{t("Oskar and Mathea each get their own burger at JØNK, and for a month they compete over who sells more. Anyone who buys can win a golden ticket.", "Oskar og Mathea får hver sin burger på JØNK, og i en måned konkurrerer de om hvem som selger flest. Den som kjøper, kan vinne en gullbillett.")}</p>
        <p>{t("Five videos carry it: a teaser before the start, the launch, a film for each burger and a taste test while it runs.", "Fem videoer bærer den: en teaser før start, lanseringen, en film per burger og en smakstest mens den pågår.")}</p>
        <Facts items={[{ n: String(ids.length), label: t("videos", "videoer") }, { n: `${seen(ids, locale)}+`, label: t("views on Instagram", "visninger på Instagram") }]} />
        <Link className="sv-go" href={workPath("jonk")}>{t("All the JØNK videos", "Alle JØNK-videoene")}<Arrow /></Link>
      </div>
    </div>
  </Case>;
}

/** Vinner Norge, vinner du (JØNK, the World Cup). The offer's own line in the red of the Norway shirt, then the five videos
 *  as a team sheet: each with its number and its position, standing on the halfway line. */
function TeamSheet() {
  const { locale, t } = useLanguage(); const pitch = useArrived<HTMLDivElement>();
  const team = [
    { id: "jonk-brasil", role: t("The offer", "Tilbudet") },
    { id: "jonk-premien", role: t("The prize", "Premien") },
    { id: "texyy", role: t("The burger", "Burgeren") },
    { id: "jonk-mal", role: t("The goal", "Målet") },
    { id: "jonk-apent", role: t("Open late", "Åpent til 02") },
  ];
  const ids = team.map(player => player.id);
  return <Case id="vinner-norge" className="cc-vm">
    <div className="cc-vm-head">
      <p className="cc-tags"><span>JØNK</span><span>{t("World Cup · Norway – Brazil", "VM · Norge – Brasil")}</span></p>
      <h2 id="vinner-norge-title" className="cc-vm-line"><span>{t("If Norway wins,", "Vinner Norge,")}</span><span>{t("you win.", "vinner du.")}</span></h2>
      <div className="cc-copy">
        <p className="cc-say">{t("Buy a Helt Texas in the JØNK app on match day, and you get a free burger if Norway wins.", "Kjøp en Helt Texas i JØNK-appen på kampdagen, så får du en gratis burger hvis Norge vinner.")}</p>
        <p>{t("Around the offer: a host in the national shirt, a goal on a phone, an animated prize, the burger itself, and opening until two, Friday to Sunday.", "Rundt tilbudet: en vert i landslagsdrakt, et mål på mobilen, en animert premie, burgeren selv, og åpent til klokka to fredag til søndag.")}</p>
        <Facts items={[{ n: String(ids.length), label: t("videos", "videoer") }, { n: `${seen(ids, locale)}+`, label: t("views on Instagram", "visninger på Instagram") }]} />
      </div>
    </div>
    <div className="cc-vm-pitch" ref={pitch}>
      <svg className="cc-vm-lines" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 200H1000" /><circle cx="500" cy="200" r="120" /><circle cx="500" cy="200" r="4" /></svg>
      <Together className="cc-vm-team">{team.map((player, index) => <div key={player.id} className="cc-vm-player" style={{ "--i": index } as CSSProperties}>
        <span className="cc-vm-n" aria-hidden="true">{index + 1}</span>
        <Phone id={player.id} role={player.role} />
      </div>)}</Together>
    </div>
    <p className="cc-vm-terms"><span>{t("Free burger if Norway wins", "Gratis burger ved norsk seier")}</span><span>{t("Collect it Monday 6 July from 11:00", "Hentes mandag 6. juli fra kl. 11")}</span><span>{t("At every JØNK", "På alle JØNK")}</span></p>
  </Case>;
}

/** Everybody wants a pair (PUMA). Paper and ink, as on the campaign's own page: the line, the film where its object
 *  belongs, the pickup slip from the film's notice, and two passages. */
function Line() {
  const { t } = useLanguage(); const film = originalFilm("pakken");
  return <Case id="everybody-wants-a-pair" className="cc-pa">
    <div className="cc-pa-top"><span className="cc-mark" role="img" aria-label="PUMA" /><p className="cc-tags"><span>PUMA</span><span>{t("Campaign film", "Kampanjefilm")} · {film.duration}</span></p></div>
    <h2 id="everybody-wants-a-pair-title" className="sr-only">Everybody wants a pair</h2>
    <div className="cc-pa-grid">
      <p className="cc-pa-line" aria-hidden="true"><span>Everybody</span><span>wants</span><span>a pair.</span></p>
      <Frame id="pakken" className="cc-pa-film" sizes="(max-width: 899px) 100vw, 56vw" />
      <dl className="cc-pa-slip">
        <div><dt>{t("Pickup code", "Hentekode")}</dt><dd>847291</dd></div>
        <div><dt>{t("Pickup point", "Hentested")}</dt><dd>Bunnpris</dd></div>
      </dl>
      <div className="cc-copy">
        <p className="cc-say">{t("One parcel is waiting at Bunnpris, and everybody wants it.", "Én pakke venter på Bunnpris, og alle vil ha den.")}</p>
        <p>{t("The main film follows the pickup slip, the chase through the courtyards and the box that opens at the end.", "Hovedfilmen følger hentelappen, jakten gjennom bakgårdene og esken som åpnes til slutt.")}</p>
        <Link className="sv-go" href={workPath("pakken")}>{t("See the campaign", "Se kampanjen")}<Arrow /></Link>
      </div>
      <Together className="cc-pa-passages">
        <Passage id="pakken" start={29} media={loop("films/pakken-jakten", "16 / 9", "A runner with a shoebox comes down a ramp, three friends close behind.")} label={t("The chase", "Jakten")} sizes="(max-width: 899px) 50vw, 22vw" />
        <Passage id="pakken" start={54} media={loop("films/pakken-paret", "16 / 9", "A shoebox opens on a pair of suede sneakers in a courtyard.")} label={t("The pair", "Paret")} sizes="(max-width: 899px) 50vw, 22vw" />
      </Together>
    </div>
  </Case>;
}

/** Motionview × Festningen. Set as the magazine the campaign was handed out as: a spread on Motionview's orange, the film on
 *  one page and the magazine's graphics on the other, with running heads and folios. */
function Spread() {
  const { t } = useLanguage();
  return <Case id="dor-til-dor" className="cc-mv">
    <div className="cc-mv-head">
      <p className="cc-tags"><span>Motionview × Festningen</span><span>{t("4–5 September", "4.–5. september")}</span></p>
      <h2 id="dor-til-dor-title" className="cc-mv-title">{t("Door to door", "Dør til dør")}</h2>
    </div>
    <Together className="cc-mv-spread">
      <div className="cc-mv-page"><p className="cc-mv-run"><span>STHU Magazine</span><span>2</span></p><Frame id="the-team" sizes="(max-width: 899px) 100vw, 42vw" /></div>
      <div className="cc-mv-page"><p className="cc-mv-run"><span>{t("4–5 September", "4.–5. september")}</span><span>3</span></p>
        <Passage id="the-team" start={16} media={loop("klippet/the-team-campaign", "5 / 4", "Magazine pages, a product board and the Motionview title.", false)} label={t("The magazine and the graphics", "Magasinet og grafikken")} sizes="(max-width: 899px) 100vw, 42vw" />
      </div>
    </Together>
    <div className="cc-copy">
      <p className="cc-say">{t("STHU takes over Festningen on 4⁠–⁠5 September. The campaign is a magazine handed out door to door.", "STHU tar over Festningen 4.⁠–⁠5. september. Kampanjen er et magasin som deles ut dør til dør.")}</p>
      <p>{t("The film follows the hand-out, and the magazine, Motionview's clothes and the graphics go into it as one.", "Filmen følger utdelingen, og magasinet, klærne fra Motionview og grafikken går inn i den som én ting.")}</p>
      <Link className="sv-go" href={workPath("the-team")}>{t("See the film", "Se filmen")}<Arrow /></Link>
    </div>
  </Case>;
}

export function CampaignService({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  const headline = locale === "nb" ? ["Gi folk", "noe å", "bli med", "på."] : ["Give people", "something", "to be", "part of."];
  return <SiteFrame className="sv-page sc-page" invite={false}>
    <header className="sc-open">
      <ServiceTabs current={service.slug} />
      <div className="sc-intro">
        <h1 className="sv-name">{service.title[locale]}</h1>
        <p className="sc-headline">{headline.map((line, index) => <span key={line} style={{ "--x": STAIR[locale][index][0], "--xm": STAIR[locale][index][1] } as CSSProperties}>{line}</span>)}</p>
        <div className="sc-lead"><p className="sv-say">{service.lead[locale]}</p><div className="sv-actions"><a className="sv-go" href="#oskar-mot-mathea">{t("See four campaigns", "Se fire kampanjer")}</a><Call /></div></div>
      </div>
    </header>

    <Duel />
    <TeamSheet />
    <Line />
    <Spread />

    <Run title={t("How a campaign runs", "Slik går en kampanje")} steps={[
      { name: t("The idea", "Idéen"), text: t("What people are invited to join, and why they should care.", "Det folk skal bli med på, og hvorfor de skal bry seg."), you: t("You approve the idea", "Dere godkjenner idéen") },
      { name: t("The plan", "Planen"), text: t("Which films, where they go out and when. All of it is planned before the shoot.", "Hvilke filmer, hvor de skal ut og når. Alt planlegges før opptak.") },
      { name: t("The shoot", "Opptak"), text: t("The films are shot together, so the campaign looks like one thing everywhere.", "Filmene tas opp samlet, så kampanjen ser ut som én ting overalt.") },
      { name: t("The launch", "Lansering"), text: t("The teaser first, then the main film, in the formats each placement needs.", "Teaseren først, så hovedfilmen, i formatene hver flate trenger."), you: t("You comment on the drafts", "Dere kommenterer utkastene") },
      { name: t("Under way", "Underveis"), text: t("New videos while the campaign runs, until the last day.", "Nye videoer mens kampanjen går, helt til siste dag.") },
    ]} />

    <Ask type={service.type} title={t("What does a campaign cost?", "Hva koster en kampanje?")}>
      <p>{t("It depends on how many films it needs and how many shoot days.", "Det kommer an på hvor mange filmer den trenger og hvor mange opptaksdager.")}</p>
      <p>{t("Tell us what is being launched and when, and we come back with an idea, a plan and a price.", "Fortell hva som skal lanseres og når, så kommer vi tilbake med en idé, en plan og en pris.")}</p>
    </Ask>
  </SiteFrame>;
}
