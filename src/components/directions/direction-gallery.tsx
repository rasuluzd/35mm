"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { directions, directionNames, palettes, type Direction } from "@/lib/directions";
import { useLanguage } from "../language-provider";
import { Arrow } from "../icons";
import { DirectionHeader, paletteStyle } from "./direction-experience";
const descriptions = {
  etterglod: { nb: "Film først. Varme farger, dype skygger og en rolig, monumental rytme.", en: "Film first. Warm colours, deep shadows and a quiet, monumental rhythm." },
  strom: { nb: "Tett på. Skarpe fargefelt, fysisk typografi og bevegelse som bryter rammen.", en: "Up close. Sharp colour fields, physical type and movement that breaks the frame." },
  mellomrom: { nb: "Et annet tempo. Lyse flater, åpne komposisjoner og mennesket i sentrum.", en: "Another pace. Light surfaces, open compositions and a human centre." },
};
export function DirectionGallery() {
  const { locale, t } = useLanguage();
  const [selected, setSelected] = useState<Record<Direction, number>>({ etterglod: 0, strom: 0, mellomrom: 0 });
  return <div className="direction-gallery"><DirectionHeader gallery />
    <main id="main"><div className="direction-gallery-title"><h1>{t("One label.", "Ett filmselskap.")}<br /><span>{t("Three points of view.", "Tre blikk.")}</span></h1><p>{t("Explore the direction. Change the colours.\nSee it in motion, on your screen.", "Utforsk retningen. Bytt fargene.\nSe det i bevegelse, på din skjerm.")}</p></div>
      <div className="direction-options">{directions.map((direction, index) => {
        const palette = palettes[direction][selected[direction]];
        return <article className="direction-option" key={direction} style={paletteStyle(palette)}>
          <Link className={`direction-preview direction-preview--${direction}`} href={`/retninger/${direction}?palett=${palette.id}`} aria-label={`${t("Open", "Åpne")} ${directionNames[direction][locale]}`}>
            <span className="direction-preview-mark"><Image src="/brand/35mm.svg" alt="" width={60} height={20} /></span>
            {direction === "etterglod" ? <><Image src="/media/night.webp" alt={t("A night exterior below a railway bridge", "Nattbilde under en jernbanebro")} fill sizes="(max-width:700px) 90vw, 33vw" /><strong>{t("Make it", "Helt til")}<br /><em>{t("stay.", "det sitter.")}</em></strong></> : direction === "strom" ? <><strong><span>{t("Feel", "Kjenn")}</span><span>{t("it.", "det.")}</span></strong><div className="direction-preview-portrait"><Image src="/media/court-mobile.webp" alt={t("A basketball player in motion", "En basketballspiller i bevegelse")} fill sizes="(max-width:700px) 50vw, 18vw" /></div></> : <><strong>{t("Between", "Mellom")}<br /><em>{t("frames.", "bildene.")}</em></strong><div className="direction-preview-portrait"><Image src="/media/street-mobile.webp" alt={t("A streetwear portrait", "Et streetwear-portrett")} fill sizes="(max-width:700px) 50vw, 18vw" /></div><div className="direction-preview-inset"><Image src="/media/boxer.webp" alt="" fill sizes="20vw" /></div></>}
            <span className="direction-preview-open"><Arrow diagonal /></span>
          </Link>
          <div className="direction-option-title"><span>{String.fromCharCode(65 + index)}</span><h2><Link href={`/retninger/${direction}?palett=${palette.id}`}>{directionNames[direction][locale]}</Link></h2></div>
          <p>{descriptions[direction][locale]}</p>
          <fieldset className="gallery-palettes"><legend>{t("Colours", "Farger")}</legend>{palettes[direction].map((choice, paletteIndex) => <button key={choice.id} aria-pressed={selected[direction] === paletteIndex} onClick={() => setSelected(values => ({ ...values, [direction]: paletteIndex }))}><i style={{ background: choice.bg, borderColor: choice.fg }}><b style={{ background: choice.accent }} /></i>{choice[locale]}</button>)}</fieldset>
          <Link className="direction-open" href={`/retninger/${direction}?palett=${palette.id}`}>{t("Experience", "Opplev")} {directionNames[direction][locale]}<Arrow diagonal /></Link>
        </article>;
      })}</div>
      <div className="direction-gallery-foot"><p>{t("All three include Norwegian and English, portrait video and a smaller mobile signature. Footage is licensed temporary stock.", "Alle tre har norsk og engelsk, portrettvideo og en mindre logo på mobil. Filmene er lisensierte, midlertidige studier.")}</p><Link href="/">{t("The starting point", "Til utgangspunktet")}<Arrow /></Link></div>
    </main>
  </div>;
}
