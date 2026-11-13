"use client";

import Link from "next/link";
import { useContext, useId } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { originalFilm } from "@/lib/original-films";
import { services } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { PlayGlyph, SoundGlyph } from "../player/play-glyph";
import { Attention } from "./film-field";
import { FilmTrigger } from "./shared";
import "./service-kit.css";

// Small parts the service pages share: the arrow, the attention slot and the play pill (all pages), and the 3D page's
// delivery strip and its line of the other services. The film, campaign and social pages' own parts are in service-system.

/** Soft hyphens let long Norwegian compounds break on narrow screens instead of clipping. */
export const soft = (text: string) => text.replace("Filmproduksjon", "Film­produksjon");
export const cgiHref = "/services/3d-modellering";
export const pad = (value: number) => String(value).padStart(2, "0");
export function Arrow() { return <svg className="sx-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
/** Each picture claims its own attention slot, so only the most visible one on screen moves. */
export function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }

/** Play the film: the one solid action for a page's lead film, with its runtime and, when it has one, sound. */
export function PlayPill({ id, className = "" }: { id: string; className?: string }) {
  const film = originalFilm(id); const { t } = useLanguage(); const title = displayFilmTitle(id);
  return <FilmTrigger id={id} className={`play-trigger ${className}`} label={t(`Play ${title}, ${film.duration}${film.silent ? "" : ", with sound"}`, `Spill ${title}, ${film.duration}${film.silent ? "" : ", med lyd"}`)}>
    <span className="play-pill"><span className="play-pill-disc"><PlayGlyph /></span><span>{t("Play film", "Spill filmen")}</span><span className="play-pill-meta">{film.duration}{!film.silent && <SoundGlyph />}</span></span>
  </FilmTrigger>;
}

/** What the client gets, as one numbered strip: four short lines side by side, not a list in an empty room. */
export function Delivery({ title, items }: { title: string; items: string[] }) {
  const id = useId();
  return <section className="sx-delivery" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <ol>{items.map((item, index) => <li key={item}><span aria-hidden="true">{pad(index + 1)}</span>{item}</li>)}</ol>
  </section>;
}

/** The other services, as one line of names. */
export function MoreServices({ current }: { current: string }) {
  const { locale, t } = useLanguage();
  const items = [...services.map(item => ({ href: `/services/${item.slug}`, slug: item.slug as string, title: item.title[locale] })), { href: cgiHref, slug: "3d-modellering", title: t("3D and CGI", "3D og CGI") }].filter(item => item.slug !== current);
  return <aside className="sx-more"><h2>{t("More services", "Flere tjenester")}</h2><nav aria-label={t("Other services", "Andre tjenester")}>{items.map(item => <Link key={item.slug} href={item.href}>{soft(item.title)}<Arrow /></Link>)}</nav></aside>;
}
