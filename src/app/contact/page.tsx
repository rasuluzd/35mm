import { Footer } from "@/components/footer";
import { BriefForm } from "@/components/brief-form";
import { contactEmail, pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import "@/app/commercial.css";

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata(locale === "nb" ? "Start et prosjekt" : "Start a project", "/contact", locale === "nb" ? "En lansering, en kampanje eller et langsiktig samarbeid. Start med ideen din og lag en prosjektbrief med 35MM." : "A launch, a campaign, or an ongoing collaboration. Start with your idea and prepare a project brief with 35MM.", undefined, locale);
}

export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const locale = await getLanguage();
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const type = (await searchParams).type;
  return <><main id="main" className="commercial-contact">
    <div className="commercial-contact-heading"><h1>{t("What have you", "Hva har dere")}<br />{t("got in mind?", "på gang?")}</h1><p className="commercial-contact-lead">{t("Tell us what you want to put out into the world. A first thought is enough to start.", "Fortell oss hva dere vil ut i verden med. En første tanke er nok til å begynne.")}</p>{contactEmail ? <a className="commercial-link commercial-email" href={`mailto:${contactEmail}`}>{contactEmail}</a> : <p className="commercial-contact-note">{t("Prepare a brief to download and share with your 35MM contact.", "Lag en brief du kan laste ned og dele med kontakten din i 35MM.")}</p>}</div>
    <BriefForm email={contactEmail} initialType={type} />
  </main><Footer invite={false} /></>;
}
