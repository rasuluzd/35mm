"use client";

import Link from "next/link";
import { useContext, useId, type ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { services, type Service } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import { FormatFamily } from "./format-family";
import "./services-pages.css";

// Shared by the services index, the service pages and the 3D page. Each route imports only its own page module,
// so the service pages' process illustrations are not shipped to /services or /services/3d-modellering.
/** Soft hyphens let long Norwegian compounds break on narrow screens instead of clipping. */
export const soft = (text: string) => text.replace("Filmproduksjon", "Film­produksjon").replace("Kampanjeinnhold", "Kampanje­innhold").replace("publiseringsklart", "publiserings­klart");
export function Arrow() { return <svg className="sv-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
export const cgiHref = "/services/3d-modellering";

/** Each hero grammar claims its own attention slot, so only the most visible one moves. */
export function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }

export function Letterbox({ id, title, children, priority = false }: { id: string; title: ReactNode; children?: ReactNode; priority?: boolean }) {
  const film = originalFilm(id); const { slot, active } = useSlot();
  return <div className="sv-letterbox" data-preview-slot={slot}>
    <MotionMedia media={film.media} active={active} priority={priority} className="sv-media" sizes="100vw" />
    <div className="sv-letterbox-title">{title}</div>
    {children}
  </div>;
}
export function Formats({ id, priority = false }: { id: string; priority?: boolean }) {
  const { slot, active } = useSlot();
  return <div className="sv-formats" data-preview-slot={slot}><FormatFamily id={id} live={active} priority={priority} sizes="(max-width: 999px) 60vw, 40vw" /></div>;
}
export function Vertical({ id, priority = false }: { id: string; priority?: boolean }) {
  const film = originalFilm(id); const { slot, active } = useSlot();
  return <div className="sv-vertical" data-preview-slot={slot}><MotionMedia media={film.media} active={active} priority={priority} className="sv-media" sizes="(max-width: 999px) 70vw, 28vw" /></div>;
}
export function Deliveries({ service }: { service: Service }) {
  const { locale, t } = useLanguage();
  return <div className="sv-deliveries"><h3>{t("A delivery can include", "En leveranse kan omfatte")}</h3><ul>{service.delivery.map(item => <li key={item.en}>{item[locale]}</li>)}</ul></div>;
}

/** The ask at the end of a service page, carrying the service into the enquiry. */
export function ServiceAsk({ title, type }: { title: string; type: string }) {
  const { t } = useLanguage();
  return <section className="sd-ask" aria-labelledby="sd-ask-title">
    <h2 id="sd-ask-title">{title}</h2>
    <p>{t("Tell us briefly what you want to make. We'll come back with how we'd approach it and what it takes.", "Fortell kort hva dere vil lage. Vi kommer tilbake med hvordan vi ville løst det, og hva som skal til.")}</p>
    <Link className="sd-ask-cta" href={`/contact?type=${encodeURIComponent(type)}`}>{t("Start a project", "Start et prosjekt")}<Arrow /></Link>
  </section>;
}

export function MoreServices({ current }: { current: string }) {
  const { locale, t } = useLanguage();
  const items = [...services.map(item => ({ href: `/services/${item.slug}`, slug: item.slug, title: item.title[locale] })), { href: cgiHref, slug: "3d-modellering", title: t("3D and CGI", "3D og CGI") }].filter(item => item.slug !== current);
  return <aside className="sd-more"><h2>{t("More from 35mm", "Mer fra 35mm")}</h2><nav aria-label={t("Other services", "Andre tjenester")}>{items.map(item => <Link key={item.slug} href={item.href}>{soft(item.title)}<Arrow /></Link>)}</nav></aside>;
}
