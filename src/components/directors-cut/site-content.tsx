"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services, type Service } from "@/lib/services";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { DirectorsShell, Mark } from "./shared";
import { Film, FilmField } from "./film-field";
import { SplitNavigation } from "./navigation";
import { SiteClose } from "./klippet-tail";
import "./somesuch-inner.css";

function serviceTitle(service: Service, locale: "nb" | "en") {
 return locale === "en" ? service.title.en : service.title.nb.replace("Filmproduksjon", "Film\u00adproduksjon").replace("Kampanjeinnhold", "Kampanje\u00adinnhold");
}
export function SiteArrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }
export function SiteLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) { return <Link className={`ds-link ss-link${primary ? " ds-link-primary" : ""}`} href={href}><span>{children}</span><SiteArrow /></Link>; }

/** Retained only for the historical Dybde comparison. */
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

const subscribeToOrigin = () => () => {};
function readArchiveOrigin() {
  try {
    const origin = sessionStorage.getItem("35mm:archive-origin");
    if (origin && /^\/work(?:[?#]|$)/.test(origin)) return origin;
  } catch { /* The plain archive remains usable when browser storage is blocked. */ }
  return "/work#archive";
}
export function BackLink({ href, children, archive = false }: { href: string; children: ReactNode; archive?: boolean }) {
  const origin = useSyncExternalStore(subscribeToOrigin, readArchiveOrigin, () => "/work#archive");
  return <Link className="ss-back" href={archive ? origin : href} prefetch={false} onNavigate={() => { if (archive) { try { sessionStorage.setItem("35mm:archive-restore", origin); } catch { /* Navigation still works without storage. */ } } }}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" stroke="currentColor" strokeWidth="1.6" /></svg>{children}</Link>;
}



function LegacySiteFooter({ invite = true, type, action, legacy = false }: { invite?: boolean; type?: string; action?: string; legacy?: boolean }) {
  const { t } = useLanguage();
  return <footer className={`ds-footer${legacy ? "" : " bf-footer"}`} id="contact">
    {invite && <div className="ds-invitation"><p>{t("Have a production in mind?", "Har dere en produksjon på gang?")}</p><Link className="ds-contact-title" href={type ? `/contact?type=${encodeURIComponent(type)}` : "/contact"}><span>{t("Let’s talk.", "La oss snakke.")}</span><SiteArrow /></Link><div className="ds-invitation-bottom"><p>{t("Tell us what you want to make, where it will appear and when you need it.", "Fortell oss hva dere vil lage, hvor det skal brukes og når dere trenger det.")}</p><SiteLink href={type ? `/contact?type=${encodeURIComponent(type)}` : "/contact"}>{action || t("Tell us about the project", "Fortell om prosjektet")}</SiteLink></div></div>}
    <div className="ds-footer-base"><Link href="/" aria-label={t("35MM home", "35MM forside")}><Mark /></Link><p>{t("Creative production", "Kreativ produksjon")}<span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span></p><nav aria-label={t("Footer navigation", "Bunnmeny")}><Link href="/work">{t("Work", "Arbeid")}</Link><Link href="/services">{t("Services", "Tjenester")}</Link><Link href="/studio">Studio</Link><Link href="/contact">{t("Contact", "Kontakt")}</Link></nav><div>{contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}<LanguageSwitch /></div></div>
  </footer>;
}

export function SiteFooter({ invite = true, type, action, legacy = false }: { invite?: boolean; type?: string; action?: string; legacy?: boolean }) {
  const { t } = useLanguage();
  if (legacy) return <LegacySiteFooter invite={invite} type={type} action={action} legacy />;
  const contactHref = type ? `/contact?type=${encodeURIComponent(type)}` : "/contact";
  return <footer className="ss-footer" id="contact">
    {invite && <div className="ss-footer-invitation"><h2>{t("What are we making?", "Hva skal vi lage?")}</h2>{contactEmail ? <a className="ss-footer-email" href={`mailto:${contactEmail}`}>{contactEmail}</a> : <Link className="ss-footer-email" href={contactHref}>{t("Contact us", "Kontakt oss")}</Link>}<Link className="ss-footer-project" href={contactHref}>{action || t("Tell us about the project", "Fortell om prosjektet")}</Link></div>}
    <div className="ss-footer-base"><Link className="ss-footer-brand" href="/" aria-label={t("35mm home", "35mm forside")}><Mark /></Link><p>{t("Film & VFX", "Film og VFX")}<span>{t("Part of the Syntax family", "En del av Syntax-familien")}</span></p><nav aria-label={t("Footer navigation", "Bunnmeny")}><Link href="/work">{t("Work", "Arbeid")}</Link><Link href="/services">{t("Services", "Tjenester")}</Link><Link href="/studio">Studio</Link><Link href="/contact">{t("Contact", "Kontakt")}</Link></nav><LanguageSwitch /></div>
  </footer>;
}

/** Every public inner page shares the homepage header and close. Legacy pages keep their original content container. */
export function SiteFrame({ children, className = "", invite = true, type, legacy = false }: { children: ReactNode; className?: string; invite?: boolean; type?: string; action?: string; legacy?: boolean }) {
  const pathname = usePathname();
  return <DirectorsShell key={pathname} concept="second fc-cut fc-dybde ds-inner bf-site ss-system dy-system kf-site kf-inner" baseHref="/" navigation={<SplitNavigation concise />}><FilmField className={`${legacy ? "ss-content ds-site bf-site " : ""}kf-page ${className}`}>{children}</FilmField><SiteClose type={type} compact={!invite} /></DirectorsShell>;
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
    <SiteFooter legacy />
  </div>;
}

export function StudioContent() {
  const { t } = useLanguage();
  return <SiteFrame className="ss-studio-page" legacy>
    <header className="ss-page-heading ss-studio-heading"><h1>Studio</h1><nav className="ss-slash-nav" aria-label={t("About the studio", "Om studioet")}><a href="#35mm">35mm</a><a href="#samarbeid">{t("Working together", "Samarbeid")}</a><Link href="/contact">{t("Contact", "Kontakt")}</Link></nav><p className="ss-studio-statement" id="35mm">{t("35mm is a film and VFX studio. We develop ideas, make films and shape images for brands, agencies and artists. From the first conversation through shooting, editing and finishing.", "35mm er et film- og VFX-studio. Vi utvikler ideer, lager film og former bilder for merkevarer, byråer og artister. Fra den første samtalen, gjennom opptak, klipp og ferdigstilling.")}</p><p className="ss-studio-family">{t("An independent studio identity. Part of the Syntax family.", "Et eget studio. En del av Syntax-familien.")}</p></header>
    <figure className="ss-studio-picture" data-film-id="hoang"><Link href="/work/hoang" prefetch={false} aria-label={t("Explore Operation Deichman", "Se prosjektet Operation Deichman")}><Image src="/media/bildefelt/new-cut/hoang-escalator.webp" alt={t("A frame from Operation Deichman: the subject between diagonal escalators.", "Et filmbilde fra Operation Deichman: hovedpersonen mellom diagonale rulletrapper.")} width={1400} height={967} sizes="(max-width: 700px) 92vw, 72vw" /></Link><figcaption>{t("A frame from", "Filmbilde fra")} <Link href="/work/hoang">Operation Deichman</Link></figcaption></figure>
    <section className="ss-collaboration" id="samarbeid"><h2>{t("Start where you are.", "Vi starter der dere er.")}</h2><p className="ss-collaboration-intro">{t("A finished brief, a first idea or footage to work with. We join where the project is, directly with you or alongside your agency.", "En ferdig brief, en første idé eller opptak å jobbe videre med. Vi kommer inn der prosjektet er, direkte med dere eller sammen med byrået deres.")}</p><div className="ss-starting-points">{[
      { title: t("An idea", "En idé"), body: t("You know what you want to communicate. We develop the concept and visual direction together, then agree on what to produce.", "Dere vet hva dere vil formidle. Vi utvikler konsept og visuell retning sammen, og avklarer hva som skal produseres."), link: "idea", action: t("Discuss the idea", "Snakk om ideen") },
      { title: t("A brief", "En brief"), body: t("You or your agency have a concept. We make the production plan and bring direction, shooting and post-production together.", "Dere eller byrået har et konsept. Vi lager produksjonsplanen og samler regi, opptak og etterarbeid."), link: "brief", action: t("Bring the brief", "Ta med briefen") },
      { title: t("Footage", "Opptak"), body: t("You have material that needs an edit or new versions. We assess the footage and agree on the next delivery.", "Dere har materiale som trenger en klipp eller nye versjoner. Vi vurderer opptakene og avklarer neste leveranse."), link: "footage", action: t("Tell us about the footage", "Fortell om opptakene") },
    ].map(point => <article key={point.link}><h3>{point.title}</h3><div><p>{point.body}</p><Link className="ss-text-link" href={`/contact?start=${point.link}`}>{point.action}</Link></div></article>)}</div></section>
    <section className="ss-studio-agreement"><h2>{t("From brief to film.", "Fra brief til film.")}</h2><div><p>{t("We agree on the idea, audience, scope and timing before shooting. You know what we are making together and when your input is needed. A whole production, or the parts you need.", "Vi avklarer idé, publikum, omfang og tidspunkt før opptak. Dere vet hva vi skal lage sammen og når vi trenger tilbakemeldinger. En hel produksjon, eller delene dere trenger.")}</p><nav className="ss-slash-nav" aria-label={t("Explore 35mm", "Utforsk 35mm")}><Link href="/work">{t("See the work", "Se arbeidene")}</Link><Link href="/services">{t("Our services", "Tjenestene våre")}</Link></nav></div></section>
  </SiteFrame>;
}
