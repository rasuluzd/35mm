"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services, serviceForWork, type Service } from "@/lib/services";
import { originalFilm } from "@/lib/original-films";
import { workNotes } from "@/lib/work-notes";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { DirectorsShell, Mark } from "./shared";
import { Film, FilmField } from "./film-field";

function serviceTitle(service: Service, locale: "nb" | "en") {
 return locale === "en" ? service.title.en : service.title.nb.replace("Filmproduksjon", "Film\u00adproduksjon").replace("Kampanjeinnhold", "Kampanje\u00adinnhold");
}
export function SiteArrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }
export function SiteLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) { return <Link className={`ds-link${primary ? " ds-link-primary" : ""}`} href={href}><span>{children}</span><SiteArrow /></Link>; }

/** The frame changes perspective, while text and links remain in document flow. */
function FrameDiagram({ variant = "wide" }: { variant?: string }) {
  const root = useRef<HTMLDivElement>(null); const { playing, reduced } = useMotion();
  useEffect(() => {
    if (!playing || reduced || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(".ds-plane", { rotateY: -36, rotateX: 7, xPercent: -12 }, { rotateY: 0, rotateX: 0, xPercent: 0, stagger: .12, ease: "power2.inOut", scrollTrigger: { trigger: root.current, start: "top 65%", end: "bottom 35%", scrub: .3 } });
    }, root);
    return () => context.revert();
  }, [playing, reduced]);
  return <div ref={root} className={`ds-diagram ds-diagram-${variant}`} aria-hidden="true"><div className="ds-plane" /><div className="ds-plane" /><div className="ds-plane" /></div>;
}

export function SiteFooter({ invite = true, type, action }: { invite?: boolean; type?: string; action?: string }) {
  const { t } = useLanguage();
  return <footer className="ds-footer" id="contact">
    {invite && <div className="ds-invitation"><p>{t("Have a production in mind?", "Har dere en produksjon på gang?")}</p><Link className="ds-contact-title" href={type ? `/contact?type=${encodeURIComponent(type)}` : "/contact"}><span>{t("Let’s talk.", "La oss snakke.")}</span><SiteArrow /></Link><div className="ds-invitation-bottom"><p>{t("Tell us what you want to make, where it will appear and when you need it.", "Fortell oss hva dere vil lage, hvor det skal brukes og når dere trenger det.")}</p><SiteLink href={type ? `/contact?type=${encodeURIComponent(type)}` : "/contact"}>{action || t("Tell us about the project", "Fortell om prosjektet")}</SiteLink></div></div>}
    <div className="ds-footer-base"><Link href="/" aria-label={t("35MM home", "35MM forside")}><Mark /></Link><p>{t("Creative production", "Kreativ produksjon")}<span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span></p><nav aria-label={t("Footer navigation", "Bunnmeny")}><Link href="/work">{t("Work", "Arbeid")}</Link><Link href="/services">{t("Services", "Tjenester")}</Link><Link href="/studio">Studio</Link><Link href="/contact">{t("Contact", "Kontakt")}</Link></nav><div>{contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}<LanguageSwitch /></div></div>
  </footer>;
}

export function SiteFrame({ children, className = "", invite = true, type, action }: { children: ReactNode; className?: string; invite?: boolean; type?: string; action?: string }) {
  const pathname = usePathname();
  return <DirectorsShell key={pathname} concept="second fc-cut fc-dybde ds-inner" baseHref="/"><FilmField className={`ds-site ${className}`}>{children}<SiteFooter invite={invite} type={type} action={action} /></FilmField></DirectorsShell>;
}

export function ServiceRows() {
  const { locale, t } = useLanguage();
  return <div className="ds-service-rows">{services.map(service => <Link key={service.slug} className="ds-service-row" href={`/services/${service.slug}`}><h3>{serviceTitle(service, locale)}</h3><p>{service.summary[locale]}</p><span className="ds-row-arrow"><SiteArrow /><span className="sr-only">{t("Read more", "Les mer")}</span></span></Link>)}</div>;
}

