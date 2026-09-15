"use client";
import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/projects";
import { Play, Close } from "./icons";
import { useMotion } from "./motion-provider";
import { useLanguage } from "./language-provider";
import { localizedText } from "@/lib/language";
export function FilmPlayer({ film, title, study = false }: { film: MediaAsset; title: string; study?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null); const player = useRef<HTMLVideoElement>(null);
  const trigger = useRef<HTMLButtonElement>(null); const oldOverflow = useRef("");
  const [failed, setFailed] = useState(false);
  const { setPlayerOpen } = useMotion();
  const { locale, t } = useLanguage(); const displayTitle = localizedText(title, locale);
  useEffect(() => {
    const modal = dialog.current; const element = player.current;
    return () => {
      element?.pause();
      element?.removeAttribute("src");
      element?.load();
      if (modal?.open) { document.body.style.overflow = oldOverflow.current; setPlayerOpen(false); }
    };
  }, [setPlayerOpen]);
  function open() {
    const element = player.current; if (!element || !film.src) return;
    setFailed(false);
    oldOverflow.current = document.body.style.overflow; document.body.style.overflow = "hidden";
    dialog.current?.showModal(); setPlayerOpen(true);
    element.src = window.matchMedia("(max-width: 700px)").matches && film.mobileSrc ? film.mobileSrc : film.src;
    element.load(); element.play().catch(() => {});
  }
  function restore() {
    const element = player.current;
    element?.pause(); element?.removeAttribute("src"); element?.load();
    setPlayerOpen(false); document.body.style.overflow = oldOverflow.current; trigger.current?.focus();
  }
  return <><button ref={trigger} onClick={open} className="play-film" aria-label={`${study ? t("Play study", "Se filmstudien") : t("Play", "Spill av")}: ${displayTitle}`}><Play /><span>{study ? t("Play study", "Se filmstudien") : t("Play", "Spill av")}</span></button>
    <dialog className="film-dialog" ref={dialog} onClose={restore} aria-label={t(`${displayTitle} film player`, `Filmspiller: ${displayTitle}`)}>
      <div className="film-dialog-bar"><span>{displayTitle}{study && <small>{t("Temporary stock footage / Silent study", "Midlertidige lisensierte opptak / Uten lyd")}</small>}</span><button onClick={() => dialog.current?.close()} autoFocus aria-label={t("Close film", "Lukk filmen")}>{t("Close", "Lukk")} <Close /></button></div>
      <video ref={player} controls playsInline preload="none" poster={film.poster} aria-label={displayTitle} onError={() => setFailed(true)} onCanPlay={() => setFailed(false)}>{film.captions && <track kind="captions" src={film.captions.src} srcLang={film.captions.language} label={film.captions.label} default />}{t("Your browser cannot play this film.", "Nettleseren din kan ikke spille av denne filmen.")}</video>
      {failed && <p role="alert">{t("The film could not load.", "Filmen kunne ikke lastes inn.")} <a href={film.src}>{t("Open the video file", "Åpne videofilen")}</a> {t("or close this player and try again.", "eller lukk spilleren og prøv igjen.")}</p>}
    </dialog>
  </>;
}
