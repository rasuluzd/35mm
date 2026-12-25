"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { company, contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import { BookMeeting } from "../book-meeting";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { Mark } from "./shared";
import "./klippet-tail.css";

const YEAR = new Date().getFullYear();

/** The page's last lines, the same as on syntaxstudio.no: who made the site, the company the law asks for, the privacy notice. */
function Credits() {
  const { t } = useLanguage(); const root = useRef<HTMLDivElement>(null);
  // Past the page's end Safari shows the body's own ground behind its floating bar. It is black as long as these lines are in view.
  useEffect(() => {
    const body = document.body; const observer = new IntersectionObserver(([entry]) => { body.toggleAttribute("data-page-end", entry.isIntersecting); });
    observer.observe(root.current!);
    return () => { observer.disconnect(); body.removeAttribute("data-page-end"); };
  }, []);
  // The mark comes with the page, last in line, so it is there however fast someone gets to the end.
  return <div ref={root} className="klp-credits">
    <a href="https://nyfane.no" target="_blank" rel="noreferrer"><span>{t("Designed and developed by", "Designet og utviklet av")}</span><Image src="/brand/nyfane.svg" alt="Nyfane" width={1000} height={334} unoptimized loading="eager" fetchPriority="low" /></a>
    <p><span>© <span suppressHydrationWarning>{YEAR}</span> {company.name} ·</span> <span>{t("Org. no.", "Org.nr.")} {company.orgNumber.replace(/ MVA$/, "")}</span><i> · </i><Link href="/privacy">{t("Privacy", "Personvern")}</Link></p>
  </div>;
}

export function SiteClose({ type, compact = false }: { type?: string; compact?: boolean }) {
  const { t } = useLanguage();
  const href = type ? `/contact?type=${encodeURIComponent(type)}` : "/contact";
  return <footer className={`klp-footer${compact ? " klp-footer-compact" : ""}`} id="contact">
    {!compact && <>
      <p className="klp-footer-lead">{t("We make video for businesses in every industry.", "Vi lager video for bedrifter i alle bransjer.")}</p>
      <h2><Link href={href}>{t("Contact", "Kontakt")}</Link></h2>
      <div className="klp-actions">
        <Link className="klp-cta" href={href}>{t("Get a quote", "Få et tilbud")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
        <a className="klp-email" href={contactPhoneHref}>{t("Call", "Ring")} {contactPhone}</a>
        <a className="klp-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>
        <BookMeeting className="klp-email">{t("Book a meeting", "Book et møte")}</BookMeeting>
      </div>
    </>}
    <div className="klp-footer-base">
      <Link href="/" className="klp-footer-mark" aria-label={t("35MM home", "35MM forside")}><Mark /></Link>
      <p className="klp-footer-family">{t("Film and VFX studio", "Film- og VFX-studio")} · {company.street}, {company.postal}</p>
      <nav aria-label={t("Footer", "Bunnmeny")}>
        <Link href="/work">{t("Work", "Arbeid")}</Link>
        <Link href="/services">{t("Services", "Tjenester")}</Link>
        <Link href="/contact">{t("Contact", "Kontakt")}</Link>
      </nav>
      <LanguageSwitch />
    </div>
    <Credits />
  </footer>;
}
