"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { originalFilm, type OriginalFilm } from "@/lib/original-films";
import { Arrow } from "../icons";
import { MotionMedia } from "../motion-media";
import { MotionToggle, useMotion } from "../motion-provider";
import { FilmPlayer } from "../film-player";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { contactEmail } from "@/lib/site";
import { CinematicHeader, type HeaderDirection } from "./cinematic-header";
import { useCinematicMotion } from "./cinematic-motion";
import { CinematicOpening, heroDirection } from "./cinematic-opening";

export type ShowcaseVariant = "sequence" | "editorial" | "diptych";
export type MonolithConcept = "billboard" | "spread" | "wordmark";
const ilden = originalFilm("ilden");
const team = originalFilm("the-team");
const food = originalFilm("texyy");
const sunlit = originalFilm("solstreif");
const openingWide = { ...ilden.media, src: ilden.media.mobileSrc };
const openingPortrait = { ...food.media, src: food.media.mobileSrc };

function Mark({ className = "" }: { className?: string }) {
  return <Image className={`m-mark ${className}`} src="/brand/35mm.svg" alt="35MM" width={955} height={308} unoptimized />;
}

// Two scenes share one motion rule. The source composition stays intact.
function Scene({ className, children, id }: { className: string; children: ReactNode; id?: string }) {
  const root = useRef<HTMLElement>(null);
  const { playing, reduced } = useMotion();
  useEffect(() => {
    const element = root.current;
    if (!element || reduced || !playing || window.matchMedia("(max-width: 700px)").matches) return;
    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      element.style.setProperty("--progress", Math.max(0, Math.min(1, -rect.top / travel)).toFixed(4));
    };
    const schedule = () => { if (visible && !frame) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
    observer.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      element.style.removeProperty("--progress");
    };
  }, [playing, reduced]);
  return <section ref={root} className={className} id={id}>{children}</section>;
}

function Caption({ project }: { project: OriginalFilm }) {
  const { t } = useLanguage();
  return <div className="m-caption">
    <div><Link href={`/work/${project.id}`}><h3>{project.title}</h3></Link><span>{t(project.category, project.categoryNb)}</span></div>
    <FilmPlayer film={project.film} title={project.title} />
  </div>;
}

function WorkFrame({ project, className = "", sizes = "(max-width: 700px) 90vw, 60vw" }: { project: OriginalFilm; className?: string; sizes?: string }) {
  return <article className={`m-work-frame ${className}`} style={{ "--work-ratio": project.ratio } as CSSProperties}>
    <Link href={`/work/${project.id}`} className="m-image-link" aria-label={project.title}>
      <MotionMedia media={project.media} sizes={sizes} />
      <span className="m-image-action"><Arrow diagonal /></span>
    </Link>
    <Caption project={project} />
  </article>;
}

function Opening({ concept }: { concept: MonolithConcept }) {
  const { t } = useLanguage();
  return <Scene className="m-opening" id="opening"><div className="m-opening-pin">
    <div className="m-light" aria-hidden="true" />
    <h1 className="m-title">{concept === "wordmark" ? <><Mark /><span className="m-wordmark-description">{t("Creative production.", "Kreativ produksjon.")}</span></> : <><span>{t("The full", "Hele")}</span><span>{t("picture.", "bildet.")}</span></>}</h1>
    <div className="m-room" aria-hidden="true">
      <div className="m-plane m-plane-wide"><MotionMedia media={openingWide} mobilePlayback={false} sizes="40vw" /></div>
      <div className="m-plane m-plane-campaign"><MotionMedia media={team.media} priority sizes="(max-width: 700px) 74vw, 38vw" /></div>
      <div className="m-plane m-plane-portrait"><MotionMedia media={openingPortrait} mobilePlayback={false} sizes="14vw" /></div>
    </div>
    <div className="m-opening-bottom"><p>{t("Campaigns, films and content.", "Kampanjer, filmer og innhold.")}<br />{t("Conceived and produced by 35MM.", "Utviklet og produsert av 35MM.")}</p><a href={concept === "spread" ? "#work" : "#approach"} className="m-underlined">{t("See what we can make", "Se hva vi kan lage")}<Arrow /></a><MotionToggle /></div>
  </div></Scene>;
}

function Introduction() {
  const { t } = useLanguage();
  return <section className="m-introduction" id="approach" aria-labelledby="m-positioning">
    <div className="m-section-note"><span>35MM</span><p>{t("For brands,", "For merkevarer,")}<br />{t("agencies and artists.", "byråer og artister.")}</p></div>
    <div className="m-introduction-copy"><h2 id="m-positioning">{t("We shape the visual world around your brand.", "Vi gir merkevaren din et eget uttrykk.")}</h2><p>{t("From the campaign that sets the tone to the content that keeps it going. We develop the idea, make the work and prepare every piece for where it needs to be.", "Fra kampanjen som setter tonen, til innholdet som følger den opp. Vi utvikler ideen, lager arbeidet og gjør hver del klar for flatene den skal ut på.")}</p><a href="#capabilities" className="m-underlined">{t("Working with us", "Slik jobber vi sammen")}<Arrow /></a></div>
  </section>;
}

