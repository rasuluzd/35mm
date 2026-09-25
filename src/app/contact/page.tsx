import { BriefForm } from "@/components/brief-form";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { contactEmail, contactPhone, pageMetadata } from "@/lib/site";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilms } from "@/lib/original-films";
import { getLanguage } from "@/lib/server-language";
import { isStartingPoint } from "@/lib/starting-points";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata(locale === "nb" ? "Kontakt" : "Contact", "/contact", locale === "nb" ? "Snakk med 35MM om filmproduksjon, kampanjeinnhold eller innhold til sosiale kanaler." : "Talk to 35MM about film production, campaign content or content for social channels.", undefined, locale);
}
export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string; start?: string; ref?: string }> }) {
 const locale = await getLanguage(); const { type, start, ref } = await searchParams;
 const reference = ref && originalFilms.some(film => film.id === ref) ? displayFilmTitle(ref) : undefined;
 const t = (en: string, nb: string) => locale === "en" ? en : nb;
 return <DirectorsSurface><SiteFrame className="ds-contact" invite={false} legacy>
 <div className="ss-contact-page"><header className="ss-contact-opening"><h1>{t("Let’s talk.", "La oss snakke.")}</h1><div><p>{t("A film, a campaign or something still taking shape. Tell us what you want to make and when you need it.", "En film, en kampanje eller noe som fortsatt tar form. Fortell hva dere vil lage og når dere trenger det.")}</p>{contactEmail && <a className="ss-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}{contactPhone && <a className="ss-contact-email ss-contact-phone" href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a>}</div></header>
 <section className="ss-contact-form"><div className="ss-contact-aside"><h2>{t("Start with a few words.", "Begynn med noen ord.")}</h2><p>{t("Name, email and a couple of sentences is enough. We take the rest in a conversation, with no obligation.", "Navn, e-post og et par setninger er nok. Resten tar vi i en uforpliktende prat.")}</p></div><BriefForm email={contactEmail} initialType={type} initialStartingPoint={isStartingPoint(start) ? start : undefined} initialReference={reference} /></section></div>
 </SiteFrame></DirectorsSurface>;
}
