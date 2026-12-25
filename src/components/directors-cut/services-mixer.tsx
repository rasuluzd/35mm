"use client";

import Link from "next/link";
import { useContext, useId, useState, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import type { MediaAsset } from "@/lib/projects";
import type { Copy } from "@/lib/services";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import "./services-mixer.css";

// English first, as the page reads it in t(en, nb).
const text = (en: string, nb: string): Copy => ({ nb, en });
// The cards' films and passages are the owner's choice: Gatelys whole, the first nine seconds of Villain and Motionview's
// newspaper, cut frame by frame in scripts/encode-service-cards.py; and beside Villain, In the Matrix from 0:14 to 0:20, which
// is that film's own loop. Each keeps its footage's shape, so nothing is cropped.
const cut = (name: string, aspectRatio: string): MediaAsset => ({
  src: `/media/klippet/${name}.mp4`, poster: `/media/klippet/${name}.webp`, mobileSrc: `/media/klippet/${name}-mobile.mp4`, mobilePoster: `/media/klippet/${name}-mobile.webp`,
  aspectRatio, position: "50% 50%", mobilePosition: "50% 50%", alt: "", status: "final",
});
const can: MediaAsset = { src: "/media/cgi-cases/product-metal.mp4", mobileSrc: "/media/cgi-cases/product-metal-720.mp4", poster: "/media/cgi-cases/product-metal.webp", mobilePoster: "/media/cgi-cases/product-metal-720.webp", aspectRatio: "4 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt: "", status: "final" };

type Card = { id: string; href: string; ratio: number; title: Copy; line: Copy; media: MediaAsset[] };
// Two rows on wide screens: Film beside Social's two reels, Campaign beside 3D. `ratio` is each picture's own shape.
const cards: Card[] = [
  { id: "film", href: "/services/film", ratio: 16 / 9, title: text("Film", "Film"), media: [cut("gatelys-card", "16 / 9")],
    line: text("Commercials, product films and short films. We handle the idea, the shoot and the edit, and deliver a finished film.", "Reklamefilm, produktfilm og kortfilm. Vi tar oss av idé, opptak og klipp, og leverer en ferdig film.") },
  { id: "sosialt", href: "/services/sosialt", ratio: 9 / 16, title: text("Social", "Sosialt"), media: [cut("villain-card", "9 / 16"), { ...originalFilm("in-the-matrix").media, alt: "" }],
    line: text("Reels and short videos every month. One shoot day gives you content for weeks.", "Reels og korte videoer hver måned. Én opptaksdag gir innhold til flere uker.") },
  { id: "kampanje", href: "/services/kampanje", ratio: 5 / 4, title: text("Campaign", "Kampanje"), media: [cut("the-team-campaign", "5 / 4")],
    line: text("One main film and shorter cuts for web, social media and screens in store.", "En hovedfilm og kortere klipp til nett, sosiale medier og skjermer i butikk.") },
  { id: "cgi", href: "/services/3d-modellering", ratio: 4 / 5, title: text("3D and CGI", "3D og CGI"), media: [can],
    line: text("Products and logos in 3D. No photo shoot, and every angle is possible.", "Produkter og logoer i 3D. Ingen fotografering, og produktet kan vises fra alle kanter.") },
];
const Arrow = () => <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>;

function ServiceCard({ card, hovered, onHover }: { card: Card; hovered: string | null; onHover: (id: string | null) => void }) {
  const { locale } = useLanguage();
  const slot = useId();
  const attended = useContext(Attention) === slot;
  // The card under the pointer plays; otherwise the one the page's attention is on.
  const active = hovered ? hovered === card.id : attended;
  const wide = card.ratio * card.media.length > 1;
  return <li className={`sm-card sm-card-${card.id}`} data-shape={wide ? "wide" : "tall"} data-on={active} style={{ "--ratio": card.ratio } as CSSProperties}>
    <Link href={card.href} className="sm-card-link" onPointerEnter={event => { if (event.pointerType === "mouse") onHover(card.id); }} onPointerLeave={() => onHover(null)}>
      <div className="sm-card-pictures" data-preview-slot={slot}>{card.media.map(media => <div className="sm-card-picture" key={media.src}><MotionMedia media={media} active={active} className="sm-media" sizes={card.ratio > 1 ? "(max-width: 899px) 100vw, 60vw" : "(max-width: 899px) 50vw, 35vw"} /></div>)}</div>
      <div className="sm-card-text"><h3>{card.title[locale]}</h3><p>{card.line[locale]}</p><span className="sm-card-go"><Arrow /></span></div>
    </Link>
  </li>;
}

/** What we make: four services, each shown in its own footage at its own shape. One plays at a time. */
export function ServicesMixer() {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState<string | null>(null);
  return <section className="sm" id="approach" aria-labelledby="sm-title">
    <header className="sm-head">
      <h2 id="sm-title">{t("What we make", "Det vi lager")}</h2>
      <Link href="/services" className="sm-all">{t("All services", "Alle tjenester")}<Arrow /></Link>
    </header>
    <ul className="sm-cards">{cards.map(card => <ServiceCard key={card.id} card={card} hovered={hovered} onHover={setHovered} />)}</ul>
  </section>;
}
