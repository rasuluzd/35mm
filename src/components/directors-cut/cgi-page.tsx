"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cgiMedia, cgiStudies } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { SiteFrame } from "./site-content";
import { Arrow, useSlot } from "./service-kit";
import { Ask, Call, Frame, Loop, ServiceTabs, Together } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering), as a talk with somebody who calls us: their question in paper, our answer in amber, and
// the picture that settles it. It opens on what people say about diamonds, over diamonds that were never cut. No heading asks
// what 3D is or when to use it. Lalux is one tile among the examples (the owner's decision, 24 December 2026).
const TYPE = "3D modelling";
const turn = cgiMedia("grillz-turn", "Diamond grillz on a plaster cast of teeth turn slowly in the dark.");
const made = cgiMedia("perfume-made", "A perfume bottle as a line drawing, then a grey model, then the finished picture.");
const colours = cgiMedia("perfume-colours", "The same bottle with green, rose, blue and amber perfume.");
const forestFilm = cgiMedia("forest-made", "A pile of old television sets on a table in a forest at night, each with one of our films on. For a few seconds everything turns into a grey model, and back again.");
const forestReel = cgiMedia("forest-reel", "Old television sets in a forest at night, and a film camera on a tripod beside them.");
const shoe = cgiMedia("shoe", "A yellow running shoe with black stripes, close up and from every side, on a yellow ground.");
const [forest, perfume, , lalux] = cgiStudies.map(study => ({ ...study, media: cgiMedia(study.id, study.alt) }));

/** Somebody's question and what we say back; the sentence under it is for the picture beside it. */
function Talk({ ask, answer, children }: { ask: string; answer: string; children: ReactNode }) {
  return <div className="cg-talk"><h2>{ask} <span>{answer}</span></h2><p className="sv-text">{children}</p></div>;
}

/** The piece the page opens on. Its own component, since the slot is only known inside the page's frame. */
function Piece() {
  const { slot, active } = useSlot();
  return <div className="cg-piece" data-preview-slot={slot}><MotionMedia media={turn} active={active} priority className="sv-media" sizes="(max-width: 699px) 100vw, 57vw" /></div>;
}

export function ModellingPage() {
  const { locale, t } = useLanguage(); const question = locale === "nb" ? ["Er det", "ekte?"] : ["Is that", "real?"];
  return <SiteFrame className="sv-page cg-page" invite={false}>
    <header>
      <ServiceTabs current="3d-modellering" />
      <div className="cg-open">
        <Piece />
        <div className="cg-words">
          <h1 className="cg-title"><span className="sr-only">{t("3D and CGI", "3D og CGI")}: </span>{question.map(line => <span key={line}>{line} </span>)}</h1>
          <p className="cg-title cg-no">{t("No.", "Nei.")}</p>
          <p className="sv-say">{t("The stones, the plaster and the light are made on a computer. We can do the same with what you sell, long before it exists.", "Steinene, gipsen og lyset er laget på datamaskin. Det samme kan vi gjøre med det dere selger, lenge før det finnes.")}</p>
          <div className="sv-actions"><Link className="sv-go" href={`/contact?type=${encodeURIComponent(TYPE)}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link><Call /></div>
        </div>
      </div>
    </header>

    <div className="cg-pair">
      <section>
        <Talk ask={t("All we have is a drawing.", "Vi har bare en tegning.")} answer={t("That’ll do.", "Det holder.")}>{t("We build the product from drawings or measurements. The pictures can be in your online shop before the first one is made.", "Vi bygger produktet etter tegninger eller mål. Bildene kan ligge i nettbutikken før det første er laget.")}</Talk>
        <Loop media={made} sizes="(max-width: 699px) 100vw, 44vw" />
      </section>
      <section>
        <Talk ask={t("Could it be green?", "Kan den være grønn?")} answer={t("Or pink.", "Eller rosa.")}>{t("A new colour or a new label, and nobody has to take the pictures again.", "Ny farge eller ny etikett, og ingen må ta bildene på nytt.")}</Talk>
        <Loop media={colours} sizes="(max-width: 699px) 100vw, 44vw" />
      </section>
    </div>

    <section className="cg-shoe">
      <Loop media={shoe} sizes="(max-width: 699px) 100vw, 40vw" />
      <Talk ask={t("Do you need the shoe?", "Trenger dere skoen?")} answer={t("Keep it.", "Behold den.")}>{t("We built it on a computer, from the stitches to the sole. Nobody asked us for this ad. We just wanted to make it.", "Vi bygde den på datamaskin, fra sømmene til sålen. Ingen ba oss om denne reklamen. Vi hadde bare lyst til å lage den.")}</Talk>
    </section>

    <section className="cg-inside">
      <Talk ask={t("Where did you film this?", "Hvor filmet dere dette?")} answer={t("Nowhere.", "Ingen steder.")}>{t("The forest, the table and all the screens are made on a computer. The films on them are ours.", "Skogen, bordet og alle skjermene er laget på datamaskin. Filmene på dem er våre.")}</Talk>
      <Loop className="cg-scope" media={forestFilm} />
    </section>

    <section className="cg-some">
      <div className="sv-head">
        <h2>{t("Some of this is real.", "Noe av dette er ekte.")}</h2>
        <p className="sv-text">{t("The shop and the street in the film for Lalux are real. The change of clothes, the ring and the man walking on the sign are not.", "Butikken og gata i filmen for Lalux er ekte. Klesbyttet, ringen og mannen som går på skiltet er det ikke.")}</p>
      </div>
      <Together className="sv-row">
        <Loop media={forestReel} title={forest.title[locale]} line={t("Not real.", "Ikke ekte.")} sizes="(max-width: 699px) 50vw, 32vw" />
        <Frame id="lalux" media={lalux.media} line={t("A bit real.", "Litt ekte.")} sizes="(max-width: 699px) 100vw, 32vw" />
        <Loop media={perfume.media} title={perfume.title[locale]} line={t("Not real.", "Ikke ekte.")} sizes="(max-width: 699px) 50vw, 32vw" />
      </Together>
    </section>

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("It depends on how much we have to build and how long the film should be. If you have 3D files already, we don’t have to start from scratch.", "Det kommer an på hvor mye vi må bygge, og hvor lang filmen skal være. Har dere 3D-filer fra før, slipper vi å begynne på nytt.")}</p>
      <p>{t("Send a picture of the product and tell us where it will be shown, and you’ll have a price.", "Send et bilde av produktet og si hvor det skal vises, så får dere en pris.")}</p>
    </Ask>
  </SiteFrame>;
}
