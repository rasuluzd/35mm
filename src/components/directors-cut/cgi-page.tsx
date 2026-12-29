"use client";

import Link from "next/link";
import { cgiMedia, cgiStudies } from "@/lib/cgi";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, Frame, ServiceTabs } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering): a showcase. "Se nærmere." stands over the grillz, and the film does what the line says:
// it cuts in to the stones. Then one work at a time, each on a ground of its own colour with a short line. The words sell what
// is seen; none of them says how it is made or what is real (the owner's wish, 28 December 2026).
const TYPE = "3D modelling";
const [, libre, grillz, lalux] = cgiStudies.map(study => cgiMedia(study.id, study.alt));
const shoe = cgiMedia("shoe", "A yellow running shoe with black stripes, close up and from every side, on a yellow ground.");
const forest = cgiMedia("forest-made", "A pile of old television sets on a table in a forest at night, each with one of our films on. For a few seconds everything turns into a grey model, and back again.");

/** One film as a picture in the page. Its own component, since the slot is only known inside the page's frame. */
function Piece({ media, sizes, priority = false }: { media: MediaAsset; sizes: string; priority?: boolean }) {
  const { slot, active } = useSlot();
  return <div className="cg-piece" data-preview-slot={slot}><MotionMedia media={media} active={active} priority={priority} className="sv-media" sizes={sizes} /></div>;
}

/** Whose the work is, by the brand's own logo. The two ads nobody ordered say so: "Spec ad" stands beside the logo. */
function Brand({ logo, name, width, height, specAd }: { logo: string; name: string; width: number; height: number; specAd?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a vector, which next/image has nothing to do with
  return <p className={`cg-credit is-${logo}`}><img src={`/brand/${logo}.svg`} alt={name} width={width} height={height} />{specAd && <>Spec ad · {specAd}</>}</p>;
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
        <div className="cg-foot"><p>{t("Shape, material and light do the selling.", "Form, materiale og lys gjør salgsjobben.")}</p><Brand logo="onitsuka-tiger" name="Onitsuka Tiger" width={100} height={63} specAd="0:15" /></div>
      </div>
      <Piece media={shoe} sizes="(max-width: 699px) 100vw, 34vw" />
    </section>

    <section className="cg-forest">
      <Piece media={forest} sizes="100vw" />
      <div className="sv-head"><h2>{t("The mood is set.", "Stemningen sitter.")}</h2><p>{t("A world of its own for your brand, down to the last twig.", "Et eget univers for merket deres, ned til minste kvist.")}</p><Brand logo="ddv" name="DDV" width={1000} height={427} /></div>
    </section>

    <section className="cg-libre">
      <Piece media={libre} sizes="(max-width: 699px) 100vw, 34vw" />
      <div className="cg-words">
        <h2>{t("You can almost", "Du kjenner")} <br />{t("smell it.", "duften.")}</h2>
        <div className="cg-foot"><p>{t("Gold, glass and blossom, so close that people want the bottle.", "Gull, glass og blomster, så nært at folk får lyst på flasken.")}</p><Brand logo="ysl-libre" name="Libre, Yves Saint Laurent" width={1000} height={400} specAd="0:24" /></div>
      </div>
    </section>

    <section className="cg-lalux">
      <div className="cg-words">
        <h2>{t("Play it", "Spol")} <br />{t("again.", "tilbake.")}</h2>
        <div className="cg-foot"><p>{t("Effects people want to see twice. Here in the commercial for Lalux.", "Effekter folk vil se to ganger. Her i reklamefilmen for Lalux.")}</p><Brand logo="lalux" name="Lalux" width={969} height={640} /></div>
      </div>
      <Frame id="lalux" media={lalux} sizes="(max-width: 699px) 100vw, 44vw" />
    </section>

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("The price follows how much there is to make, and how long the film should be.", "Prisen følger hvor mye som skal lages, og hvor lang filmen skal være.")}</p>
      <p>{t("Two things are enough for a quote: a picture of the product and where it will be shown.", "To ting holder for å få et tilbud: et bilde av produktet og hvor det skal vises.")}</p>
    </Ask>
  </SiteFrame>;
}