export function HomeContent() {
  const { t } = useLanguage();
  return <div className="ds-site ds-home">
    <section id="work" className="ds-selected ds-section"><div className="ds-section-heading"><h2>{t("Selected", "Utvalgt")}<br />{t("work.", "arbeid.")}</h2><p>{t("From a campaign film to a short product release. The idea determines the production, and where the work will appear determines the format.", "Fra kampanjefilm til et kort produktslipp. Ideen styrer produksjonen, og bruken styrer formatet.")}</p></div>
      <div className="ds-campaign-example"><div className="ds-example-copy"><span className="ds-eyebrow">{t("Campaign / 00:38", "Kampanje / 00:38")}</span><h3>Motionview<br />× Festningen</h3><p>{t("Streetwear, portraits and graphic product images. The team brings several visual techniques into one film.", "Streetwear, portretter og grafiske produktbilder. The team samler flere visuelle grep i én film.")}</p><SiteLink href="/services/kampanje">{t("Campaign content", "Kampanjeinnhold")}</SiteLink></div><Film id="the-team" reveal /></div>
      <div className="ds-social-example"><Film id="texyy" reveal /><div className="ds-example-copy"><span className="ds-eyebrow">{t("Social / 00:18", "Sosialt / 00:18")}</span><h3>{t("Made for", "Laget for")}<br />{t("the format.", "formatet.")}</h3><p>{t("Helt texyy moves straight from preparation to product. A vertical film with the burger and JØNK offer in focus.", "Helt texyy går rett fra tilberedning til produkt. En vertikal film med burgeren og JØNK-tilbudet i fokus.")}</p><SiteLink href="/services/sosialt">{t("Content for social channels", "Innhold til sosiale kanaler")}</SiteLink></div></div>
      <div className="ds-archive-door"><span>{t("15 films. More subjects, formats and stories.", "15 filmer. Flere motiver, formater og fortellinger.")}</span><SiteLink href="/work">{t("See all work", "Se alle arbeidene")}</SiteLink></div>
    </section>
    <section id="approach" className="ds-home-services ds-section"><div className="ds-section-heading"><h2>{t("Creative", "Kreativ")}<br />{t("production.", "produksjon.")}</h2><p>{t("We develop ideas and produce films and content for brands, agencies and artists. For a single production or an ongoing collaboration.", "Vi utvikler ideer og produserer film og innhold for merkevarer, byråer og artister. Til én produksjon eller et løpende samarbeid.")}</p></div><ServiceRows /></section>
    <section className="ds-home-method ds-section"><FrameDiagram /><div><h2>{t("From brief", "Fra brief")}<br />{t("to finished film.", "til ferdig film.")}</h2><p>{t("We bring creative development, production and post together. Bring a finished brief, or work with us to find the idea. We agree on scope, formats and the production plan before shooting.", "Vi samler idéutvikling, produksjon og etterarbeid. Kom med en ferdig brief, eller finn ideen sammen med oss. Vi avklarer omfang, formater og produksjonsplan før opptak.")}</p><SiteLink href="/studio">{t("How we work", "Slik jobber vi")}</SiteLink></div></section>
    <SiteFooter />
  </div>;
}

export function ServicesIndex() {
  const { t } = useLanguage();
  return <SiteFrame className="ds-services-index"><header className="ds-page-opening ds-section"><h1>{t("What we", "Dette")}<br /><span>{t("make.", "lager vi.")}</span></h1><div className="ds-opening-bottom"><p>{t("Film, campaign content and social content. Three ways to start a collaboration — with idea, production and post brought together.", "Film, kampanjeinnhold og innhold til sosiale kanaler. Tre innganger til et samarbeid — med idé, produksjon og etterarbeid samlet.")}</p><a className="ds-link" href="#services">{t("Explore the services", "Se tjenestene")}<SiteArrow /></a></div><FrameDiagram /></header><section id="services" className="ds-service-directory ds-section"><h2 className="ds-small-heading">{t("What do you need to make?", "Hva trenger dere å lage?")}</h2><ServiceRows /></section><section className="ds-scope ds-section"><h2>{t("Plan the whole", "Planlegg hele")}<br />{t("delivery from the start.", "leveransen fra start.")}</h2><p>{t("A main film can be accompanied by short edits. A social production can be the start of a longer collaboration. We agree on what belongs together, and what needs a separate production.", "En hovedfilm kan følges av korte klipp. En sosial produksjon kan bli starten på et lengre samarbeid. Vi avklarer hva som hører sammen, og hva som trenger en egen produksjon.")}</p><SiteLink href="/work">{t("See the work", "Se arbeidene")}</SiteLink></section></SiteFrame>;
}

