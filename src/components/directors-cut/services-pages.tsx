"use client";

import Link from "next/link";
import { useContext, useId, type CSSProperties, type ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { services, type Service } from "@/lib/services";
import { filmFrames, timecode } from "@/lib/film-frames";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger, PlayIcon } from "./shared";
import { BackLink, SiteFrame } from "./site-content";
import { FormatFamily } from "./services-board";
import { CgiBreakdown, cgiPasses } from "./cgi-breakdown";
import "./services-board.css";
import "./services-pages.css";

/** Soft hyphens let long Norwegian compounds break on narrow screens instead of clipping. */
const soft = (text: string) => text.replace("Filmproduksjon", "Film­produksjon").replace("Kampanjeinnhold", "Kampanje­innhold").replace("publiseringsklart", "publiserings­klart");
function Arrow() { return <svg className="sv-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
const cgiHref = "/services/3d-modellering";

/** Each hero grammar claims its own attention slot, so only the most visible one moves. */
function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }

function Letterbox({ id, title, children }: { id: string; title: ReactNode; children?: ReactNode }) {
  const film = originalFilm(id); const { slot, active } = useSlot();
  return <div className="sv-letterbox" data-preview-slot={slot}>
    <MotionMedia media={film.media} active={active} className="sv-media" sizes="100vw" />
    <div className="sv-letterbox-title">{title}</div>
    {children}
  </div>;
}
function Formats({ id }: { id: string }) {
  const { slot, active } = useSlot();
  return <div className="sv-formats" data-preview-slot={slot}><FormatFamily id={id} live={active} sizes="(max-width: 999px) 60vw, 40vw" /></div>;
}
function Vertical({ id }: { id: string }) {
  const film = originalFilm(id); const { slot, active } = useSlot();
  return <div className="sv-vertical" data-preview-slot={slot}><MotionMedia media={film.media} active={active} className="sv-media" sizes="(max-width: 999px) 70vw, 28vw" /></div>;
}
function Passes() {
  const { t } = useLanguage();
  return <div className="sv-passes">{cgiPasses.map((pass, index) => <figure key={pass.id}>
    <img src={`/media/cgi-study/${pass.id}-mobile.webp`} alt="" loading="lazy" decoding="async" />
    <figcaption><b>{String(index + 1).padStart(2, "0")}</b>{t(pass.en, pass.nb)}</figcaption>
  </figure>)}</div>;
}

