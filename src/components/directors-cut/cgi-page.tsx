"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cgiMedia, cgiStudies, scentColours } from "@/lib/cgi";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, Frame, ServiceTabs } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering): a showcase. "Se nærmere." stands over the grillz, and the film does what the line says:
// it cuts in to the stones. Then one work at a time, each on a ground of its own colour with a short line. The words sell what
// is seen; none of them says how it is made or what is real (the owner's wish, 28 December 2026).
const TYPE = "3D modelling";
const [, , grillz, lalux] = cgiStudies.map(study => cgiMedia(study.id, study.alt));
const shoe = cgiMedia("shoe", "A yellow running shoe with black stripes, close up and from every side, on a yellow ground.");
const forest = cgiMedia("forest-made", "A pile of old television sets on a table in a forest at night, each with one of our films on. For a few seconds everything turns into a grey model, and back again.");
const scent = cgiMedia("perfume-show", "A perfume bottle on wet stone, then close up with green, rose, blue and amber perfume.");

/** One film as a picture in the page. Its own component, since the slot is only known inside the page's frame. */
function Piece({ media, sizes, priority = false }: { media: MediaAsset; sizes: string; priority?: boolean }) {
  const { slot, active } = useSlot();
  return <div className="cg-piece" data-preview-slot={slot}><MotionMedia media={media} active={active} priority={priority} className="sv-media" sizes={sizes} /></div>;
}

/** The perfume: the whole bottle, then close up in four colours, a second each, and the ground follows the picture. A press on a
 *  colour holds it, as a still; a second press lets the film go on. */
const CLOSE = 8; // the second the film cuts in close
function Scent() {
  const { locale, t } = useLanguage(); const { playing } = useMotion(); const { slot, active } = useSlot();
  const [passing, setPassing] = useState(-1); const [picked, setPicked] = useState<number | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const attach = useCallback((element: HTMLVideoElement | null) => { video.current = element; }, []);
  const running = active && playing && picked === null;
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const follow = () => { setPassing(Math.max(-1, Math.min(scentColours.length - 1, Math.floor((video.current?.currentTime ?? 0) - CLOSE)))); frame = requestAnimationFrame(follow); };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  const on = picked ?? (playing ? passing : -1);
  return <section className="cg-scent" data-colour={scentColours[on]?.id} style={{ "--scent": scentColours[on]?.ground } as CSSProperties}>
    <div className="cg-piece" data-preview-slot={slot}>
      <MotionMedia media={scent} active={active && picked === null} className="sv-media" sizes="(max-width: 699px) 100vw, 47vw" onVideo={attach} />
      {scentColours.map(({ id }, index) => { const still = `/media/cgi-cases/perfume-${id}`; return <picture key={id} className="cg-still" data-on={picked === index}><source media="(max-width: 700px)" srcSet={`${still}-720.webp`} /><img src={`${still}.webp`} alt="" loading="lazy" decoding="async" /></picture>; })}
    </div>
    <div className="cg-words">
      <h2>{t("Pick", "Velg")} <br />{t("a colour.", "farge.")}</h2>
      <div className="cg-foot">
        <p>{t("New colours and versions, ready when you need them.", "Nye farger og varianter, klare når dere trenger dem.")}</p>
        <ul className="cg-colours">{scentColours.map(({ id, name, ground }, index) => <li key={id}><button type="button" aria-pressed={picked === index} data-on={on === index} style={{ "--chip": ground } as CSSProperties} onClick={() => setPicked(picked === index ? null : index)}>{name[locale]}</button></li>)}</ul>
      </div>
    </div>
  </section>;
}

export function ModellingPage() {
  const { t } = useLanguage();
  return <SiteFrame className="sv-page cg-page" invite={false}>
    <header>
      <ServiceTabs current="3d-modellering" />
      <div className="cg-open">
        <Piece media={grillz} sizes="(max-width: 699px) 100vw, 66vw" priority />
        <h1 className="sv-name">{t("3D and CGI", "3D og CGI")}</h1>
        <p className="cg-headline">{t("Look closer.", "Se nærmere.")}</p>
      </div>
      <div className="sv-intro"><p className="sv-say">{t("We make film and pictures in 3D where every detail helps you sell.", "Vi lager film og bilder i 3D der hver detalj er med på å selge.")}</p><div className="sv-actions"><Link className="sv-go" href={`/contact?type=${encodeURIComponent(TYPE)}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link><Call /></div></div>
    </header>

    <section className="cg-shoe">
      <div className="cg-words">
        <h2>{t("The product", "Produktet")} <br />{t("plays the lead.", "i hovedrollen.")}</h2>
        <div className="cg-foot"><p>{t("Shape, material and light do the selling.", "Form, materiale og lys gjør salgsjobben.")}</p><p className="cg-credit"><strong>{t("The shoe", "Skoen")}</strong>{t("Concept film", "Konseptfilm")} · 0:15</p></div>
      </div>
      <Piece media={shoe} sizes="(max-width: 699px) 100vw, 34vw" />
    </section>

    <section className="cg-forest">
      <Piece media={forest} sizes="100vw" />
      <div className="sv-head"><h2>{t("The mood is set.", "Stemningen sitter.")}</h2><p>{t("A world of its own for your brand, down to the last twig.", "Et eget univers for merket deres, ned til minste kvist.")}</p></div>
    </section>

    <Scent />

    <section className="cg-lalux">
      <div className="cg-words">
        <h2>{t("Play it", "Spol")} <br />{t("again.", "tilbake.")}</h2>
        <div className="cg-foot"><p>{t("Effects people want to see twice. Here in the commercial for Lalux.", "Effekter folk vil se to ganger. Her i reklamefilmen for Lalux.")}</p></div>
      </div>
      <Frame id="lalux" media={lalux} sizes="(max-width: 699px) 100vw, 44vw" />
    </section>

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("The price follows how much there is to make, and how long the film should be.", "Prisen følger hvor mye som skal lages, og hvor lang filmen skal være.")}</p>
      <p>{t("Two things are enough for a quote: a picture of the product and where it will be shown.", "To ting holder for å få et tilbud: et bilde av produktet og hvor det skal vises.")}</p>
    </Ask>
  </SiteFrame>;
}
