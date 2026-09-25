"use client";

import Link from "next/link";
import { contactEmail, contactPhone } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { Mark } from "./shared";
import { ServicesMixer } from "./services-mixer";
import "./klippet-tail.css";

export function SiteClose({ type, compact = false }: { type?: string; compact?: boolean }) {
  const { t } = useLanguage();
  const href = type ? `/contact?type=${encodeURIComponent(type)}` : "/contact";
  return <footer className={`klp-footer${compact ? " klp-footer-compact" : ""}`} id="contact">
    {!compact && <>
      <p className="klp-footer-lead">{t("A launch, a campaign or content on the way? Tell us briefly what you want to make, and we'll take it from there in a conversation with no obligation.", "En lansering, en kampanje eller innhold på gang? Fortell kort hva dere vil lage, så tar vi en uforpliktende prat.")}</p>
      <h2><Link href={href}>{t("Contact", "Kontakt")}</Link></h2>
      <div className="klp-actions">
        <Link className="klp-cta" href={href}>{t("Start a project", "Start et prosjekt")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg></Link>
        {contactEmail && <a className="klp-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
        {contactPhone && <a className="klp-email" href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a>}
      </div>
    </>}
    <div className="klp-footer-base">
      <Link href="/" className="klp-footer-mark" aria-label={t("35mm home", "35mm forside")}><Mark /></Link>
      <p className="klp-footer-family">{t("Film and VFX studio. Part of the Syntax family.", "Film- og VFX-studio. En del av Syntax-familien.")}</p>
      <nav aria-label={t("Footer", "Bunnmeny")}>
        <Link href="/work">{t("Work", "Arbeid")}</Link>
        <Link href="/services">{t("Services", "Tjenester")}</Link>
        <Link href="/studio">Studio</Link>
        <Link href="/contact">{t("Contact", "Kontakt")}</Link>
      </nav>
      <LanguageSwitch />
    </div>
  </footer>;
}

export function KlippetTail() {
  return <div className="klp-tail">
    <ServicesMixer />
    <SiteClose />
  </div>;
}
