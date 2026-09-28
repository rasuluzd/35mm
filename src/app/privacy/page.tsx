import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { booking, company, contactEmail, contactPhone, contactPhoneHref, formEndpoint, pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import "@/components/directors-cut/legal-page.css";

// Change this date whenever the processing described below changes.
const updated = { nb: "26. september 2026", en: "26 September 2026" };

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata(locale === "nb" ? "Personvern" : "Privacy", "/privacy", locale === "nb" ? `Slik behandler ${company.name} (35MM) personopplysninger.` : `How ${company.name} (35MM) handles personal data.`, undefined, locale);
}

/**
 * The privacy notice (GDPR art. 13 and 14), kept as short as the law allows. It names only the services that are
 * switched on: the form sentence follows NEXT_PUBLIC_FORMSPREE_FORM and the booking one NEXT_PUBLIC_CAL_URL.
 */
export default async function Privacy() {
  const locale = await getLanguage(); const nb = locale === "nb";
  const mail = <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;
  const phone = <a href={contactPhoneHref}>{contactPhone}</a>;
  const orgNumber = company.orgNumber.replace(/ MVA$/, "");
  const suppliers = nb
    ? ["nettsiden driftes av Vercel", ...(formEndpoint ? ["skjemaet går via Formspree"] : []), ...(booking ? ["møtebooking via Cal.com"] : [])]
    : ["the website is hosted by Vercel", ...(formEndpoint ? ["the form goes through Formspree"] : []), ...(booking ? ["bookings through Cal.com"] : [])];
  const list = (items: string[], and: string) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;

  const sections = nb ? [
    ["Hvem vi er", <>{company.name} (35MM), org.nr. {orgNumber}, {company.street}, {company.postal}, er ansvarlig for personopplysningene vi behandler. Spørsmål sender du til {mail} eller ringer {phone}.</>],
    ["Hva vi samler inn", <>Når du sender skjemaet, skriver, ringer eller booker et møte, får vi navn, kontaktinfo og det du forteller oss. Vi bruker det bare til å svare deg, gi tilbud og gjennomføre oppdrag. Vi tar også selv kontakt med bedrifter, med jobbkontaktinfo fra bedriftens nettside eller offentlige registre. Vil du ikke høre fra oss, sier du fra, så stopper vi. Grunnlaget er at du har tatt kontakt, avtalen vår eller vår berettigede interesse i å drive og markedsføre virksomheten.</>],
    ["Hvor lenge", <>Henvendelser som ikke blir til oppdrag, sletter vi innen 12 måneder. Opplysninger om kunder og regnskap tar vi vare på så lenge avtalen og bokføringsloven krever.</>],
    ["Hvem som hjelper oss", <>Vi selger aldri personopplysninger. Vi bruker noen få leverandører: {list(suppliers, "og")}. Noen av dem lagrer data i USA, med EUs standardkontrakter eller EU–US Data Privacy Framework som grunnlag.</>],
    ["Informasjonskapsler", <>Vi bruker ingen sporing, analyse eller annonsekapsler. Siden husker bare språket du velger og lydnivået i filmspilleren.{booking && " Bookingkalenderen fra Cal.com lastes først når du trykker «Book et møte»."}</>],
    ["Dine rettigheter", <>Du kan når som helst be om innsyn i, retting av eller sletting av opplysningene dine. Skriv til {mail}. Mener du at vi behandler opplysningene feil, kan du klage til <a href="https://www.datatilsynet.no/" rel="noopener">Datatilsynet</a>.</>],
  ] as const : [
    ["Who we are", <>{company.name} (35MM), org. no. {orgNumber}, {company.street}, {company.postal}, Norway, is responsible for the personal data we handle. Send questions to {mail} or call {phone}.</>],
    ["What we collect", <>When you send the form, write, call or book a meeting, we get your name, contact details and what you tell us. We use it only to reply, to quote and to deliver the work. We also contact businesses ourselves, using work contact details from their website or public registers. If you don’t want to hear from us, say so and we stop. The basis is that you contacted us, our contract, or our legitimate interest in running and marketing the business.</>],
    ["How long", <>Enquiries that don’t become projects are deleted within 12 months. Client and accounting records are kept as long as the contract and Norwegian bookkeeping law require.</>],
    ["Who helps us", <>We never sell personal data. We use a few suppliers: {list(suppliers, "and")}. Some of them store data in the US, under the EU standard contractual clauses or the EU–US Data Privacy Framework.</>],
    ["Cookies", <>We use no tracking, analytics or advertising cookies. The site only remembers the language you choose and the film player’s volume.{booking && " The Cal.com booking calendar loads only when you press “Book a meeting”."}</>],
    ["Your rights", <>You can ask to see, correct or delete your data at any time. Write to {mail}. If you think we handle your data wrongly, you can complain to the Norwegian Data Protection Authority, <a href="https://www.datatilsynet.no/en/" rel="noopener">Datatilsynet</a>.</>],
  ] as const;

  return <DirectorsSurface><SiteFrame className="lg-page" invite={false}>
    <header className="lg-head">
      <h1>{nb ? "Personvern" : "Privacy"}</h1>
      <p className="lg-updated">{nb ? "Sist oppdatert" : "Last updated"} {updated[locale]}</p>
    </header>
    {sections.map(([title, body], index) => <section className="lg-section" key={title} aria-labelledby={`lg-${index}`}>
      <h2 id={`lg-${index}`}>{title}</h2>
      <p className="lg-body">{body}</p>
    </section>)}
  </SiteFrame></DirectorsSurface>;
}
