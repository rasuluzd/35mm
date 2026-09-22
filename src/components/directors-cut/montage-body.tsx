"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilm } from "@/lib/original-films";
import { selectedStillFor } from "@/lib/selected-stills";
import { startingPoints, type StartingPoint } from "@/lib/starting-points";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FilmTrigger, PlayIcon } from "./shared";
import { SiteFooter } from "./site-content";

function WorkPlate({ id, poster }: { id: string; poster?: string }) {
  const film = originalFilm(id); const { t } = useLanguage();
  const slot = useId(); const active = useContext(Attention) === slot;
  const still = poster || selectedStillFor(id, film.media.poster);
  return <figure className="mx-plate" data-film-id={id} style={{ "--mx-ratio": film.ratio } as CSSProperties}>
    <FilmTrigger id={id} className="mx-film" label={t(`Play film: ${film.title}`, `Spill film: ${film.title}`)}>
      <div data-preview-slot={slot}><MotionMedia media={{ ...film.media, poster: still, mobilePoster: still }} active={active} sizes="(max-width: 760px) 92vw, 65vw" /></div>
      <span className="mx-play"><PlayIcon /><span>{t("Play film", "Spill film")}</span><small>{film.duration}</small></span>
    </FilmTrigger>
    <figcaption><Link href={`/work/${id}`}>{film.title}<span>{t("About the project", "Om prosjektet")}</span></Link><span>{t(film.category, film.categoryNb)}</span></figcaption>
  </figure>;
}

function ProductionSequence() {
  const { t } = useLanguage();
  return <section className="mx-production" id="approach" aria-labelledby="mx-production-title">
    <header className="mx-production-intro">
      <h2 id="mx-production-title"><span>{t("Creative", "Kreativ")}</span><span>{t("production", "produksjon")}</span></h2>
      <div><p>{t("We develop ideas and make films, campaigns and content. From the first thought to the final edit — with you or your agency.", "Vi utvikler ideer og lager film, kampanjer og innhold. Fra første tanke til ferdig uttrykk — sammen med dere eller byrået deres.")}</p><nav aria-label={t("Our services", "Tjenestene våre")}><a href="#mx-film">{t("Film production", "Filmproduksjon")}</a><a href="#mx-campaign">{t("Campaign content", "Kampanjeinnhold")}</a><a href="#mx-social">{t("Social content", "Sosialt innhold")}</a></nav></div>
    </header>
    <article className="mx-chapter mx-cinema" id="mx-film">
      <div className="mx-chapter-copy"><h3>{t("Film production", "Filmproduksjon")}</h3><p className="mx-lead">{t("Give the story its own expression.", "Gi fortellingen et eget uttrykk.")}</p><p>{t("Commercials, music videos and narrative film. We develop the idea, plan the shoot and follow the film through direction, editing, colour and sound.", "Reklamefilm, musikkvideo og fortellende film. Vi utvikler ideen, planlegger opptakene og følger filmen gjennom regi, klipp, farge og lyd.")}</p><Link className="mx-text-link" href="/services/film">{t("About film production", "Om filmproduksjon")}</Link></div>
      <WorkPlate id="pauserommet" poster="/media/bildefelt/new-cut/pauserommet-overhead.webp" />
      <p className="mx-chapter-note">{t("One story. Its own rhythm.", "Én fortelling. Sin egen rytme.")}</p>
    </article>
    <article className="mx-chapter mx-campaign" id="mx-campaign">
      <h3>{t("Campaign", "Kampanje")}<br />{t("content", "innhold")}</h3>
      <WorkPlate id="the-team" />
      <div className="mx-chapter-copy"><p className="mx-lead">{t("One idea. Several places to meet it.", "Én idé. Flere steder å møte den.")}</p><p>{t("Campaign films, product films and branded content. We plan the main film and shorter versions together, so the expression holds across the launch.", "Kampanjefilm, produktfilm og branded content. Vi planlegger hovedfilm og kortere versjoner sammen, slik at uttrykket henger sammen gjennom lanseringen.")}</p><Link className="mx-text-link" href="/services/kampanje">{t("About campaign content", "Om kampanjeinnhold")}</Link></div>
    </article>
    <article className="mx-chapter mx-social" id="mx-social">
      <div className="mx-chapter-copy"><h3>{t("Social", "Sosialt")}<br />{t("content", "innhold")}</h3><p className="mx-lead">{t("Made for the small screen.", "Laget for den lille skjermen.")}</p><p>{t("Reels, short films and content over time. We plan for the channel, audience and publishing rhythm from the start — for one release or an ongoing collaboration.", "Reels, korte filmer og innhold over tid. Vi planlegger for kanal, publikum og publiseringsrytme fra start — til ett slipp eller et løpende samarbeid.")}</p><Link className="mx-text-link" href="/services/sosialt">{t("About social content", "Om sosialt innhold")}</Link></div>
      <WorkPlate id="texyy" />
      <p className="mx-social-note">{t("The format is part of the idea.", "Formatet er en del av ideen.")}</p>
    </article>
  </section>;
}

