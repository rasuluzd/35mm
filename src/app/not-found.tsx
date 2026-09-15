import Link from "next/link";
import { Footer } from "@/components/footer";
import { Arrow } from "@/components/icons";
import { getLanguage } from "@/lib/server-language";

export default async function NotFound() { const locale = await getLanguage(); const t = (en: string, nb: string) => locale === "en" ? en : nb; return <><main id="main" className="not-found"><h1>{t("This frame", "Denne ruten")}<br />{t("is missing.", "mangler.")}</h1><p>{t("The page may have moved, or the address isn’t quite right.", "Siden kan ha flyttet, eller adressen er ikke helt riktig.")}</p><Link className="text-link" href="/work">{t("Back to the selection", "Tilbake til filmene")} <Arrow /></Link></main><Footer invite={false} /></>; }
