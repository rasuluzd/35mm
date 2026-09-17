import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame, SiteLink } from "@/components/directors-cut/site-content";
import { getLanguage } from "@/lib/server-language";
export default async function NotFound() {
 const locale = await getLanguage(); const t = (en: string, nb: string) => locale === "en" ? en : nb;
 return <DirectorsSurface><SiteFrame invite={false}><section className="ds-message ds-section"><span className="ds-eyebrow">404</span><h1>{t("Page not found.", "Fant ikke siden.")}</h1><p>{t("The address may be incorrect, or the page may have moved.", "Adressen kan være feil, eller siden kan ha flyttet.")}</p><SiteLink href="/work">{t("See the work", "Se arbeidene")}</SiteLink></section></SiteFrame></DirectorsSurface>;
}
