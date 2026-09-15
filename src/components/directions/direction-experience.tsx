"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { directions, directionNames, palettes, type Direction, type Palette } from "@/lib/directions";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { Arrow } from "../icons";
import { CinemaDirection, CurrentDirection } from "./film-directions";
import { SpaceDirection } from "./space-direction";
import "./directions.css";

export function paletteStyle(palette: Palette): CSSProperties {
  return { "--v-bg": palette.bg, "--v-fg": palette.fg, "--v-accent": palette.accent, "--v-soft": palette.soft, "--v-contrast": palette.contrast, "--v-end-logo-filter": palette.contrast === "#fff" ? "invert(1)" : "none" } as CSSProperties;
}
export function DirectionHeader({ dark = false, gallery = false }: { dark?: boolean; gallery?: boolean }) {
  const { t } = useLanguage();
  return <header className={`direction-header ${dark ? "direction-header--dark" : ""}`}>
    <Link href={gallery ? "/" : "/retninger"} aria-label={t("35MM home", "35MM forside")} className="direction-brand"><Image src="/brand/35mm.svg" alt="35MM" width={100} height={33} preload /></Link>
    <p>{t("Film & visual production", "Film og visuell produksjon")}<span>{t("A Syntax company", "Et selskap fra Syntax")}</span></p>
    <nav aria-label={t("Main navigation", "Hovedmeny")}><Link href="/work">{t("Films", "Filmer")}</Link><Link href="/studio">Studio</Link><Link href="/contact">{t("Get in touch", "Ta kontakt")} <Arrow diagonal /></Link></nav>
    <LanguageSwitch />
  </header>;
}
export function DirectionExperience({ direction, initialPalette }: { direction: Direction; initialPalette: string }) {
  const { locale, t } = useLanguage();
  const [paletteId, setPaletteId] = useState(initialPalette);
  const palette = palettes[direction].find(item => item.id === paletteId) || palettes[direction][0];
  const changePalette = (id: string) => {
    setPaletteId(id);
    const url = new URL(window.location.href); url.searchParams.set("palett", id);
    window.history.replaceState(null, "", url.pathname + url.search);
  };
  return <div className={`direction-experience direction-${direction}`} style={paletteStyle(palette)}>
    <DirectionHeader dark={direction === "etterglod" || palette.id === "kobolt"} />
    <main id="main">{direction === "etterglod" ? <CinemaDirection /> : direction === "strom" ? <CurrentDirection /> : <SpaceDirection />}</main>
    <aside className="direction-dock" aria-label={t("Compare design directions and colours", "Sammenlign retninger og farger")}>
      <Link className="direction-overview" href="/retninger" aria-label={t("All three directions", "Alle tre retninger")}><Arrow className="direction-back" /><span>{t("Overview", "Oversikt")}</span></Link>
      <nav aria-label={t("Design direction", "Designretning")}>{directions.map((item, i) => <Link key={item} href={`/retninger/${item}`} aria-current={item === direction ? "page" : undefined}><span>{String.fromCharCode(65 + i)}</span>{directionNames[item][locale]}</Link>)}</nav>
      <fieldset className="direction-palettes"><legend>{t("Colour palette", "Fargepalett")}</legend>{palettes[direction].map(item => <button key={item.id} onClick={() => changePalette(item.id)} aria-pressed={item.id === palette.id} aria-label={`${t("Palette", "Palett")}: ${item[locale]}`} title={item[locale]}><i style={{ background: item.bg, borderColor: item.fg }}><b style={{ background: item.accent }} /></i><span>{item[locale]}</span></button>)}</fieldset>
      <span className="sr-only" role="status">{t("Selected palette", "Valgt palett")}: {palette[locale]}</span>
    </aside>
  </div>;
}
