"use client";
import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/projects";
import { Play, Close } from "./icons";
import { useMotion } from "./motion-provider";
import { useLanguage } from "./language-provider";
import { localizedText } from "@/lib/language";
type NativeVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean };
export function FilmPlayer({ film, title, study = false, playLabel }: { film: MediaAsset; title: string; study?: boolean; playLabel?: string }) {
  const dialog = useRef<HTMLDialogElement>(null); const player = useRef<NativeVideo>(null);
  const trigger = useRef<HTMLButtonElement>(null); const oldOverflow = useRef<string | null>(null);
  const playbackSession = useRef(0); const fullscreenExitAt = useRef(0);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false); const [fullscreenFailed, setFullscreenFailed] = useState(false);
  const [fullscreenPreparation, setFullscreenPreparation] = useState<"idle" | "loading" | "ready">("idle");
  const { setPlayerOpen } = useMotion();
  const { locale, t } = useLanguage(); const displayTitle = localizedText(title, locale);
  useEffect(() => {
    const element = player.current;
    const stopHiddenPlayback = () => { if (document.hidden) element?.pause(); };
    const fullscreenChanged = () => { if (!document.fullscreenElement) fullscreenExitAt.current = performance.now(); };
    const nativeEnded = () => { fullscreenExitAt.current = performance.now(); };
    document.addEventListener("visibilitychange", stopHiddenPlayback);
    document.addEventListener("fullscreenchange", fullscreenChanged);
    element?.addEventListener("webkitendfullscreen", nativeEnded);
    return () => {
      playbackSession.current += 1;
      document.removeEventListener("visibilitychange", stopHiddenPlayback);
      document.removeEventListener("fullscreenchange", fullscreenChanged);
      element?.removeEventListener("webkitendfullscreen", nativeEnded);
      element?.pause();
      element?.removeAttribute("src");
      element?.load();
      if (oldOverflow.current !== null) { document.body.style.overflow = oldOverflow.current; oldOverflow.current = null; setPlayerOpen(false); }
    };
  }, [setPlayerOpen]);
  function open() {
    const element = player.current; const modal = dialog.current;
    if (!element || !modal || !film.src || modal.open) return;
    const session = ++playbackSession.current;
    setFailed(false); setBlocked(false); setFullscreenFailed(false); setFullscreenPreparation("idle");
    oldOverflow.current = document.body.style.overflow; document.body.style.overflow = "hidden";
    modal.showModal(); setPlayerOpen(true);
    element.src = window.matchMedia("(max-width: 700px)").matches && film.mobileSrc ? film.mobileSrc : film.src;
    element.muted = true; element.load(); element.play().catch(() => { if (playbackSession.current === session && modal.open) setBlocked(true); });
  }
  function restore() {
    playbackSession.current += 1;
    const element = player.current;
    if (document.fullscreenElement === element) void document.exitFullscreen().catch(() => {});
    if (element?.webkitDisplayingFullscreen) { try { element.webkitExitFullscreen?.(); } catch { /* Native playback may already have closed. */ } }
    element?.pause(); element?.removeAttribute("src"); element?.load();
    if (oldOverflow.current !== null) { document.body.style.overflow = oldOverflow.current; oldOverflow.current = null; setPlayerOpen(false); trigger.current?.focus({ preventScroll: true }); }
  }
  async function fullscreen() {
    const element = player.current; if (!element) return;
    setFullscreenFailed(false); setFullscreenPreparation("idle");
    try {
      if (document.fullscreenElement === element) { await document.exitFullscreen(); return; }
      if (element.webkitDisplayingFullscreen) { element.webkitExitFullscreen?.(); return; }
      // Only the video enters fullscreen; no site or dialog chrome accompanies it.
      if (document.fullscreenEnabled !== false && element.requestFullscreen) {
        try { await element.requestFullscreen({ navigationUI: "hide" }); return; } catch { /* Safari may only offer native video fullscreen. */ }
      }
      if (element.webkitEnterFullscreen) {
        if (element.readyState < 1) { setFullscreenPreparation("loading"); return; }
        element.webkitEnterFullscreen(); return;
      }
      setFullscreenFailed(true);
    } catch { setFullscreenFailed(true); }
  }
  return <><button ref={trigger} type="button" onClick={open} className="play-film" aria-haspopup="dialog" aria-label={`${playLabel ?? (study ? t("Play study", "Se filmstudien") : t("Play", "Spill av"))}: ${displayTitle}`}><Play /><span>{playLabel ?? (study ? t("Play study", "Se filmstudien") : t("Play", "Spill av"))}</span></button>
    <dialog className="film-dialog" ref={dialog} onClose={restore} onCancel={event => {
      if (document.fullscreenElement === player.current || player.current?.webkitDisplayingFullscreen) { event.preventDefault(); void fullscreen(); }
      else if (performance.now() - fullscreenExitAt.current < 300) event.preventDefault();
    }} aria-label={t(`${displayTitle} film player`, `Filmspiller: ${displayTitle}`)}>
      <div className="film-dialog-bar"><span>{displayTitle}{study && <small>{t("Temporary stock footage / Silent study", "Midlertidige lisensierte opptak / Uten lyd")}</small>}</span><div className="film-dialog-actions"><button type="button" onClick={() => void fullscreen()} disabled={fullscreenPreparation === "loading"}>{t("Fullscreen", "Fullskjerm")}</button><button type="button" onClick={() => dialog.current?.close()} autoFocus aria-label={t("Close film", "Lukk filmen")}>{t("Close", "Lukk")} <Close /></button></div></div>
      <video ref={player} controls playsInline preload="none" poster={film.poster} aria-label={displayTitle} onError={() => { if (player.current?.hasAttribute("src")) { setFailed(true); setFullscreenPreparation("idle"); } }} onPlaying={() => setBlocked(false)} onCanPlay={() => setFailed(false)} onLoadedMetadata={() => setFullscreenPreparation(value => value === "loading" ? "ready" : value)}>{film.captions && <track kind="captions" src={film.captions.src} srcLang={film.captions.language} label={film.captions.label} default />}{t("Your browser cannot play this film.", "Nettleseren din kan ikke spille av denne filmen.")}</video>
      {blocked && !failed && <p role="status">{t("Use the video controls to start playback. Sound starts muted.", "Start filmen med avspillingskontrollene. Lyden er av ved start.")}</p>}
      {fullscreenPreparation !== "idle" && <p role="status">{fullscreenPreparation === "loading" ? t("Preparing the video for fullscreen…", "Klargjør videoen for fullskjerm…") : t("The video is ready. Press Fullscreen again.", "Videoen er klar. Trykk Fullskjerm igjen.")}</p>}
      {fullscreenFailed && <p role="status">{t("Fullscreen is unavailable here. The film is still playable in this window.", "Fullskjerm er ikke tilgjengelig her. Du kan se filmen i dette vinduet.")}</p>}
      {failed && <p role="alert">{t("The film could not load.", "Filmen kunne ikke lastes inn.")} <a href={film.src}>{t("Open the video file", "Åpne videofilen")}</a> {t("or close this player and try again.", "eller lukk spilleren og prøv igjen.")}</p>}
    </dialog>
  </>;
}