function CampaignEdit({ includeSunlit = false }: { includeSunlit?: boolean }) {
  const { t } = useLanguage();
  return <section className="m-campaign-section" id="work" aria-labelledby="m-work-heading">
    <div className="m-work-intro"><h2 id="m-work-heading">{t("Out in the world.", "Ute i verden.")}</h2><Link href="/work" className="m-underlined">{t("All work", "Alle prosjekter")}<Arrow diagonal /></Link></div>
    <div className="m-campaign-edit"><WorkFrame project={team} className="m-team" /><div className="m-food-column"><p className="m-work-note">{t("A campaign has more than one frame.", "En kampanje har mer enn én flate.")}</p><WorkFrame project={food} className="m-food" sizes="(max-width: 700px) 64vw, 24vw" /></div>{includeSunlit && <WorkFrame project={sunlit} className="m-sunlit" sizes="100vw" />}</div>
  </section>;
}

function Collaborations() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const ways = [
    { title: t("The campaign.", "Kampanjen."), text: t("Something new to launch. Something worth getting behind. We develop the concept and produce the film, photography and cutdowns that bring it to your audience.", "Et nytt produkt. En lansering. Noe å samle folk rundt. Vi utvikler konseptet og produserer filmen, bildene og uttakene som tar det ut til publikum."), type: "Campaign delivery", project: originalFilm("jewels"), link: t("Plan a campaign", "Planlegg en kampanje") },
    { title: t("The content.", "Innholdet."), text: t("A series, a season or a longer collaboration. We plan and produce content for your channels, with a consistent point of view from one release to the next.", "En serie, en sesong eller et fast samarbeid. Vi planlegger og produserer innhold for kanalene dine, med et uttrykk som henger sammen fra gang til gang."), type: "Ongoing content", project: food, link: t("Plan ongoing content", "Planlegg løpende innhold") },
    { title: t("The production.", "Produksjonen."), text: t("Already have the idea? We build the production around it, from casting and locations to the shoot, edit, colour and sound. Alongside your agency or directly with you.", "Har dere ideen? Vi bygger produksjonen rundt den, fra casting og location til opptak, klipp, farger og lyd. Sammen med byrået deres eller direkte med dere."), type: "Full production", project: originalFilm("megamo"), link: t("Bring us your idea", "Ta med ideen til oss") },
  ];
  const current = ways[selected];
  return <section className="m-collaborations" id="capabilities" aria-labelledby="m-capability-heading">
    <div className="m-capability-heading"><span className="m-eyebrow">{t("Working with 35MM", "Sammen med 35MM")}</span><h2 id="m-capability-heading">{t("All the way.", "Hele veien.")}</h2><p>{t("One production partner. From the first reference to the final delivery.", "Én produksjonspartner. Fra første referanse til ferdig levering.")}</p></div>
    <div className="m-collaboration-layout">
      <div className="m-capability-proof" aria-label={t("Selected work", "Utvalgt arbeid")}><div className="m-proof-stage"><div className="m-proof-frame" style={{ aspectRatio: current.project.ratio }}><MotionMedia key={current.project.id} media={current.project.media} sizes="(max-width: 700px) 88vw, 45vw" /></div></div><Caption project={current.project} /></div>
      <div className="m-collaboration-choices">{ways.map((way, index) => <div className="m-collaboration-choice" key={way.type}>
        <h3><button type="button" id={`m-way-${index}`} aria-expanded={selected === index && expanded} aria-controls={`m-way-panel-${index}`} onClick={() => { setExpanded(selected === index ? !expanded : true); setSelected(index); }}><span>{way.title}</span><span className="m-plus" aria-hidden="true">{selected === index && expanded ? "−" : "+"}</span></button></h3>
        <div className="m-way-panel" role="region" id={`m-way-panel-${index}`} aria-labelledby={`m-way-${index}`} hidden={selected !== index || !expanded}><p>{way.text}</p><Link href={`/contact?type=${encodeURIComponent(way.type)}`} className="m-underlined">{way.link}<Arrow diagonal /></Link></div>
      </div>)}</div>
    </div>
    <div className="m-production-line"><p>{t("An idea, carried through.", "En idé, fulgt helt ut.")}</p><span>{t("Concept", "Konsept")}<Arrow />{t("Production", "Produksjon")}<Arrow />{t("Post", "Etterarbeid")}<Arrow />{t("Delivery", "Levering")}</span><Link href="/capabilities">{t("Inside the process", "Mer om prosessen")}<Arrow diagonal /></Link></div>
  </section>;
}

