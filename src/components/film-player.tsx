"use client";
import { useEffect, useRef } from "react";
import type { MediaAsset } from "@/lib/projects";
import { useMotion } from "./motion-provider";
import { useLanguage } from "./language-provider";
import { localizedText } from "@/lib/language";
import { PlayGlyph, SoundGlyph } from "./player/play-glyph";
import { Screening, type ScreeningHandle } from "./player/screening";

/** A play button and the site's screening, for pages outside the directors-cut shell (the licensed studies). */
export function FilmPlayer({ film, title, study = false, playLabel }: { film: MediaAsset; title: string; study?: boolean; playLabel?: string }) {
  const screening = useRef<ScreeningHandle>(null); const trigger = useRef<HTMLButtonElement>(null);
  const oldOverflow = useRef<string | null>(null);
  const { setPlayerOpen } = useMotion();
  const { locale, t } = useLanguage(); const displayTitle = localizedText(title, locale);
  const label = playLabel ?? (study ? t("Play study", "Se filmstudien") : t("Play", "Spill av"));
  const [width, height] = film.aspectRatio.split("/").map(Number);
  function release() {
    if (oldOverflow.current === null) return;
    document.body.style.overflow = oldOverflow.current; oldOverflow.current = null; setPlayerOpen(false);
  }
  useEffect(() => () => release(), []); // eslint-disable-line react-hooks/exhaustive-deps
  function open() {
    if (!film.src) return;
    if (oldOverflow.current === null) { oldOverflow.current = document.body.style.overflow; document.body.style.overflow = "hidden"; }
    setPlayerOpen(true);
    const from = (trigger.current?.closest(".project-module-player, .project-screen") ?? trigger.current)?.getBoundingClientRect() ?? null;
    screening.current?.open({ id: displayTitle, title: displayTitle, meta: study ? t("Licensed footage · silent study", "Lisensierte opptak · uten lyd") : undefined,
      src: film.src, mobileSrc: film.mobileSrc, poster: film.poster, ratio: width / height || 16 / 9, silent: study, captions: film.captions, askHref: "/contact" }, { autoplay: true, from });
  }
  return <>
    <button ref={trigger} type="button" onClick={open} className="play-film play-trigger" aria-haspopup="dialog" aria-label={`${label}: ${displayTitle}`}>
      <span className="play-pill"><span className="play-pill-disc"><PlayGlyph /></span><span>{label}</span>{!study && <span className="play-pill-meta"><SoundGlyph /></span>}</span>
    </button>
    <Screening ref={screening} onClose={() => { release(); trigger.current?.focus({ preventScroll: true }); }} />
  </>;
}
