"use client";

import Link from "next/link";
import { cgiMedia, cgiStudies } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { SiteFrame } from "./site-content";
import { Arrow } from "./service-kit";
import { Ask, Call, Frame, Loop, Run, Sequence, ServiceTabs, Together, type Passage } from "./service-system";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering), built as the film and social pages are: an opening that cuts between the kinds of
// work, each kind with the picture that explains it, a job as one line, and the ask. The titles say what it is and when it
// helps in one breath ("Film from the inside"); no heading asks what 3D is or when to use it.
// The last kind holds the examples. Lalux is one tile among them (the owner's decision, 24 December 2026).
const TYPE = "3D modelling";
const KINDS: Passage[] = [
  { id: "bilder", en: "Pictures", nb: "Bilder", media: cgiMedia("perfume-close", "A drop runs down the wet glass of a perfume bottle."), hold: 3950, shows: { title: { en: "Perfume", nb: "Parfyme" }, line: { en: "A drop runs down", nb: "En dråpe renner" } } },
  { id: "film", en: "Film", nb: "Film", media: cgiMedia("lens-close", "The front glass of a camera lens with the iris behind it."), hold: 3950, shows: { title: { en: "Lens", nb: "Objektiv" }, line: { en: "Focus down to the iris", nb: "Fokus inn til blenderen" } } },
  // The first of the three effects in the Lalux cut: it holds until just before the next one.
  { id: "effekter", en: "Effects", nb: "Effekter", media: cgiMedia("lalux", "A person spins round and comes out in other clothes."), hold: 4370, shows: { title: { en: "Lalux", nb: "Lalux" }, line: { en: "The outfit changes in a spin", nb: "Antrekket byttes i et spinn" } } },
];
const made = cgiMedia("perfume-made", "A perfume bottle as a line drawing, then a grey model, then the finished picture.");
const colours = cgiMedia("perfume-colours", "The same bottle with green, rose, blue and amber perfume.");
const open = cgiMedia("lens-open", "A camera lens comes apart into rings, glass and an iris.");
const examples = cgiStudies.map(study => ({ ...study, media: cgiMedia(study.id, study.alt) }));

export function ModellingPage() {
  const { locale, t } = useLanguage();
  return <SiteFrame className="sv-page cg-page" invite={false}>
    <header><ServiceTabs current="3d-modellering" /><Sequence name={t("3D and CGI", "3D og CGI")} kinds={KINDS} shape="tall" lead={t("We build the product on the computer and light it as in a studio. No photo shoot, and it can be seen from every side.", "Vi bygger produktet på datamaskinen og lyssetter det som i et studio. Ingen fotografering, og det kan vises fra alle kanter.")} actions={<><Link className="sv-go" href={`/contact?type=${encodeURIComponent(TYPE)}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link><Call /></>} /></header>

    <section id="bilder" className="cg-kind cg-pictures" aria-labelledby="cg-pictures-title">
      <div className="sv-head">
        <h2 id="cg-pictures-title">{t("Pictures before the product exists", "Bilder før produktet finnes")}</h2>
        <p className="sv-text">{t("We build it from drawings or measurements. The pictures can be in the online shop and in the ads before the first one is made, and a new colour or label needs no new shoot.", "Vi bygger det fra tegninger eller mål. Bildene kan stå i nettbutikken og i annonsene før det første er produsert, og en ny farge eller etikett krever ingen ny fotografering.")}</p>
      </div>
      <Together className="sv-row">
        <Loop media={made} title={t("From drawing to picture", "Fra tegning til bilde")} line={t("The lines, the shape, the light.", "Strekene, formen, lyset.")} sizes="(max-width: 699px) 100vw, 30vw" />
        <Loop media={colours} title={t("Four colours", "Fire farger")} line={t("Built once.", "Bygget én gang.")} sizes="(max-width: 699px) 100vw, 30vw" />
      </Together>
    </section>

    <section id="film" className="cg-kind" aria-labelledby="cg-film-title">
      <Loop className="cg-scope" media={open} title={t("Lens", "Objektiv")} line={t("Thirteen parts, each built on its own.", "Tretten deler, hver bygget for seg.")} />
      <div className="sv-head">
        <h2 id="cg-film-title">{t("Film from the inside", "Film fra innsiden")}</h2>
        <p className="sv-text">{t("When the best part is on the inside, filming the outside isn't enough. In 3D we open the product and take it apart, so people see what they are paying for.", "Når det beste sitter inni, holder det ikke å filme utsiden. I 3D åpner vi produktet og tar det fra hverandre, så folk ser hva de betaler for.")}</p>
      </div>
    </section>

    <section id="effekter" className="cg-kind" aria-labelledby="cg-effects-title">
      <div className="sv-head">
        <h2 id="cg-effects-title">{t("Effects nobody can film", "Effekter ingen kan filme")}</h2>
        <p className="sv-text">{t("The whole film can be made in 3D. Or we put products, logos and sets into real footage, as in the commercial for Lalux, where the outfit changes in a spin and the man on the road sign walks.", "Hele filmen kan lages i 3D. Eller vi legger produkter, logoer og kulisser inn i ekte opptak, som i reklamefilmen for Lalux, der antrekket byttes i et spinn og mannen på skiltet går.")}</p>
      </div>
      <Together className="sv-row">{examples.map(({ id, title, lead, media }) => id === "lalux"
        ? <Frame key={id} id={id} media={media} line={lead[locale]} sizes="(max-width: 699px) 100vw, 24vw" />
        : <Loop key={id} media={media} title={title[locale]} line={lead[locale]} sizes="(max-width: 699px) 100vw, 24vw" />)}</Together>
    </section>

    <Run title={t("How a 3D job runs", "Slik går en 3D-jobb")} steps={[
      { name: t("The brief", "Underlaget"), text: t("Pictures and measurements of the product, or the 3D files from whoever makes it.", "Bilder og mål av produktet, eller 3D-filene fra dem som lager det."), you: t("You send it", "Dere sender") },
      { name: t("The model", "Modellen"), text: t("We build the shape first, in grey.", "Vi bygger formen først, i grått."), you: t("You approve the shape", "Dere godkjenner formen") },
      { name: t("The look", "Utseendet"), text: t("Material, light and angle. One finished picture shows how it will all be.", "Materiale, lys og vinkel. Ett ferdig bilde viser hvordan alt blir."), you: t("You approve the picture", "Dere godkjenner bildet") },
      { name: t("The movement", "Bevegelsen"), text: t("We animate the product and the camera, and make every frame.", "Vi animerer produktet og kameraet, og lager hvert bilde i filmen.") },
      { name: t("Delivery", "Levering"), text: t("Pictures and film in the formats you need. The model is ready for next time.", "Bilder og film i formatene dere trenger. Modellen er klar til neste gang.") },
    ]} />

    <Ask type={TYPE} title={t("What does 3D cost?", "Hva koster 3D?")}>
      <p>{t("The price follows how much has to be built, and how long the film should be. If you already have 3D files, we don't start from scratch.", "Prisen følger hvor mye som må bygges, og hvor lang filmen skal være. Har dere 3D-filer fra før, begynner vi ikke på nytt.")}</p>
      <p>{t("Two things are enough for a quote: a picture of the product and where it will be shown.", "To ting holder for å få et tilbud: et bilde av produktet og hvor det skal vises.")}</p>
    </Ask>
  </SiteFrame>;
}
