"use client";
import Link from "next/link";
import { useLanguage } from "@/components/language-provider";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { const { t } = useLanguage(); return <main id="main" className="not-found"><h1>{t("A brief", "En liten")}<br />{t("interruption.", "avbrytelse.")}</h1><p>{t("This page couldn’t load. Try again, or return to the selection.", "Siden kunne ikke lastes inn. Prøv igjen, eller gå tilbake til filmene.")}</p><div className="error-actions"><button onClick={reset} className="text-link">{t("Try again", "Prøv igjen")}</button><Link href="/work" className="text-link">{t("Back to work", "Tilbake til filmene")}</Link></div></main>; }