function Feature({ variant }: { variant: ShowcaseVariant }) {
  return <Scene className={`m-feature m-feature-${variant}`} id="ilden"><div className="m-feature-pin">
    <div className="m-feature-title" aria-hidden="true"><span>ILDEN</span><span>PUSTER LIV.</span></div>
    <article className="m-feature-work"><div className="m-feature-image"><MotionMedia media={ilden.media} sizes="100vw" /></div><Caption project={ilden} /></article>
    {variant === "diptych" && <div className="m-feature-still"><Image src={ilden.detail} alt="" width={960} height={540} /></div>}
  </div></Scene>;
}

function StudioNote() {
  const { t } = useLanguage();
  const notebook = originalFilm("passages");
  return <section className="m-studio-note" id="studio" aria-labelledby="m-studio-heading">
    <div className="m-studio-copy"><span className="m-eyebrow">35MM / Studio</span><h2 id="m-studio-heading">{t("Curious minds.", "Nysgjerrige på folk.")}<br /><span>{t("A particular eye.", "Nøye på uttrykk.")}</span></h2><p>{t("We like work with a point of view. And the conversations that make it better. We work closely with the people behind the brand, from the first references to the details in the last cut.", "Vi liker arbeid med personlighet. Og samtalene som gjør det bedre. Vi jobber tett med menneskene bak merkevaren, fra de første referansene til detaljene i siste klipp.")}</p><Link href="/studio" className="m-underlined">{t("Meet 35MM", "Bli kjent med 35MM")}<Arrow diagonal /></Link><span className="m-endorsement">A Syntax production company</span></div>
    <div className="m-studio-visual"><WorkFrame project={notebook} sizes="(max-width: 700px) 88vw, 43vw" /><p>{t("Work starts with paying attention.", "Arbeidet begynner med å legge merke til ting.")}</p></div>
    <div className="m-archive-invitation"><span>{t("More sides of 35MM", "Flere sider av 35MM")}</span><Link href="/work">{t("Explore the archive", "Se alle prosjektene")}<Arrow diagonal /></Link></div>
  </section>;
}

export function MonolithExperience({ variant, preview, concept = "spread", header = "cinemascope" }: { variant: ShowcaseVariant; preview: boolean; concept?: MonolithConcept; header?: HeaderDirection }) {
  const { t, locale } = useLanguage();
  const query = useSearchParams();
  const hero = heroDirection(query.get("hero"));
  const mainRef = useRef<HTMLElement>(null);
  useCinematicMotion(mainRef);
  return <main ref={mainRef} id="main" className={`monolith m-concept-${concept} m-cinematic`} data-language={locale}>
    <CinematicHeader initialDirection={header} preview={preview} />
    {hero === "original" ? <Opening concept={concept} /> : <CinematicOpening direction={hero} />}
    {concept === "spread" ? <><CampaignEdit includeSunlit /><Introduction /><Collaborations /></> : concept === "wordmark" ? <><Introduction /><Collaborations /><CampaignEdit /></> : <><Introduction /><CampaignEdit /><Collaborations /></>}
    <Feature variant={variant} />
    <StudioNote />
    <footer className="m-footer" id="contact"><div className="m-footer-top"><div className="m-footer-prelude"><span className="m-eyebrow">{t("Your next project", "Ditt neste prosjekt")}</span><p>{t("A launch. A fresh start. Something that needs to take shape.", "En lansering. En ny retning. Noe som trenger å ta form.")}<br />{t("Bring us what you have in mind.", "Ta med det dere har i tankene.")}</p></div><Link href="/contact">{t("What have you", "Hva har dere")}<br /><span>{t("got in mind?", "på gang?")}</span><Arrow diagonal /></Link><Link href="/contact" className="m-footer-contact">{t("Start a conversation", "Ta kontakt")}<Arrow diagonal /></Link></div>
      <div className="m-footer-bottom"><Link href="/" aria-label="35MM"><Mark /></Link><p>{t("Creative production", "Kreativ produksjon")}<br />A Syntax production company{contactEmail && <><br /><a href={`mailto:${contactEmail}`}>{contactEmail}</a></>}</p><nav aria-label={t("Footer", "Bunnmeny")}><Link href="/work">{t("Work", "Prosjekter")}</Link><Link href="/capabilities">{t("What we do", "Hva vi gjør")}</Link><Link href="/studio">Studio</Link></nav><LanguageSwitch /><MotionToggle /><a href="#main" className="m-back-top" aria-label={t("Back to top", "Til toppen")}><Arrow /></a></div>
    </footer>
    {preview && <nav className="m-review-nav" aria-label="Monolith concepts"><Link href="/">Åpne valgt retning</Link><div>{(["billboard", "spread", "wordmark"] as const).map((item, index) => <Link key={item} href={`/retninger/monolith?concept=${item}`} aria-current={concept === item ? "page" : undefined}>{["01 / Monument", "02 / Editorial", "03 / Wordmark"][index]}</Link>)}</div></nav>}
  </main>;
}
