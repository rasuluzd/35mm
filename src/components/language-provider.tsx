"use client";
import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGE_COOKIE, type Locale } from "@/lib/language";

type LanguageContextValue = { locale: Locale; t: (en: string, nb: string) => string; setLocale: (locale: Locale) => void; pending: boolean };
const LanguageContext = createContext<LanguageContextValue>({ locale: "nb", t: (_en, nb) => nb, setLocale: () => {}, pending: false });
export function LanguageProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
  const [locale, updateLocale] = useState(initialLocale); const [pending, startTransition] = useTransition(); const router = useRouter();
  function setLocale(next: Locale) {
    if (next === locale || pending) return;
    document.cookie = `${LANGUAGE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    document.documentElement.lang = next;
    updateLocale(next);
    startTransition(() => router.refresh());
  }
  return <LanguageContext.Provider value={{ locale, t: (en, nb) => locale === "en" ? en : nb, setLocale, pending }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale, t, setLocale, pending } = useLanguage();
  return <div className={`language-switch ${className}`} role="group" aria-label={t("Language", "Språk")} aria-busy={pending}>
    <button type="button" lang="nb" aria-label="Norsk bokmål" aria-pressed={locale === "nb"} onClick={() => setLocale("nb")} disabled={pending}>NO</button>
    <span aria-hidden="true">/</span>
    <button type="button" lang="en" aria-label="English" aria-pressed={locale === "en"} onClick={() => setLocale("en")} disabled={pending}>EN</button>
  </div>;
}
