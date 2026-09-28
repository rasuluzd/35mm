"use client";

import Link from "next/link";
import { company, contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import { BookMeeting } from "../book-meeting";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { Mark } from "./shared";
import { ServicesMixer } from "./services-mixer";
import "./klippet-tail.css";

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
      <p className="klp-footer-family">{t("Film and VFX studio", "Film- og VFX-studio")}</p>
      <nav aria-label={t("Footer", "Bunnmeny")}>
        <Link href="/work">{t("Work", "Arbeid")}</Link>
        <Link href="/services">{t("Services", "Tjenester")}</Link>
        <Link href="/studio">Studio</Link>
        <Link href="/contact">{t("Contact", "Kontakt")}</Link>
      </nav>
      <LanguageSwitch />
    </div>
    <p className="klp-footer-legal"><span>{company.name}</span><span>{t("Org. no.", "Org.nr.")} {company.orgNumber}</span><span>{company.street}, {company.postal}</span><Link href="/privacy">{t("Privacy", "Personvern")}</Link></p>
  </footer>;
}

export function KlippetTail() {
  return <div className="klp-tail">
    <ServicesMixer />
    <SiteClose />
  </div>;
}
