"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { MotionPreference, useMotion } from "../motion-provider";
import { Mark } from "./shared";

export function SomesuchNavigation({ home = false }: { home?: boolean }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const { setPlayerOpen } = useMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const overflow = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(home);
  const links = [
    { href: "/work", title: t("Work", "Arbeid") },
    { href: "/services", title: t("Services", "Tjenester") },
    { href: "/studio", title: "Studio" },
    { href: "/contact", title: t("Contact", "Kontakt") },
  ];
  useEffect(() => {
    if (!home) return;
    const update = () => setOverHero((document.querySelector(".bf-opening")?.getBoundingClientRect().bottom ?? 0) > 70);
    update(); window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [home]);
  useEffect(() => () => { if (overflow.current !== null) document.body.style.overflow = overflow.current; setPlayerOpen(false); }, [setPlayerOpen]);
  function close(restore = true) {
    dialog.current?.close(); setOpen(false);
    if (overflow.current !== null) { document.body.style.overflow = overflow.current; overflow.current = null; }
    setPlayerOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }
  function show() {
    overflow.current = document.body.style.overflow; document.body.style.overflow = "hidden";
    setPlayerOpen(true); setOpen(true); dialog.current?.showModal();
  }
  return <>
    <header className="ss-nav" data-hero={overHero}>
      <Link href="/" className="ss-nav-mark" aria-label={t("35MM home", "35MM forside")}><Mark /></Link>
      <nav className="ss-nav-direct" aria-label={t("Main navigation", "Hovedmeny")}>{links.map(link => <Link key={link.href} href={link.href} aria-current={pathname.startsWith(link.href) ? "page" : undefined}>{link.title}</Link>)}</nav>
      <button ref={trigger} type="button" className="ss-menu-toggle" aria-label={t("Open menu", "Åpne meny")} aria-haspopup="dialog" aria-expanded={open} aria-controls="ss-menu" onClick={show}><span>{t("Menu", "Meny")}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8h20M2 16h20" /></svg></button>
    </header>
    <dialog ref={dialog} id="ss-menu" className="ss-menu" aria-label={t("Navigation", "Navigasjon")} onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }} onKeyDown={event => {
      if (event.key !== "Tab") return;
      const targets = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled)')].filter(element => element.getClientRects().length > 0);
      const first = targets[0], last = targets.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
      <div className="ss-menu-surface">
        <div className="ss-menu-top"><Link href="/" className="ss-nav-mark" aria-label={t("35MM home", "35MM forside")} onClick={() => close(false)}><Mark /></Link><button type="button" autoFocus onClick={() => close()} aria-label={t("Close menu", "Lukk meny")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20" /></svg></button></div>
        <nav aria-label={t("Expanded navigation", "Utvidet meny")}><Link href="/" onClick={() => close(false)} aria-current={pathname === "/" ? "page" : undefined}>{t("Home", "Forside")}</Link>{links.map(link => <Link href={link.href} key={link.href} onClick={() => close(false)} aria-current={pathname.startsWith(link.href) ? "page" : undefined}>{link.title}</Link>)}</nav>
        <div className="ss-menu-bottom"><p>{t("Film & VFX. A Syntax studio.", "Film & VFX. Et studio i Syntax-familien.")}</p><MotionPreference /><LanguageSwitch /></div>
      </div>
    </dialog>
  </>;
}
