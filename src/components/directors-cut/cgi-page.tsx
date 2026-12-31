"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cgiMedia, cgiStudies } from "@/lib/cgi";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import { displayFilmTitle } from "@/lib/display-film-title";
import { cgiType as TYPE } from "@/lib/services";
import { workPath } from "@/lib/work-paths";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { PlayGlyph } from "../player/play-glyph";
import { FilmTrigger } from "./shared";
import { SiteFrame } from "./site-content";
import { Arrow } from "./service-kit";
import { Ask, ServiceTabs, Together, usePlace } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering): one screen at a time, each film on a ground of its own colour with its brand's logo beside
// it. The two upright ads, the can and the perfume, share a screen and are equally large; the wide ones, the shoe and the vignette, have one each. A press on a film
// opens it whole in the player, with its sound. The page's name is its one large heading; no headlines and no lines about the work (the owner's wishes, 29 and 30 December 2026).
const [, libre, grillz, lalux] = cgiStudies.map(study => cgiMedia(study.id, study.alt));
const shoe = cgiMedia("shoe", "A yellow running shoe with black stripes, close up and from every side, on a yellow ground.");
const nocco = cgiMedia("nocco", "A cold can of Nocco with drops all over it, shooting up through ice, opened, and standing on ice against turquoise light.");
const vignette = cgiMedia("eksentrisk", "A golden film strip with moving pictures in its frames winds into a spiral above the name Eksentrisk.");
const forest = cgiMedia("forest-made", "A pile of old television sets on a table in a forest at night, each with one of our films on. For a few seconds everything turns into a grey model, and back again.");

/** One film as a picture in the page. Two that share a row play together. */
function Piece({ media, sizes, priority = false }: { media: MediaAsset; sizes: string; priority?: boolean }) {
  const { slot, active } = usePlace();
  return <div className="cg-piece" data-preview-slot={slot}><MotionMedia media={media} active={active} priority={priority} className="sv-media" sizes={sizes} /></div>;
}

/** The way from a film on the page, which plays without sound, to the whole of it in the player, with sound. */
function Watch({ id, children }: { id: string; children: ReactNode }) {
  const { t } = useLanguage(); const title = displayFilmTitle(id); const { duration, silent } = originalFilm(id);
  return <FilmTrigger id={id} className="cg-watch" label={silent ? t(`Play ${title}, ${duration}`, `Spill ${title}, ${duration}`) : t(`Play ${title} with sound, ${duration}`, `Spill ${title} med lyd, ${duration}`)}>
    {children}
    <span className="cg-sound"><PlayGlyph />{silent ? t("Play it whole", "Se hele") : t("Play with sound", "Se med lyd")}</span>
  </FilmTrigger>;
}

/** Whose a film is, by the brand's own logo, one small line and the film's three colours: beside the film, or over it on narrow screens.
 *  An ad nobody ordered says so in small print under the colours (the owner's words, and never on the film itself: 31 December 2026). */
function Brand({ logo, name, width, height, colours, spec = false, children }: { logo: string; name: string; width: number; height: number; colours?: string[]; spec?: boolean; children: ReactNode }) {
  const { t } = useLanguage();
  return <div className="cg-brand">
    {/* eslint-disable-next-line @next/next/no-img-element -- a vector, which next/image has nothing to do with */}
    <h2 className={`cg-logo is-${logo}`}><img src={`/brand/${logo}.svg`} alt={name} width={width} height={height} /></h2>
    <div className="cg-note">
      <p>{children}</p>
      {colours && <div className="cg-colours" role="img" aria-label={t("The film's colours", "Fargene i filmen")}>{colours.map(colour => <i key={colour} style={{ "--colour": colour } as CSSProperties} />)}</div>}
      {spec && <small>{t("Independent spec ad by 35MM.", "Selvinitiert reklamekonsept produsert av 35MM.")}</small>}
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

    <Together className="cg-pair">
      <section className="cg-work cg-nocco">
        <Brand logo="nocco" name="Nocco" width={1000} height={327} colours={["#04262D", "#E9E5C5", "#4BA2A8"]} spec>Spec ad · 0:17</Brand>
        <Watch id="nocco"><Piece media={nocco} sizes="(max-width: 700px) 100vw, (max-width: 999px) 50vw, 30vw" /></Watch>
      </section>
      <section className="cg-work cg-libre">
        <Brand logo="ysl-libre" name="Libre, Yves Saint Laurent" width={1000} height={400} colours={["#E3CDB4", "#C9A459", "#2D1B10"]} spec>Spec ad · 0:24</Brand>
        <Watch id="libre"><Piece media={libre} sizes="(max-width: 700px) 100vw, (max-width: 999px) 50vw, 30vw" /></Watch>
      </section>
    </Together>

    <section className="cg-work cg-shoe">
      <Brand logo="onitsuka-tiger" name="Onitsuka Tiger" width={100} height={63} colours={["#F3A511", "#F6F1EA", "#1C1918"]} spec>Spec ad · 0:15</Brand>
      <Watch id="onitsuka-tiger"><Piece media={shoe} sizes="100vw" /></Watch>
    </section>

    <section className="cg-work cg-eksentrisk">
      <Brand logo="eksentrisk" name="Eksentrisk" width={1000} height={105} colours={["#C19C5D", "#C2571A", "#8E1527"]}>{t("Ident", "Vignette")} · 0:17</Brand>
      <Watch id="eksentrisk"><Piece media={vignette} sizes="100vw" /></Watch>
    </section>

    <section className="cg-work cg-lalux">
      <Brand logo="lalux" name="Lalux" width={969} height={640}><Link href={workPath("lalux")}>{t("See the film", "Se filmen")} · {film.duration}</Link></Brand>
      <Watch id="lalux"><Piece media={lalux} sizes="(max-width: 700px) 100vw, 70vw" /></Watch>
    </section>

    <section className="cg-grillz"><Piece media={grillz} sizes="(max-width: 700px) 100vw, 66vw" /></section>

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("The price follows how much there is to make, and how long the film should be.", "Prisen følger hvor mye som skal lages, og hvor lang filmen skal være.")}</p>
      <p>{t("Two things are enough for a quote: a picture of the product and where it will be shown.", "To ting holder for å få et tilbud: et bilde av produktet og hvor det skal vises.")}</p>
    </Ask>
  </SiteFrame>;
}
