"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LanguageSwitch, useLanguage } from "./language-provider";
import { MotionToggle } from "./motion-provider";
import { Arrow } from "./icons";
export function Header() {
  const { t } = useLanguage(); const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);
  const close = () => { if (menu.current) menu.current.open = false; };
  const links = [{ href: "/work", title: t("Work", "Prosjekter") }, { href: "/services", title: t("Services", "Tjenester") }, { href: "/studio", title: "Studio" }];
  const showMotionToggle = ["/work", "/studio", "/capabilities"].includes(pathname);
  if (["/", "/work", "/studio", "/contact", "/capabilities"].includes(pathname) || pathname.startsWith("/work/") || pathname.startsWith("/services") || pathname.startsWith("/retninger") || pathname.startsWith("/utforsk")) return null;
  return <><header className="site-header">
    <Link href="/" onClick={close} className="brand-link" aria-label={t("35MM home", "35MM forside")}><Image src="/brand/35mm.svg" alt="35MM" width={112} height={36} preload /></Link>
    <p className="header-identity">{t("Creative production", "Kreativ produksjon")}<span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span></p>
    <nav className="desktop-nav" aria-label={t("Main navigation", "Hovedmeny")}>{links.map(item => <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>{item.title}</Link>)}</nav>
    <Link href="/contact" onClick={close} className="header-cta">{t("Start a project", "Start et prosjekt")}<Arrow diagonal /></Link>
    <details className="mobile-menu" ref={menu} onKeyDown={event => { if (event.key === "Escape") { close(); menu.current?.querySelector("summary")?.focus(); } }}><summary aria-label={t("Navigation menu", "Navigasjonsmeny")}><span /><span /></summary><nav aria-label={t("Mobile navigation", "Mobilmeny")}>{links.map(item => <Link key={item.href} href={item.href} onClick={close}>{item.title}<Arrow diagonal /></Link>)}<Link href="/contact" onClick={close}>{t("Start a project", "Start et prosjekt")}<Arrow diagonal /></Link><LanguageSwitch /><p>{t("Creative production", "Kreativ produksjon")}<br />{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</p></nav></details>
    <LanguageSwitch className="header-language" />
  </header>{showMotionToggle && <div className="inner-route-motion"><MotionToggle /></div>}</>;
}
