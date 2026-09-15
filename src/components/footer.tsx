"use client";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "./icons";
import { useLanguage } from "./language-provider";
import { originalFilms } from "@/lib/original-films";
import { contactEmail } from "@/lib/site";
export function Footer({ invite = true }: { invite?: boolean }) {
  const { t } = useLanguage();
  return <footer className="site-footer">{invite && <div className="footer-invite"><div className="footer-invite-image"><Image src={originalFilms[0].detail} alt="" fill sizes="(max-width:700px) 100vw, 45vw" /></div><div className="footer-invite-copy"><Link href="/contact" className="footer-action"><span>{t("Let’s", "La oss")}<br />{t("make it.", "lage det.")}</span><Arrow diagonal /></Link><span>{t("Creative production", "Kreativ produksjon")} / 35MM</span></div></div>}
    <div className="footer-base"><div className="footer-info"><p>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}{contactEmail && <><br /><a href={`mailto:${contactEmail}`}>{contactEmail}</a></>}</p><nav aria-label={t("Footer navigation", "Bunnmeny")}><Link href="/work">{t("Work", "Prosjekter")}</Link><Link href="/capabilities">{t("What we do", "Hva vi gjør")}</Link><Link href="/studio">Studio</Link><Link href="/contact">{t("Start a project", "Start et prosjekt")}</Link></nav></div><Link href="/" className="footer-mark" aria-label={t("35MM home", "35MM forside")}><Image src="/brand/35mm.svg" alt="35MM" width={1200} height={390} /></Link><div className="footer-legal"><span>© {new Date().getFullYear()} 35MM</span><a href="#main">{t("Back to top", "Til toppen")}<Arrow /></a></div></div>
  </footer>;
}
