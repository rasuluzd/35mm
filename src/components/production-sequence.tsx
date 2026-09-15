"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { Locale } from "@/lib/language";
import { Arrow } from "./icons";
import "@/app/commercial.css";

export function ProductionSequence({ locale = "nb" }: { locale?: Locale }) {
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const [selected, setSelected] = useState(0);
  const controls = useRef<HTMLDivElement>(null);
  const id = useId();
  const steps = [
    { title: t("The idea", "Ideen"), text: t("A brief, a reference, a conversation. We work with you to find what the project should be and how to make it happen.", "En brief, en referanse, en samtale. Sammen finner vi ut hva prosjektet skal bli, og hvordan vi skal få det til.") },
    { title: t("The production", "Produksjonen"), text: t("We assemble the people and plan the production around the work.", "Vi setter sammen teamet og planlegger produksjonen rundt prosjektet.") },
    { title: t("The final details", "De siste detaljene"), text: t("Edit, image and sound come together. We refine the work with you and prepare it for release.", "Klipp, bilde og lyd finner sammen. Vi ferdigstiller arbeidet i dialog med deg og gjør det klart for publisering.") },
    { title: t("What comes next", "Veien videre"), text: t("A project can be the start of something longer. We also work with brands on content that develops over time.", "Et prosjekt kan være starten på et lengre samarbeid. Vi jobber også med merkevarer om innhold som utvikles over tid.") },
  ];

  return <section className="production-edit production-edit--words" id="production" aria-labelledby={`${id}-heading`}>
    <div className="production-edit-heading"><h2 id={`${id}-heading`}>{t("Working together.", "Et samarbeid.")}</h2></div>
    <div className="production-process-tabs" ref={controls} role="tablist" aria-label={t("How we work", "Slik jobber vi")}>
      {steps.map((item, index) => <button key={item.title} role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={selected === index} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const next = event.key === "ArrowRight" ? (index + 1) % steps.length : event.key === "ArrowLeft" ? (index + steps.length - 1) % steps.length : event.key === "Home" ? 0 : event.key === "End" ? steps.length - 1 : null;
        if (next !== null) { event.preventDefault(); setSelected(next); (controls.current?.children[next] as HTMLButtonElement)?.focus(); }
      }}>{item.title}<Arrow diagonal /></button>)}
    </div>
    <div className="production-process-panel" role="tabpanel" tabIndex={0} id={`${id}-panel`} aria-labelledby={`${id}-tab-${selected}`}><p>{steps[selected].text}</p><Link href="/contact" className="commercial-link">{t("Tell us what you have in mind", "Fortell oss hva du tenker")}<Arrow diagonal /></Link></div>
  </section>;
}
