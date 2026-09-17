"use client";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame, SiteLink } from "@/components/directors-cut/site-content";
import { useLanguage } from "@/components/language-provider";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
 const { t } = useLanguage();
 return <DirectorsSurface><SiteFrame invite={false}><section className="ds-message ds-section"><h1>{t("The page could not load.", "Siden kunne ikke lastes.")}</h1><p>{t("Try again, or explore the work.", "Prøv igjen, eller gå til arbeidene.")}</p><div className="error-actions"><button onClick={reset} className="ds-link">{t("Try again", "Prøv igjen")}</button><SiteLink href="/work">{t("See the work", "Se arbeidene")}</SiteLink></div></section></SiteFrame></DirectorsSurface>;
}