function Deliveries({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <div className="sv-deliveries"><h3>{t("A delivery can include", "En leveranse kan omfatte")}</h3><ul>{service.delivery.map(item => <li key={item.en}>{item[locale]}</li>)}</ul></div>;
}

export function ServicesIndex() {
  const { locale, t } = useLanguage();
  const [film, campaign, social] = services;
  const chapters = [
    { href: "#film", title: film.short[locale], note: t("Commercials, music videos, narrative film", "Reklamefilm, musikkvideo, fortellende film") },
    { href: "#kampanje", title: campaign.short[locale], note: t("Launches, products, versions", "Lanseringer, produkter, versjoner") },
    { href: "#sosialt", title: social.short[locale], note: t("Reels and ongoing content", "Reels og løpende innhold") },
    { href: "#cgi", title: t("3D and CGI", "3D og CGI"), note: t("Blender, light, animation, compositing", "Blender, lys, animasjon, kompositt") },
  ];
  const phases = [
    { title: t("Idea", "Idé"), items: [t("Concept and visual direction", "Konsept og visuell retning"), t("Creative direction and production plan", "Kreativ retning og produksjonsplan"), t("Ideas for short formats", "Ideer til korte formater")] },
    { title: t("Shoot", "Opptak"), items: [t("Direction and filming", "Regi og filmopptak"), t("Shooting for several releases", "Opptak til flere publiseringer"), t("Aspect ratio and pace planned on set", "Format og tempo planlagt under opptak")] },
    { title: t("Post", "Etterarbeid"), items: [t("Editing and finishing", "Klipp og ferdigstilling"), t("VFX and compositing", "VFX og kompositt"), t("3D modelling, light and animation", "3D-modellering, lys og animasjon")] },
    { title: t("Delivery", "Levering"), items: [t("Agreed versions and formats", "Avtalte versjoner og formater"), t("Edits for each channel", "Klipp til hver kanal"), t("Short versions of existing material", "Korte versjoner av eksisterende materiale")] },
  ];
  return <SiteFrame className="sv-page sv-index-page">
    <header className="sv-head">
      <h1>{t("Services", "Tjenester")}</h1>
      <p className="sv-lead">{t("Film, campaign, social and CGI. From the first idea to the finished image, in one studio.", "Film, kampanje, sosialt og CGI. Fra første idé til ferdig bilde, i ett studio.")}</p>
      <nav className="sv-chapters" aria-label={t("Services on this page", "Tjenester på siden")}>
        {chapters.map(chapter => <a key={chapter.href} href={chapter.href}><strong>{chapter.title}</strong><span>{chapter.note}</span></a>)}
      </nav>
    </header>

    <section id="film" className="sv-chapter sv-chapter-film" aria-labelledby="sv-film">
      <Letterbox id={film.examples[0]} title={<h2 id="sv-film">{soft(film.title[locale])}</h2>} />
      <div className="sv-copy">
        <p className="sv-lead-line">{film.lead[locale]}</p>
        <p>{film.intro[locale]}</p>
        <Deliveries service={film} />
        <Link className="sv-more" href="/services/film">{t("About film production", "Om filmproduksjon")}<Arrow /></Link>
      </div>
    </section>

    <section id="kampanje" className="sv-chapter sv-chapter-campaign" aria-labelledby="sv-campaign">
      <div className="sv-copy">
        <h2 id="sv-campaign">{soft(campaign.title[locale])}</h2>
        <p className="sv-lead-line">{campaign.lead[locale]}</p>
        <p>{campaign.intro[locale]}</p>
        <Deliveries service={campaign} />
        <Link className="sv-more" href="/services/kampanje">{t("About campaign content", "Om kampanjeinnhold")}<Arrow /></Link>
      </div>
      <figure className="sv-figure"><Formats id={campaign.examples[0]} /><figcaption>{t(`${displayFilmTitle(campaign.examples[0])}, reframed for three placements.`, `${displayFilmTitle(campaign.examples[0])}, beskåret for tre flater.`)}</figcaption></figure>
    </section>

    <section id="sosialt" className="sv-chapter sv-chapter-social" aria-labelledby="sv-social">
      <div className="sv-social-stage"><h2 id="sv-social">{social.short[locale]}</h2><Vertical id={social.examples[0]} /></div>
      <div className="sv-copy">
        <p className="sv-lead-line">{social.lead[locale]}</p>
        <p>{social.intro[locale]}</p>
        <Deliveries service={social} />
        <Link className="sv-more" href="/services/sosialt">{t("About social content", "Om innhold til sosiale kanaler")}<Arrow /></Link>
      </div>
    </section>

    <section id="cgi" className="sv-chapter sv-chapter-cgi" aria-labelledby="sv-cgi">
      <div className="sv-copy">
        <h2 id="sv-cgi">{t("3D and CGI", "3D og CGI")}</h2>
        <p className="sv-lead-line">{t("Modelling in Blender, materials, light, animation and compositing.", "Modellering i Blender, materialer, lys, animasjon og kompositt.")}</p>
        <p>{t("Objects, products and environments built in 3D, then lit to match the footage and composited into the frame. Our own study at the Pauserommet wall shows each step.", "Objekter, produkter og miljøer bygget i 3D, lyssatt etter opptaket og komponert inn i bildet. Vår egen studie ved veggen fra Pauserommet viser hvert trinn.")}</p>
        <Link className="sv-more" href={cgiHref}>{t("About 3D and CGI", "Om 3D og CGI")}<Arrow /></Link>
      </div>
      <Passes />
    </section>

    <section className="sv-pipeline" aria-labelledby="sv-pipeline">
      <h2 id="sv-pipeline">{t("One production, all the way.", "Én produksjon, hele veien.")}</h2>
      <p className="sv-pipeline-intro">{t("A whole production, or the part you need. We agree on scope, formats and timing before the shoot.", "En hel produksjon, eller delen dere trenger. Vi avklarer omfang, formater og tidspunkt før opptak.")}</p>
      <ol className="sv-phases">{phases.map((phase, index) => <li key={phase.title} style={{ "--sv-phase": index } as CSSProperties}><h3>{phase.title}</h3><ul>{phase.items.map(item => <li key={item}>{item}</li>)}</ul></li>)}</ol>
    </section>
  </SiteFrame>;
}

function Example({ id, note }: { id: string; note: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  return <figure className="sd-example" style={{ "--sd-ratio": film.ratio, "--sd-aspect": film.ratio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <FilmTrigger id={id} className="sd-example-screen" label={t(`Play ${title}`, `Spill av ${title}`)}>
      <img src={film.media.poster} alt={film.alt} loading="lazy" decoding="async" />
      <span className="sd-example-play"><PlayIcon /></span>
    </FilmTrigger>
    <figcaption><Link href={`/work/${id}`}>{title}<Arrow /></Link><span>{t(film.category, film.categoryNb)} · {film.duration}</span><p>{note}</p></figcaption>
  </figure>;
}

export function ServicePage({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  const processTitle = service.slug === "sosialt" ? t("Planned for the channel.", "Planlagt for kanalen.") : service.slug === "kampanje" ? t("One direction. Every version.", "Én retning. Alle versjonene.") : t("The idea stays with the film.", "Ideen følger filmen.");
  const stepNames = service.slug === "film" ? [t("Before the shoot", "Før opptak"), t("On set", "Opptak"), t("In the edit", "I klippen")]
    : service.slug === "kampanje" ? [t("The message", "Budskapet"), t("Shoot and versions", "Opptak og versjoner"), t("Delivery", "Levering")]
      : [t("Channel and rhythm", "Kanal og rytme"), t("Framed for the format", "Riktig format"), t("Edits and next shoot", "Klipp og neste opptak")];
  // Real frames from the page's own examples accompany the steps.
  const stepFrames = [filmFrames[service.examples[0]]?.[0], filmFrames[service.examples[1]]?.[1], filmFrames[service.examples[0]]?.[2]];
  const stepSources = [service.examples[0], service.examples[1], service.examples[0]];
  const lead = service.examples[0]; const leadFilm = originalFilm(lead);
  const hero = service.slug === "film" ? <Letterbox id={lead} title={null} />
    : service.slug === "kampanje" ? <Formats id={lead} />
      : <div className="sd-social-hero"><Vertical id={lead} /></div>;
  const heroCaption = <div className="sd-hero-caption">
    <FilmTrigger id={lead} className="sd-hero-play" label={t(`Play ${displayFilmTitle(lead)}`, `Spill av ${displayFilmTitle(lead)}`)}><PlayIcon /></FilmTrigger>
    <div><Link href={`/work/${lead}`}>{displayFilmTitle(lead)}<Arrow /></Link><span>{t(leadFilm.category, leadFilm.categoryNb)} · {leadFilm.duration}{service.slug === "kampanje" ? t(" · reframed for three placements", " · beskåret for tre flater") : ""}</span></div>
    <p>{service.evidence[0][locale]}</p>
  </div>;
  return <SiteFrame className={`sv-page sd-page sd-${service.slug}`} type={service.type}>
    <header className="sd-head">
      <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
      <h1>{soft(service.title[locale])}</h1>
      <div className="sd-intro"><p className="sd-lead">{service.lead[locale]}</p><p>{service.intro[locale]}</p></div>
    </header>
    <section className="sd-hero" aria-label={t("Work example", "Arbeidseksempel")}>{hero}{heroCaption}</section>
    <section className="sd-scope">
      <div><h2>{soft(service.occasion[locale])}</h2><p>{service.occasionBody[locale]}</p></div>
      <Deliveries service={service} />
    </section>
    <section className="sd-process" aria-labelledby="sd-process-title">
      <h2 id="sd-process-title">{processTitle}</h2>
      <ol>{service.process.map((step, index) => <li key={step.en}>
        {stepFrames[index] && <figure><img src={stepFrames[index]!.src} alt={t(`Frame from ${displayFilmTitle(stepSources[index])}`, `Bilde fra ${displayFilmTitle(stepSources[index])}`)} loading="lazy" decoding="async" /><figcaption>{displayFilmTitle(stepSources[index])} · {timecode(stepFrames[index]!.time)}</figcaption></figure>}
        <h3><b>{index + 1}</b>{stepNames[index]}</h3><p>{step[locale]}</p>
      </li>)}</ol>
    </section>
    <section className="sd-examples" aria-labelledby="sd-examples-title">
      <h2 id="sd-examples-title">{t("Another example", "Et annet eksempel")}</h2>
      <div><Example id={service.examples[1]} note={service.evidence[1][locale]} /></div>
    </section>
    <MoreServices current={service.slug} />
  </SiteFrame>;
}

function MoreServices({ current }: { current: string }) {
  const { locale, t } = useLanguage();
  const items = [...services.map(item => ({ href: `/services/${item.slug}`, slug: item.slug, title: item.title[locale] })), { href: cgiHref, slug: "3d-modellering", title: t("3D and CGI", "3D og CGI") }].filter(item => item.slug !== current);
  return <aside className="sd-more"><h2>{t("More from 35mm", "Mer fra 35mm")}</h2><nav aria-label={t("Other services", "Andre tjenester")}>{items.map(item => <Link key={item.slug} href={item.href}>{soft(item.title)}<Arrow /></Link>)}</nav></aside>;
}

export function ModellingPage() {
  const { t } = useLanguage();
  const skills = [
    { id: "layout", title: t("Modelling", "Modellering"), body: t("Objects, products and sets built in Blender, matched to the camera of the shot.", "Objekter, produkter og miljøer bygget i Blender, matchet mot kameraet i opptaket.") },
    { id: "light", title: t("Light and materials", "Lys og materialer"), body: t("Light calibrated against the footage, so metal, print and film read as part of the scene.", "Lys kalibrert mot opptaket, så metall, trykk og film leses som en del av scenen.") },
    { id: "final", title: t("Animation and compositing", "Animasjon og kompositt"), body: t("Movement, motion blur and grain, composited into the plate so the image holds together.", "Bevegelse, bevegelsesuskarphet og korn, komponert inn i opptaket så bildet henger sammen.") },
  ];
  const uses = [t("Products and packshots without a physical sample", "Produkter og packshots uten fysisk eksemplar"), t("Objects and set extensions added to filmed footage", "Objekter og miljø lagt inn i filmede opptak"), t("Animated marks, titles and graphic elements in 3D", "Animerte logoer, titler og grafiske elementer i 3D"), t("CGI moments for campaigns, music videos and social", "CGI-øyeblikk til kampanjer, musikkvideoer og sosialt")];
  return <SiteFrame className="sv-page sd-page sd-cgi" type="3D modelling">
    <header className="sd-head">
      <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
      <h1>{t("3D and CGI", "3D og CGI")}</h1>
      <div className="sd-intro"><p className="sd-lead">{t("3D modelling in Blender, materials, light, animation and compositing.", "3D-modellering i Blender, materialer, lys, animasjon og kompositt.")}</p><p>{t("We build digital objects and environments and place them in real footage, or create the whole image in CGI.", "Vi bygger digitale objekter og miljøer og setter dem inn i ekte opptak, eller lager hele bildet i CGI.")}</p></div>
    </header>
    <CgiBreakdown variant="service" />
    <section className="sd-skills" aria-labelledby="sd-skills-title">
      <h2 id="sd-skills-title">{t("What goes into the image", "Det som går inn i bildet")}</h2>
      <div>{skills.map(skill => <article key={skill.id}><img src={`/media/cgi-study/${skill.id}-mobile.webp`} alt="" loading="lazy" decoding="async" /><h3>{skill.title}</h3><p>{skill.body}</p></article>)}</div>
    </section>
    <section className="sd-study">
      <h2>{t("How the study was made", "Slik ble studien laget")}</h2>
      <div>
        <p>{t("The plate is a locked-off shot from Pauserommet. We solved the camera from the wall, the two downpipes and a person standing in the same shot, then modelled the cartridge and a film path that unwinds from the spool inside it.", "Opptaket er et låst bilde fra Pauserommet. Kameraet ble beregnet ut fra veggen, de to nedløpsrørene og en person som står i samme bilde. Deretter modellerte vi filmrullen og en filmbane som vikles av spolen inne i den.")}</p>
        <p>{t("Light was calibrated against the wall in the footage, the lawn in front of the base was keyed back from the original, and grain was laid over the whole frame. The frames on the strip are stills from our own films.", "Lyset ble kalibrert mot veggen i opptaket, gresset foran rullen ble hentet tilbake fra originalen, og korn ble lagt over hele bildet. Rutene på filmstripen er bilder fra våre egne filmer.")}</p>
        <p className="sd-note">{t("Our own study, not a client production.", "Egen studie, ikke et kundeprosjekt.")}</p>
      </div>
    </section>
    <section className="sd-uses"><h2>{t("Used for", "Brukes til")}</h2><ul>{uses.map(use => <li key={use}>{use}</li>)}</ul></section>
    <MoreServices current="3d-modellering" />
  </SiteFrame>;
}
