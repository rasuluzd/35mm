"use client";

import Link from "next/link";
import { contactEmail } from "@/lib/site";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { Mark } from "./shared";
import { ServicesBoard } from "./services-board";
import "./klippet-tail.css";

export function SiteClose({ type, compact = false }: { type?: string; compact?: boolean }) {
  const { t } = useLanguage();
  const href = type ? `/contact?type=${encodeURIComponent(type)}` : "/contact";
  return <footer className={`klp-footer${compact ? " klp-footer-compact" : ""}`} id="contact">
    {!compact && <>
      <p className="klp-footer-lead">{t("An idea, a brief or footage to work with. Tell us what you want to make.", "En idé, en brief eller opptak å jobbe videre med. Fortell hva dere vil lage.")}</p>
      <h2><Link href={href}>{t("Contact", "Kontakt")}</Link></h2>
      {contactEmail && <a className="klp-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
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
    <ServicesBoard />
    <SiteClose />
  </div>;
}
