import { BookMeeting } from "@/components/book-meeting";
import { BriefForm } from "@/components/brief-form";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { contactEmail, contactPhone, contactPhoneHref, formEndpoint, pageMetadata } from "@/lib/site";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilms } from "@/lib/original-films";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata(locale === "nb" ? "Kontakt" : "Contact", "/contact", locale === "nb" ? `Ring ${contactPhone} eller skriv til ${contactEmail}.` : `Call ${contactPhone} or write to ${contactEmail}.`, undefined, locale);
}
export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string; ref?: string }> }) {
 const locale = await getLanguage(); const { type, ref } = await searchParams;
 const reference = ref && originalFilms.some(film => film.id === ref) ? displayFilmTitle(ref) : undefined;
 const t = (en: string, nb: string) => locale === "en" ? en : nb;
 return <DirectorsSurface><SiteFrame className="ds-contact" invite={false} legacy>
 <div className="ss-contact-page"><header className="ss-contact-opening"><h1>{t("Get a quote.", "Få et tilbud.")}</h1><div className="ss-contact-lines"><a className="ss-contact-email ss-contact-phone" href={contactPhoneHref}>{contactPhone}</a><a className="ss-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}</a><BookMeeting className="ss-contact-book">{t("Book a meeting", "Book et møte")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.5" /></svg></BookMeeting></div></header>
 <section className="ss-contact-form"><div className="ss-contact-aside"><h2>{t("Send an enquiry", "Send en forespørsel")}</h2></div><BriefForm email={contactEmail} phone={contactPhone} endpoint={formEndpoint} initialType={type} initialReference={reference} /></section></div>
 </SiteFrame></DirectorsSurface>;
}
