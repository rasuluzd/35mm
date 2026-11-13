"use client";

import type { MediaAsset } from "@/lib/projects";
import { openingEdits, programmeMedia } from "@/lib/home-program";
import { originalFilm } from "@/lib/original-films";
import type { Service } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { SiteFrame } from "./site-content";
import { PlayPill } from "./service-kit";
import { Ask, Call, Frame, Run, Sequence, ServiceTabs, Together, type Passage } from "./service-system";
import "./service-film.css";

// Film production (/services/film). The opening is a title sequence over the three kinds of film we make, each shown by a
// passage of one film; then each kind with its films, a production as one line, and the ask.
// The passages are other shots than the frames further down: the homepage programme's cuts of Overhand and Pauserommet,
// and the hero's detail cut of Fairlane (scripts/encode-klippet.py). Each plays once: `hold` is its length in ms less a
// few frames, so the screen cuts on the last frame and never shows a loop restart.
const cut = (id: string, edit: { src: string; poster: string }): MediaAsset => ({ ...originalFilm(id).media, src: edit.src, poster: edit.poster, mobileSrc: undefined, mobilePoster: undefined });
const KINDS: Passage[] = [
  { id: "reklamefilm", en: "Commercials", nb: "Reklamefilm", film: "megamo", media: cut("megamo", programmeMedia.megamo.landscape), hold: 4760 },
  { id: "produktfilm", en: "Product films", nb: "Produktfilm", film: "fairlane", media: cut("fairlane", openingEdits.fairlane), hold: 7600 },
  { id: "kortfilm", en: "Short films", nb: "Kortfilm", film: "pauserommet", media: cut("pauserommet", programmeMedia.pauserommet.landscape), hold: 5170 },
];

export function FilmService({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <SiteFrame className="sv-page sf-page" invite={false}>
    <header><ServiceTabs current={service.slug} /><Sequence name={service.title[locale]} kinds={KINDS} lead={service.lead[locale]} actions={<><PlayPill id="megamo" /><Call /></>} /></header>

    <section id="reklamefilm" className="sf-kind" aria-labelledby="sf-ad-title">
      <div className="sv-head">
        <h2 id="sf-ad-title">{t("Commercials", "Reklamefilm")}</h2>
        <p className="sv-text">{t("A commercial has one point and not much time. We settle the point first. Then light, pace and sound are chosen to serve it, and whatever doesn't help is cut.", "En reklamefilm har ett poeng og kort tid på seg. Vi bestemmer poenget først. Så velger vi lys, tempo og lyd etter det, og kutter alt som ikke hjelper.")}</p>
      </div>
      <Together className="sv-row"><Frame id="megamo" sizes="(max-width: 699px) 100vw, 52vw" /><Frame id="savastan" sizes="(max-width: 699px) 100vw, 46vw" /></Together>
    </section>

    <section id="produktfilm" className="sf-kind" aria-labelledby="sf-product-title">
      <div className="sv-head">
        <h2 id="sf-product-title">{t("Product films", "Produktfilm")}</h2>
        <p className="sv-text">{t("When the product is the main character. We film it close enough to see what it is made of: the stones in a piece of jewellery, the chrome on a car.", "Når produktet er hovedpersonen. Vi filmer det tett nok til at man ser hva det er laget av: steinene i et smykke, kromen på en bil.")}</p>
      </div>
      <Together className="sv-row"><Frame id="jewels" sizes="(max-width: 699px) 100vw, 32vw" /><Frame id="glans" sizes="(max-width: 699px) 100vw, 32vw" /><Frame id="fairlane" sizes="(max-width: 699px) 100vw, 32vw" /></Together>
    </section>

    <section id="kortfilm" className="sf-kind sf-short" aria-labelledby="sf-short-title">
      <Frame id="pauserommet" className="sf-scope" sizes="100vw" />
      <div className="sv-head">
        <h2 id="sf-short-title">{t("Short films", "Kortfilm")}</h2>
        <p className="sv-text">{t("For stories that need more than thirty seconds. Fiction with a script and a cast, or documentary where people are themselves in front of the camera.", "For historier som trenger mer enn tretti sekunder. Fiksjon med manus og roller, eller dokumentar der folk er seg selv foran kamera.")}</p>
      </div>
      <Together className="sv-row"><Frame id="ilden" sizes="(max-width: 699px) 100vw, 46vw" /><Frame id="grasrota" sizes="(max-width: 699px) 100vw, 46vw" /></Together>
    </section>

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
