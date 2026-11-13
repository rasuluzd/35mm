"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { MediaAsset } from "@/lib/projects";
import { cgiStudies } from "@/lib/cgi";
import { openingEdits } from "@/lib/home-program";
import { originalFilm } from "@/lib/original-films";
import { services } from "@/lib/services";
import { contactPhone, contactPhoneHref } from "@/lib/site";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { SiteFrame } from "./site-content";
import { Arrow, cgiHref, soft, useSlot } from "./service-kit";
import "./service-system.css";
import "./services-index.css";

// /services: four bands, one per service, ink and petrol in turn, each showing its work in that work's own shape;
// a band's frames stand at one height.
// A band is the way in. The pictures are decorative inside their links, so they carry no alt text of their own.
const still = (id: string, cut?: { src: string; poster: string }, ratio?: string): MediaAsset => ({ ...originalFilm(id).media, ...(cut ? { src: cut.src, poster: cut.poster, mobileSrc: undefined, mobilePoster: undefined } : {}), ...(ratio ? { aspectRatio: ratio } : {}), alt: "" });
const phone = (id: string) => { const media = originalFilm(id).media; return still(id, { src: media.mobileSrc!, poster: media.mobilePoster! }); };
const upright = (id: keyof typeof openingEdits) => still(id, { src: openingEdits[id].mobileSrc, poster: openingEdits[id].mobilePoster }, "2 / 3");
const pictures = { film: [still("pauserommet")], kampanje: [phone("jonk-oskar-mathea"), still("pakken")], sosialt: [phone("jonk-grorud"), upright("darlig-taper"), upright("tokyo")] };

/** A band's footage: its frames stand side by side in their own ratios and play together while the band is the one on screen. */
function Picture({ media }: { media: MediaAsset[] }) {
  const { slot, active } = useSlot();
  return <span className="si-picture" data-preview-slot={slot} aria-hidden="true">{media.map(item => <span key={item.poster} className="si-frame" style={{ aspectRatio: item.aspectRatio, "--a": item.aspectRatio.split("/").map(Number).reduce((w, h) => w / h) } as CSSProperties}>
    <MotionMedia media={item} active={active} priority className="sv-media" sizes="(max-width: 899px) 100vw, 56vw" />
  </span>)}</span>;
}
/** The three 3D studies, each divided on the seam: finished on the left, wireframe on the right (the build pair's poster). */
function Builds() {
  return <span className="si-picture" aria-hidden="true">{cgiStudies.map(study => <span key={study.id} className="si-build" style={{ "--si-build": `url(/media/cgi-cases/${study.id}-build-720.webp)` } as CSSProperties} />)}</span>;
}

export function ServicesIndex() {
  const { locale, t } = useLanguage();
  const lines = [t("Commercials, product films and short films.", "Reklamefilm, produktfilm og kortfilm."), t("Whole campaigns: the idea, the launch and everything after.", "Hele kampanjer: idéen, lanseringen og alt som følger."), t("Reels and series, month after month.", "Reels og serier, måned etter måned.")];
  const bands: { key: string; href: string; title: string; line: string; picture: ReactNode }[] = [
    ...services.map((service, index) => ({ key: service.slug as string, href: `/services/${service.slug}`, title: service.title[locale], line: lines[index], picture: <Picture media={pictures[service.slug]} /> })),
    { key: "cgi", href: cgiHref, title: t("3D and CGI", "3D og CGI"), line: t("Products, logos and sets in 3D.", "Produkter, logoer og miljøer i 3D."), picture: <Builds /> },
  ];
  return <SiteFrame className="sv-page si-page">
    <header className="si-head">
      <h1>{t("Services", "Tjenester")}</h1>
      <p className="sv-say">{t("Four things we make. Not sure which one you need? Call", "Fire ting vi lager. Usikker på hva dere trenger? Ring")} <a href={contactPhoneHref}>{contactPhone}</a>.</p>
    </header>
    <ol>{bands.map(band => <li key={band.key} className={`si-band si-${band.key}`}>
      <Link href={band.href}>
        <span className="si-copy"><strong>{soft(band.title)}<Arrow /></strong><span>{band.line}</span></span>
        {band.picture}
      </Link>
    </li>)}</ol>
  </SiteFrame>;
}
