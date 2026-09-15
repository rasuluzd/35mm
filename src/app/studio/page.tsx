import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/footer";
import { ProductionSequence } from "@/components/production-sequence";
import { MotionMedia } from "@/components/motion-media";
import { MotionToggle } from "@/components/motion-provider";
import { Arrow } from "@/components/icons";
import { originalFilms } from "@/lib/original-films";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import "@/app/commercial.css";

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata("Studio", "/studio", locale === "nb" ? "Kreativ produksjon for merkevarer, byråer og artister. Fra én lansering til et langsiktig samarbeid. 35MM, et produksjonsselskap fra Syntax." : "Creative production for brands, agencies and artists. From a single release to an ongoing collaboration. 35MM, a Syntax production company.", undefined, locale);
}

export default async function Studio() {
  const locale = await getLanguage();
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const studioProject = originalFilms.find(project => project.id === "megamo") || originalFilms[0];
  return <><main id="main" className="commercial-studio">
    <section className="commercial-studio-opening">
      <div className="commercial-studio-image" style={{ aspectRatio: studioProject.media.aspectRatio }}><MotionMedia media={studioProject.media} priority /></div>
      <Image className="commercial-studio-logo" src="/brand/35mm.svg" alt="35MM" width={240} height={78} />
      <h1>{t("A point", "Et eget")}<br />{t("of view.", "blikk.")}</h1>
      <div className="commercial-studio-image-caption"><MotionToggle /><Link href={`/work/${studioProject.id}`}>{studioProject.title}<Arrow diagonal /></Link></div>
    </section>
    <section className="commercial-studio-position"><h2>{t("Creative", "Kreativ")}<br />{t("production.", "produksjon.")}</h2><div><p className="commercial-studio-lead">{t("We work with the people behind the brand. To find its expression, and make the work that carries it forward.", "Vi jobber med menneskene bak merkevaren. For å finne uttrykket, og lage arbeidet som tar det videre.")}</p><p>{t("Campaigns, films, photography and ongoing content. We bring the idea and the production together, working directly with brands and artists or alongside their agency.", "Kampanjer, filmer, foto og løpende innhold. Vi samler idé og produksjon, direkte med merkevarer og artister eller sammen med byrået deres.")}</p><Link href="/capabilities" className="commercial-link">{t("How we work", "Slik jobber vi")}<Arrow diagonal /></Link></div></section>
    <ProductionSequence locale={locale} />
    <section className="commercial-syntax"><Image src="/brand/35mm.svg" alt="35MM" width={600} height={194} /><div><p>{t("A Syntax production company.", "Et produksjonsselskap fra Syntax.")}</p><Link href="/work" className="commercial-link">{t("Explore the work", "Se prosjektene")}<Arrow diagonal /></Link></div></section>
  </main><Footer /></>;
}
