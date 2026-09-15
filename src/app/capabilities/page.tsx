import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { CapabilityStage } from "@/components/capability-stage";
import { originalFilms } from "@/lib/original-films";
import { Arrow } from "@/components/icons";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
import "@/app/commercial.css";

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata(locale === "nb" ? "Kreativ produksjon" : "Creative production", "/capabilities", locale === "nb" ? "Fra idé og produksjon til ferdig kampanje og løpende innhold. Kreativ produksjon fra 35MM." : "From ideas and production to campaigns and ongoing content. Creative production by 35MM.", undefined, locale);
}

export default async function Capabilities({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const initialService = new Map([["creative", 0], ["film", 1], ["vfx", 2], ["campaign", 3]]).get(service || "") ?? 0;
  const locale = await getLanguage();
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const opening = originalFilms.find(project => project.id === "ilden") || originalFilms[0];
  return <><main id="main" className="commercial-capabilities">
    <section className="commercial-capabilities-opening">
      <Image className="commercial-capabilities-poster" src={opening.media.poster} alt="" fill priority sizes="100vw" />
      <h1>{t("Creative", "Kreativ")}<span>{t("production.", "produksjon.")}</span></h1>
      <div className="commercial-capabilities-intro"><p>{t("From a single release to an ongoing collaboration.", "Fra én lansering til et langsiktig samarbeid.")}</p><Link href="/contact?type=Full%20production" className="commercial-link">{t("Tell us what you have in mind", "Fortell oss hva du tenker")}<Arrow diagonal /></Link></div>
    </section>
    <CapabilityStage key={initialService} initialService={initialService} />
  </main><Footer /></>;
}