export function StartingConversation() {
  const { locale, t } = useLanguage(); const { reduced, paused } = useMotion();
  const [choice, setChoice] = useState<StartingPoint>("idea"); const panel = useRef<HTMLDivElement>(null); const id = useId();
  const content = {
    idea: { title: t("Let’s find out what to make.", "La oss finne ut hva vi skal lage."), body: t("We start with what you want to communicate and who you want to reach. Together we find a direction and a sensible production scope.", "Vi starter med det dere vil formidle og hvem dere vil nå. Sammen finner vi en retning og et fornuftig omfang for produksjonen."), bring: t("A product, a track, references or simply the question you are working on.", "Et produkt, en låt, referanser eller bare spørsmålet dere jobber med."), action: t("Talk about the idea", "Snakk om ideen") },
    brief: { title: t("Let’s plan the production.", "La oss planlegge produksjonen."), body: t("We review the concept, the formats and the deadline. Then we clarify direction, locations, people and which parts of the production you need us to handle.", "Vi går gjennom konseptet, formatene og fristen. Så avklarer vi regi, steder, mennesker og hvilke deler av produksjonen dere trenger oss til."), bring: t("The brief or concept, intended channels and any fixed dates.", "Briefen eller konseptet, aktuelle kanaler og eventuelle faste datoer."), action: t("Discuss the production", "Avklar produksjonen") },
    footage: { title: t("Let’s look at what you have.", "La oss se på det dere har."), body: t("We review the footage and your intended use. You get a proposal for new edits, versions and any additional filming that may be needed.", "Vi ser gjennom opptakene og hva de skal brukes til. Dere får et forslag til nye klipp, versjoner og eventuelle opptak som mangler."), bring: t("A link to the footage, existing edits and where the new content will appear.", "En lenke til opptakene, eksisterende klipp og hvor det nye innholdet skal brukes."), action: t("Discuss the footage", "Snakk om materialet") },
  }[choice];
  function select(value: StartingPoint) {
    if (value === choice) return;
    setChoice(value);
    if (!reduced && !paused) { panel.current?.getAnimations().forEach(animation => animation.cancel()); panel.current?.animate([{ opacity: .35, transform: "translateY(7px)", clipPath: "inset(0 0 4% 0)" }, { opacity: 1, transform: "translateY(0)", clipPath: "inset(0)" }], { duration: 230, easing: "cubic-bezier(.16,1,.3,1)" }); }
  }
  return <section className="mx-start" aria-labelledby={`${id}-heading`}>
    <div className="mx-start-intro"><h2 id={`${id}-heading`}>{t("Where do", "Hvor starter")}<br />{t("we start?", "vi?")}</h2><p>{t("Choose what you have. See how we can take it further.", "Velg det dere har. Se hvordan vi kan ta det videre.")}</p></div>
    <div className="mx-start-choices" role="radiogroup" aria-label={t("Your starting point", "Deres utgangspunkt")}>
      {(Object.keys(startingPoints) as StartingPoint[]).map((value, index, values) => <button key={value} type="button" role="radio" aria-checked={choice === value} aria-controls={`${id}-result`} tabIndex={choice === value ? 0 : -1} onClick={() => select(value)} onKeyDown={event => { if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return; event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (index + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : 2)) % 3; select(values[next]); (event.currentTarget.parentElement?.children[next] as HTMLElement)?.focus(); }}><span className="mx-radio" aria-hidden="true" />{startingPoints[value][locale]}</button>)}
    </div>
    <div ref={panel} id={`${id}-result`} className="mx-start-result"><div aria-live="polite" aria-atomic="true"><p className="mx-choice-name">{startingPoints[choice][locale]}</p><h3>{content.title}</h3><p>{content.body}</p><div className="mx-bring"><h4>{t("Useful to bring", "Ta gjerne med")}</h4><p>{content.bring}</p></div></div><Link className="mx-start-action" href={`/contact?start=${choice}`}>{content.action}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" /></svg></Link><small>{t("Your choice follows you to the enquiry.", "Valget følger med til forespørselen.")}</small></div>
  </section>;
}

export function MontageBody() {
  const { t } = useLanguage(); const { reduced, paused } = useMotion(); const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced || paused || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => { gsap.utils.toArray<HTMLElement>(".mx-chapter .mx-film").forEach(element => { gsap.fromTo(element, { clipPath: "inset(0 0 8% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .8, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } }); }); }, root);
    return () => context.revert();
  }, [reduced, paused]);
  return <div className="mx-body" ref={root}><ProductionSequence /><section className="mx-more" id="work"><div><h2>{t("More", "Flere")}<br />{t("expressions.", "uttrykk.")}</h2><p>{t("Products, people and different visual worlds. Explore the rest of our work.", "Produkter, mennesker og ulike visuelle verdener. Utforsk resten av arbeidene våre.")}</p><Link className="mx-archive-link" href="/work">{t("All work", "Alle arbeidene")}<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M6 24h34M26 10l14 14-14 14" stroke="currentColor" strokeWidth="2" /></svg></Link></div><WorkPlate id="megamo" /></section><StartingConversation /><div className="ds-site bf-site mx-footer"><SiteFooter /></div></div>;
}
