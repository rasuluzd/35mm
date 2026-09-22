"use client";

import { useMemo, type ReactNode } from "react";
import { originalFilm } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import type { MediaAsset } from "@/lib/projects";
import { MotionMedia } from "../motion-media";
import { useLanguage } from "../language-provider";
import { FilmTrigger, Mark, PlayIcon } from "../directors-cut/shared";

const selection: MediaAsset = {
  src: "/media/bildefelt/selection.mp4", mobileSrc: "/media/bildefelt/selection-mobile.mp4",
  poster: "/media/bildefelt/selection.webp", mobilePoster: "/media/bildefelt/selection-mobile.webp",
  aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%", alt: "35MM", status: "final",
};

export function HeroMedia({ id, active = true, className = "", position }: { id: string; active?: boolean; className?: string; position?: string }) {
  const base = id === "selection" ? selection : originalFilm(id).media;
  // Hero frames use the original image area; archive mobile files include encoded letterboxing.
  const media = useMemo(() => ({ ...base, mobileSrc: base.src, mobilePoster: base.poster,
    ...(position ? { position, mobilePosition: position } : {}) }), [base, position]);
  return <MotionMedia media={media} active={active} priority={active} className={`hx-media ${className}`} sizes="(max-width:700px) 100vw, 85vw" />;
}
export function HeroMark({ className = "" }: { className?: string }) {
  return <Mark className={`hx-mark ${className}`} />;
}
export function HeroPlay({ id, children, className = "" }: { id: string; children?: ReactNode; className?: string }) {
  const { t } = useLanguage();
  const title = id === "selection" ? t("35mm selection", "35mm-utvalg") : displayFilmTitle(id);
  return <FilmTrigger id={id} label={`${t("Watch film", "Se filmen")}: ${title}`} className={`hx-play ${className}`}>{children ?? <><span>{t("Watch film", "Se filmen")}</span><PlayIcon /></>}</FilmTrigger>;
}
export function HeroArrow({ direction = "right" }: { direction?: "right" | "down" }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={direction === "down" ? { transform: "rotate(90deg)" } : undefined}><path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.3" /></svg>;
}
