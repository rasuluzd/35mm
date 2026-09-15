"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { useLanguage } from "./language-provider";
import { Arrow } from "./icons";
import { originalFilms } from "@/lib/original-films";
import "@/app/commercial.css";

export function CapabilityStage({ initialService = 0 }: { initialService?: number }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(Math.max(0, Math.min(3, initialService)));
  const controls = useRef<HTMLDivElement>(null);
  const id = useId();
  const services = [
    { title: t("Ideas", "Idé"), text: t("We start with what your brand needs to say, who it needs to reach and where the work will appear. Then we develop the concept and visual approach.", "Vi starter med hva merkevaren skal si, hvem den skal nå og hvor innholdet skal brukes. Så utvikler vi konseptet og det visuelle uttrykket."), type: "Creative & direction", project: originalFilms[6] },
    { title: t("Production", "Produksjon"), text: t("From casting and locations to the shoot itself. A production built around the idea and the people bringing it to life.", "Fra casting og location til selve opptaket. En produksjon bygget rundt ideen og menneskene som skal realisere den."), type: "Film production", project: originalFilms[4] },
    { title: "Post", text: t("Editing, colour, sound and VFX. We bring the pieces together and carry the work through to its final form.", "Klipp, farger, lyd og VFX. Vi setter delene sammen og følger arbeidet helt frem til ferdig uttrykk."), type: "VFX & post", project: originalFilms[3] },
    { title: t("Content", "Innhold"), text: t("A campaign can become a series. We plan hero pieces, short edits and stills together, then prepare the formats, captions and versions you need for each channel. For one launch or a regular production rhythm.", "En kampanje kan bli en serie. Vi planlegger hovedfilmer, korte klipp og stillbilder sammen, og leverer formatene, tekstingen og versjonene dere trenger i hver kanal. For én lansering eller en fast produksjonsrytme."), type: "Ongoing content", project: originalFilms[5] },
  ];
  const service = services[selected];

  return <section className="capability-cut" id="capabilities" aria-labelledby={`${id}-heading`}>
    <div className="capability-cut-heading"><h2 id={`${id}-heading`}>{t("What we do.", "Hva vi gjør.")}</h2><p>{t("The full production, or the part you need.", "Hele produksjonen, eller delen du trenger.")}</p></div>
    <div className="capability-cut-navigation" ref={controls} role="tablist" aria-label={t("Explore our capabilities", "Utforsk tjenestene våre")}>
      {services.map((item, index) => <button key={item.type} id={`${id}-tab-${index}`} role="tab" aria-selected={selected === index} aria-controls={`${id}-panel`} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const next = event.key === "ArrowRight" ? (index + 1) % services.length : event.key === "ArrowLeft" ? (index + services.length - 1) % services.length : event.key === "Home" ? 0 : event.key === "End" ? services.length - 1 : null;
        if (next !== null) { event.preventDefault(); setSelected(next); (controls.current?.children[next] as HTMLButtonElement)?.focus(); }
      }}><span>{item.title}</span><Arrow diagonal /></button>)}
    </div>
    <div className="capability-cut-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${selected}`} tabIndex={0}>
      <Link className="capability-cut-image" href={`/work/${service.project.id}`} key={service.project.id} aria-label={`${t("View project", "Se prosjekt")}: ${service.project.title}`}><div className="capability-project-frame" style={{ aspectRatio: service.project.media.aspectRatio }}><Image src={service.project.media.poster} alt="" fill sizes="(max-width: 760px) 100vw, 62vw" /></div><span className="capability-project-title">{service.project.title}<Arrow diagonal /></span></Link>
      <div className="capability-cut-copy"><p>{service.text}</p><Link className="commercial-link" href={`/contact?type=${encodeURIComponent(service.type)}`}>{t("Start a conversation", "Ta kontakt")}<Arrow diagonal /></Link></div>
    </div>
  </section>;
}



