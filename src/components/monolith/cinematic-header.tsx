"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow, Close } from "../icons";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { heroDirection, type HeroDirection } from "./cinematic-opening";

export type HeaderDirection = "cinemascope" | "titles" | "cut";
const directions = [
  { id: "cinemascope", name: "Filmstripe", font: "Barlow Condensed" },
  { id: "titles", name: "Fortekst", font: "Instrument Serif" },
  { id: "cut", name: "Søker", font: "Archivo Black" },
] as const;

export function CinematicHeader({ initialDirection = "cinemascope", preview = false }: { initialDirection?: HeaderDirection; preview?: boolean }) {
  const { t } = useLanguage();
  const query = useSearchParams();
  const requested = query ? query.get("header") : initialDirection;
  const direction = requested === "titles" || requested === "cut" ? requested : "cinemascope";
  const selected = directions.find(item => item.id === direction)!;
  const hero = heroDirection(query.get("hero"));
  const [reviewOpen, setReviewOpen] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const oldOverflow = useRef("");
  const links = [
    { href: "#work", label: t("Work", "Prosjekter") },
    { href: "#capabilities", label: t("What we do", "Hva vi gjør") },
    { href: "/studio", label: "Studio" },
  ];

  useEffect(() => {
    const menu = dialog.current;
    const desktop = window.matchMedia("(min-width: 761px)");
    const resize = () => { if (desktop.matches && menu?.open) menu.close(); };
    desktop.addEventListener("change", resize);
    return () => {
      desktop.removeEventListener("change", resize);
      if (menu?.open) document.body.style.overflow = oldOverflow.current;
    };
  }, []);

  function openMenu() {
    if (!dialog.current || dialog.current.open) return;
    oldOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current.showModal();
  }
  function restoreMenu() {
    document.body.style.overflow = oldOverflow.current;
    trigger.current?.focus();
  }
  function choose(next: HeaderDirection) {
    const url = new URL(window.location.href);
    url.searchParams.set("header", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
  function chooseHero(next: HeroDirection) {
    const url = new URL(window.location.href);
    if (next === "original") url.searchParams.delete("hero");
    else url.searchParams.set("hero", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  return <>
    <header className={`cinema-header ch-${direction}`}>
      <Link href="/" className="ch-brand" aria-label={t("35MM home", "35MM forside")}>
        <span className="ch-brand-frame"><Image src="/brand/35mm.svg" alt="35MM" width={112} height={36} unoptimized /></span>
        <span className="ch-identity">{t("Creative production", "Kreativ produksjon")}</span>
      </Link>
      <nav className="ch-nav" aria-label={t("Main navigation", "Hovedmeny")}>
        {links.map(item => <Link href={item.href} key={item.href}><span>{item.label}</span></Link>)}
      </nav>
      <Link href="/contact" className="ch-contact"><span>{t("Let's talk", "Ta kontakt")}</span><Arrow diagonal /></Link>
      <button ref={trigger} className="ch-menu-trigger" type="button" onClick={openMenu} aria-haspopup="dialog" aria-label={t("Open navigation", "Åpne menyen")}>
        <span>{t("Menu", "Meny")}</span><span className="ch-menu-lines" aria-hidden="true"><i /><i /></span>
      </button>
      <dialog ref={dialog} onClose={restoreMenu} className={`ch-dialog ch-${direction}`} aria-label={t("Navigation", "Navigasjon")}>
        <div className="ch-dialog-top"><Image src="/brand/35mm.svg" alt="35MM" width={100} height={33} unoptimized /><button type="button" onClick={() => dialog.current?.close()} autoFocus>{t("Close", "Lukk")}<Close /></button></div>
        <nav aria-label={t("Mobile navigation", "Mobilmeny")}>{[...links, { href: "/contact", label: t("Let's talk", "Ta kontakt") }].map(item => <Link key={item.href} href={item.href} onClick={() => dialog.current?.close()}>{item.label}<Arrow diagonal /></Link>)}</nav>
        <div className="ch-dialog-bottom"><p>{t("Creative production", "Kreativ produksjon")}<br />A Syntax production company</p><LanguageSwitch /></div>
      </dialog>
    </header>
    <aside className={`ch-review ${preview ? "ch-review-above" : ""}`} aria-label={t("Compare header and hero", "Sammenlign header og hero")}>
      <button className="ch-review-toggle" type="button" aria-expanded={reviewOpen} aria-controls="header-proposals" onClick={() => setReviewOpen(value => !value)}>Header + hero<span aria-hidden="true">{reviewOpen ? "−" : "+"}</span></button>
      <div id="header-proposals" hidden={!reviewOpen}>
        <div role="group" aria-label={t("Choose a header", "Velg header")}>{directions.map((item, index) => <button type="button" key={item.id} aria-pressed={direction === item.id} onClick={() => choose(item.id)}><span aria-hidden="true">0{index + 1}</span>{item.name}</button>)}</div>
        <p aria-live="polite">{selected.font}</p>
        <div className="ch-hero-chooser"><label htmlFor="hero-proposal">Hero</label><select id="hero-proposal" value={hero} onChange={event => chooseHero(heroDirection(event.target.value))}>
          <option value="original">{t("Original / Editorial", "Opprinnelig / Editorial")}</option>
          <option value="cinemascope">Cinemascope</option>
          <option value="titles">Title sequence</option>
          <option value="cut">Final cut</option>
        </select></div>
      </div>
    </aside>
  </>;
}
