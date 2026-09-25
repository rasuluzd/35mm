"use client";

import Link from "next/link";
import { originalFilm } from "@/lib/original-films";
import { MotionMedia } from "../motion-media";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { useLanguage } from "../language-provider";
import { DirectorsShell } from "./shared";
import { FilmField } from "./film-field";
import { SplitNavigation } from "./navigation";
import { SiteClose } from "./klippet-tail";
import "./somesuch-inner.css";

export function SiteArrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }
export function SiteLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) { return <Link className={`ds-link ss-link${primary ? " ds-link-primary" : ""}`} href={href}><span>{children}</span><SiteArrow /></Link>; }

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



/** Every public inner page shares the homepage header and close. Legacy pages keep their original content container. */
export function SiteFrame({ children, className = "", invite = true, type, legacy = false }: { children: ReactNode; className?: string; invite?: boolean; type?: string; action?: string; legacy?: boolean }) {
  const pathname = usePathname();
  return <DirectorsShell key={pathname} concept="second fc-cut fc-dybde ds-inner bf-site ss-system dy-system kf-site kf-inner" baseHref="/" navigation={<SplitNavigation concise />}><FilmField className={`${legacy ? "ss-content ds-site bf-site " : ""}kf-page ${className}`}>{children}</FilmField><SiteClose type={type} compact={!invite} /></DirectorsShell>;
}

const studioFilm = originalFilm("hoang").media;

export function StudioContent() {
  const { t } = useLanguage();
  return <SiteFrame className="ss-studio-page" legacy>
    <header className="ss-page-heading ss-studio-heading"><h1>Studio</h1><nav className="ss-slash-nav" aria-label={t("About the studio", "Om studioet")}><a href="#35mm">35mm</a><a href="#samarbeid">{t("Working together", "Samarbeid")}</a><Link href="/contact">{t("Contact", "Kontakt")}</Link></nav><p className="ss-studio-statement" id="35mm">{t("35mm is a film and VFX studio. We develop ideas, make films and shape images for brands, agencies and artists. From the first conversation through shooting, editing and finishing.", "35mm er et film- og VFX-studio. Vi utvikler ideer, lager film og former bilder for merkevarer, byråer og artister. Fra den første samtalen, gjennom opptak, klipp og ferdigstilling.")}</p><p className="ss-studio-family">{t("An independent studio identity. Part of the Syntax family.", "Et eget studio. En del av Syntax-familien.")}</p></header>
    <figure className="ss-studio-picture" data-film-id="hoang"><Link href="/work/hoang" prefetch={false} aria-label={t("Explore Operation Deichman", "Se prosjektet Operation Deichman")}><MotionMedia media={studioFilm} className="ss-studio-media" sizes="(max-width: 700px) 92vw, 72vw" /></Link><figcaption>{t("From", "Fra")} <Link href="/work/hoang">Operation Deichman</Link></figcaption></figure>
    <section className="ss-collaboration" id="samarbeid"><h2>{t("Start where you are.", "Vi starter der dere er.")}</h2><p className="ss-collaboration-intro">{t("A finished brief, a first idea or footage to work with. We join where the project is, directly with you or alongside your agency.", "En ferdig brief, en første idé eller opptak å jobbe videre med. Vi kommer inn der prosjektet er, direkte med dere eller sammen med byrået deres.")}</p><div className="ss-starting-points">{[
      { title: t("An idea", "En idé"), body: t("You know what you want to communicate. We develop the concept and visual direction together, then agree on what to produce.", "Dere vet hva dere vil formidle. Vi utvikler konsept og visuell retning sammen, og avklarer hva som skal produseres."), link: "idea", action: t("Discuss the idea", "Snakk om ideen") },
      { title: t("A brief", "En brief"), body: t("You or your agency have a concept. We make the production plan and bring direction, shooting and post-production together.", "Dere eller byrået har et konsept. Vi lager produksjonsplanen og samler regi, opptak og etterarbeid."), link: "brief", action: t("Bring the brief", "Ta med briefen") },
      { title: t("Footage", "Opptak"), body: t("You have material that needs an edit or new versions. We assess the footage and agree on the next delivery.", "Dere har materiale som trenger en klipp eller nye versjoner. Vi vurderer opptakene og avklarer neste leveranse."), link: "footage", action: t("Tell us about the footage", "Fortell om opptakene") },
    ].map(point => <article key={point.link}><h3>{point.title}</h3><div><p>{point.body}</p><Link className="ss-text-link" href={`/contact?start=${point.link}`}>{point.action}</Link></div></article>)}</div></section>
    <section className="ss-studio-agreement"><h2>{t("From brief to film.", "Fra brief til film.")}</h2><div><p>{t("We agree on the idea, audience, scope and timing before shooting. You know what we are making together and when your input is needed. A whole production, or the parts you need.", "Vi avklarer idé, publikum, omfang og tidspunkt før opptak. Dere vet hva vi skal lage sammen og når vi trenger tilbakemeldinger. En hel produksjon, eller delene dere trenger.")}</p><nav className="ss-slash-nav" aria-label={t("Explore 35mm", "Utforsk 35mm")}><Link href="/work">{t("See the work", "Se arbeidene")}</Link><Link href="/services">{t("Our services", "Tjenestene våre")}</Link></nav></div></section>
  </SiteFrame>;
}
