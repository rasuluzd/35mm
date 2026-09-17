import { BriefForm } from "@/components/brief-form";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame, SiteArrow } from "@/components/directors-cut/site-content";
import { contactEmail, pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata(locale === "nb" ? "Kontakt" : "Contact", "/contact", locale === "nb" ? "Snakk med 35MM om filmproduksjon, kampanjeinnhold eller innhold til sosiale kanaler." : "Talk to 35MM about film production, campaign content or content for social channels.", undefined, locale);
}
export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
 const locale = await getLanguage(); const type = (await searchParams).type;
 const t = (en: string, nb: string) => locale === "en" ? en : nb;
 return <DirectorsSurface><SiteFrame className="ds-contact" invite={false}>
 <header className="ds-contact-opening ds-section"><h1>{t("Let’s talk", "La oss snakke")}<br />{t("about the project.", "om prosjektet.")}</h1><div><p>{t("Tell us what you want to make, where it will be used and when you need it. We will work out the production together.", "Fortell hva dere vil lage, hvor det skal brukes og når dere trenger det. Så finner vi ut av produksjonen sammen.")}</p>{contactEmail && <a className="ds-link" href={`mailto:${contactEmail}`}>{contactEmail}<SiteArrow /></a>}</div></header>
 <section className="ds-contact-form ds-section"><div className="ds-contact-aside"><h2>{t("Email us directly.", "Send oss en e-post.")}<br />{t("Or start here.", "Eller start her.")}</h2><p>{t("The form helps you collect the essentials in an email draft. You review it and send it from your own email app.", "Skjemaet hjelper dere å samle det viktigste i et e-postutkast. Dere ser gjennom og sender fra eget e-postprogram.")}</p></div><BriefForm email={contactEmail} initialType={type} /></section>
 </SiteFrame></DirectorsSurface>;
}
