"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cgiMedia, cgiStudies } from "@/lib/cgi";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayDisc } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { SiteFrame } from "./site-content";
import { Arrow } from "./service-kit";
import { Ask, ServiceTabs, Together, usePlace } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering): one screen at a time, each film on a ground of its own colour with its brand's logo beside
// it. The ads for the shoe and the perfume share a screen; the one for the can has the next to itself. The page's name is its one large heading; no headlines and no lines about the work (the owner's wishes, 29 and 30 December 2026).
const TYPE = "3D modelling";
const [, libre, grillz, lalux] = cgiStudies.map(study => cgiMedia(study.id, study.alt));
const shoe = cgiMedia("shoe", "A yellow running shoe with black stripes, close up and from every side, on a yellow ground.");
const nocco = cgiMedia("nocco", "A cold can of Nocco with drops all over it, shooting up through ice, opened, and standing on ice against turquoise light.");
const forest = cgiMedia("forest-made", "A pile of old television sets on a table in a forest at night, each with one of our films on. For a few seconds everything turns into a grey model, and back again.");

/** One film as a picture in the page. Two that share a row play together. */
function Piece({ media, sizes, priority = false }: { media: MediaAsset; sizes: string; priority?: boolean }) {
  const { slot, active } = usePlace();
  return <div className="cg-piece" data-preview-slot={slot}><MotionMedia media={media} active={active} priority={priority} className="sv-media" sizes={sizes} /></div>;
}

/** Whose a film is, by the brand's own logo, one small line and the film's three colours: beside the film, or over it on narrow screens. */
function Brand({ logo, name, width, height, colours, children }: { logo: string; name: string; width: number; height: number; colours?: string[]; children: ReactNode }) {
  const { t } = useLanguage();
  return <div className="cg-brand">
    {/* eslint-disable-next-line @next/next/no-img-element -- a vector, which next/image has nothing to do with */}
    <h2 className={`cg-logo is-${logo}`}><img src={`/brand/${logo}.svg`} alt={name} width={width} height={height} /></h2>
    <div className="cg-note">
      <p>{children}</p>
      {colours && <div className="cg-colours" role="img" aria-label={t("The film's colours", "Fargene i filmen")}>{colours.map(colour => <i key={colour} style={{ "--colour": colour } as CSSProperties} />)}</div>}
    </div>
  </div>;
}

export function ModellingPage() {
  const { t } = useLanguage(); const film = originalFilm("lalux");
  return <SiteFrame className="sv-page cg-page" invite={false}>
    <header>
      <ServiceTabs current="3d-modellering" />
      <div className="cg-lead">
        <h1>{t("3D and CGI", "3D og CGI")}</h1>
        <p>{t("We make film and pictures in 3D where every detail helps you sell.", "Vi lager film og bilder i 3D der hver detalj er med på å selge.")}</p>
        <Link className="sv-go" href={`/contact?type=${encodeURIComponent(TYPE)}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link>
      </div>
    </header>

    {/* The film alone: the owner wanted no words and no logo on the forest. */}
    <section className="cg-forest"><Piece media={forest} sizes="100vw" priority /></section>

    <Together className="cg-ads">
      <section className="cg-work cg-shoe">
        <Brand logo="onitsuka-tiger" name="Onitsuka Tiger" width={100} height={63} colours={["#F3A511", "#F6F1EA", "#1C1918"]}>Spec ad · 0:15</Brand>
        <Piece media={shoe} sizes="(max-width: 999px) 100vw, 70vw" />
      </section>
      <section className="cg-work cg-libre">
        <Brand logo="ysl-libre" name="Libre, Yves Saint Laurent" width={1000} height={400} colours={["#E3CDB4", "#C9A459", "#2D1B10"]}>Spec ad · 0:24</Brand>
        <Piece media={libre} sizes="(max-width: 700px) 100vw, (max-width: 999px) 54vw, 24vw" />
      </section>
    </Together>

    <section className="cg-work cg-nocco">
      <Brand logo="nocco" name="Nocco" width={1000} height={327} colours={["#04262D", "#E9E5C5", "#4BA2A8"]}>Spec ad · 0:17</Brand>
      <Piece media={nocco} sizes="(max-width: 700px) 100vw, (max-width: 999px) 54vw, 30vw" />
    </section>

    <section className="cg-work cg-lalux">
      <Brand logo="lalux" name="Lalux" width={969} height={640}><Link href={workPath("lalux")}>{t("See the film", "Se filmen")} · {film.duration}</Link></Brand>
      <FilmTrigger id="lalux" className="cg-watch" label={t(`Play Lalux, ${film.duration}`, `Spill Lalux, ${film.duration}`)}>
        <Piece media={lalux} sizes="(max-width: 700px) 100vw, 70vw" />
        <PlayDisc size="small" className="sv-frame-play play-disc-hover" />
      </FilmTrigger>
    </section>

    <section className="cg-grillz"><Piece media={grillz} sizes="(max-width: 700px) 100vw, 66vw" /></section>

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("The price follows how much there is to make, and how long the film should be.", "Prisen følger hvor mye som skal lages, og hvor lang filmen skal være.")}</p>
      <p>{t("Two things are enough for a quote: a picture of the product and where it will be shown.", "To ting holder for å få et tilbud: et bilde av produktet og hvor det skal vises.")}</p>
    </Ask>
  </SiteFrame>;
}