export function ServicePage({ service }: { service: Service }) {
  const { locale, t } = useLanguage(); const social = service.slug === "sosialt";
  const processTitle = social ? t("From content plan to finished edits.", "Fra innholdsplan til ferdige klipp.") : service.slug === "kampanje" ? t("From brief to agreed versions.", "Fra brief til avtalte versjoner.") : t("Before, during and after the shoot.", "Før, under og etter opptak.");
  return <SiteFrame className={`ds-service-detail ds-service-${service.slug}`} type={service.type} action={service.contact[locale]}>
    <header className="ds-service-opening ds-section"><Link className="ds-back" href="/services">← {t("All services", "Alle tjenester")}</Link><h1>{serviceTitle(service, locale)}</h1><div className="ds-service-intro"><h2>{service.lead[locale]}</h2><p>{service.intro[locale]}</p></div></header>
    <section className={`ds-service-proof ds-section${social ? " ds-proof-social" : ""}`} aria-label={t("Work example", "Arbeidseksempel")}><Film id={service.examples[0]} reveal /><div className="ds-proof-caption"><span className="ds-eyebrow">{t("From the work", "Fra arbeidet")}</span><p>{service.evidence[0][locale]}</p></div>{social && <div className="ds-format-type" aria-hidden="true"><span>9:16</span><span>00:18</span></div>}</section>
    <section className="ds-service-scope ds-section"><div><h2>{service.occasion[locale]}</h2><p>{service.occasionBody[locale]}</p></div><div className="ds-deliveries"><h3>{t("A delivery can include", "En leveranse kan omfatte")}</h3><ul>{service.delivery.map(item => <li key={item.en}>{item[locale]}</li>)}</ul><p>{t("Scope and versions are agreed for each production.", "Omfang og versjoner avtales for hver produksjon.")}</p></div></section>
    <section className="ds-service-process ds-section"><div className="ds-process-heading"><h2>{processTitle}</h2></div><ol>{service.process.map((step, index) => <li key={step.en}><span>0{index + 1}</span><p>{step[locale]}</p></li>)}</ol></section>
    <section className="ds-second-proof ds-section"><div><h2>{originalFilm(service.examples[1]).title}</h2><p>{service.evidence[1][locale]}</p><SiteLink href={`/work/${service.examples[1]}`}>{t("About the film", "Om filmen")}</SiteLink></div><Film id={service.examples[1]} reveal /></section>
    <aside className="ds-related-services ds-section"><h2>{t("Other production needs?", "Andre produksjonsbehov?")}</h2>{services.filter(item => item.slug !== service.slug).map(item => <SiteLink key={item.slug} href={`/services/${item.slug}`}>{serviceTitle(item, locale)}</SiteLink>)}</aside>
  </SiteFrame>;
}

export function StudioContent() {
  const { t } = useLanguage();
  return <SiteFrame className="ds-studio"><header className="ds-page-opening ds-section"><h1>{t("Idea meets", "Idé møter")}<br /><span>{t("production.", "produksjon.")}</span></h1><div className="ds-opening-bottom"><p>{t("We make films and visual content for brands, agencies and artists. Creative development, shooting and post-production belong in the same conversation.", "Vi lager film og visuelt innhold for merkevarer, byråer og artister. Idéutvikling, opptak og etterarbeid hører hjemme i samme samtale.")}</p></div><FrameDiagram /></header><section className="ds-studio-position ds-section"><h2>{t("With you.", "Sammen med dere.")}<br />{t("Or your agency.", "Eller byrået deres.")}</h2><div><p>{t("Some projects start with a finished concept. Others start with a product, a track or a need for new content. We join where the project is, and work out what it takes to make it.", "Noen prosjekter starter med et ferdig konsept. Andre med et produkt, en låt eller et behov for nytt innhold. Vi kommer inn der prosjektet er, og finner ut hva som skal til for å lage det.")}</p><p>{t("Our role can cover the whole production or the parts you need. We agree on responsibilities, scope and deliverables before the work starts.", "Vi kan ta ansvar for hele produksjonen eller delene dere trenger. Vi avklarer roller, omfang og leveranser før arbeidet starter.")}</p></div></section><section className="ds-studio-process ds-section"><h2>{t("The work, step by step.", "Arbeidet, steg for steg.")}</h2>{[
    [t("Understand the assignment", "Forstå oppdraget"), t("What are we making, who is it for and where will it be seen? We agree on the goal, timing and scope.", "Hva skal vi lage, hvem er det for, og hvor skal det vises? Vi avklarer mål, tidspunkt og omfang.")],
    [t("Develop and plan", "Utvikle og planlegge"), t("We set the creative direction and plan the shoot, people, locations and formats.", "Vi setter kreativ retning og planlegger opptak, mennesker, steder og formater.")],
    [t("Shoot and finish", "Produsere og ferdigstille"), t("We follow the expression from shooting through the edit and agreed revisions, to finished films and versions.", "Vi følger uttrykket fra opptak via klipp og avtalte tilbakemeldinger, til ferdige filmer og versjoner.")],
  ].map(([heading, body], index) => <div key={heading}><span>0{index + 1}</span><h3>{heading}</h3><p>{body}</p></div>)}</section><section className="ds-studio-end ds-section"><Mark /><div><p>{t("A Syntax production company.", "Et produksjonsselskap fra Syntax.")}</p><SiteLink href="/services">{t("Explore the services", "Se tjenestene")}</SiteLink><SiteLink href="/work">{t("See the work", "Se arbeidene")}</SiteLink></div></section></SiteFrame>;
}

export function ProjectContent({ id }: { id: string }) {
  const { locale, t } = useLanguage(); const film = originalFilm(id); const service = serviceForWork(id);
  return <SiteFrame className={`ds-project ds-project-${id}${film.ratio === "9 / 16" ? " ds-project-portrait" : ""}`} type={service.type}>
    <header className="ds-project-heading ds-section"><Link className="ds-back" href="/work">← {t("All work", "Alle arbeider")}</Link><h1>{film.title}</h1><div><span>{t(film.category, film.categoryNb)}</span><span>{film.duration}</span></div></header>
    <section className="ds-project-screen ds-section" aria-label={film.title}><Film id={id} /></section>
    <section className="ds-project-info ds-section"><p className="ds-project-description">{workNotes[id][locale]}</p><dl><div><dt>{t("Duration", "Varighet")}</dt><dd>{film.duration}</dd></div><div><dt>{t("Aspect ratio", "Bildeformat")}</dt><dd>{film.ratio.replaceAll(" / ", ":")}</dd></div><div><dt>{t("Playback", "Avspilling")}</dt><dd>{film.silent ? t("Silent film", "Uten lydspor") : t("Complete film with sound available", "Hele filmen, med mulighet for lyd")}</dd></div></dl></section>
    <section className="ds-project-service ds-section"><span className="ds-eyebrow">{t("Have a related production in mind?", "Planlegger dere noe lignende?")}</span><h2>{serviceTitle(service, locale)}</h2><p>{service.summary[locale]}</p><SiteLink href={`/services/${service.slug}`}>{t("Read about the service", "Les om tjenesten")}</SiteLink></section>
    <aside className="ds-project-related ds-section"><h2>{t("More work", "Flere arbeider")}</h2>{(film.related || []).map(related => <Link href={`/work/${related}`} key={related}><span>{originalFilm(related).title}</span><small>{t(originalFilm(related).category, originalFilm(related).categoryNb)}</small><SiteArrow /></Link>)}</aside>
  </SiteFrame>;
}
