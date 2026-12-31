"use client";

import Link from "next/link";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { useLanguage } from "../language-provider";
import { PauseGlyph, PlayDisc, PlayGlyph, SoundGlyph } from "./play-glyph";
import "./screening.css";

type NativeVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean };
type NativeDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void; webkitFullscreenEnabled?: boolean };
type NativeElement = HTMLElement & { webkitRequestFullscreen?: () => void };
type Orientation = ScreenOrientation & { lock?: (orientation: "landscape" | "portrait") => Promise<void>; unlock?: () => void };

export type ScreeningFilm = {
  id: string;
  title: string;
  /** Category and runtime, one line under the title. */
  meta?: string;
  /** Small print under that line. */
  note?: string;
  src: string;
  mobileSrc?: string;
  poster?: string;
  /** Picture width over height. */
  ratio: number;
  silent?: boolean;
  captions?: { src: string; language: string; label: string };
  projectHref?: string;
  /** The enquiry this film leads to, offered when it ends. */
  askHref?: string;
};
export type ScreeningNext = { title: string; poster?: string; meta?: string };
export type ScreeningOptions = { autoplay?: boolean; start?: number; from?: DOMRect | null };
export type ScreeningHandle = { open: (film: ScreeningFilm, options?: ScreeningOptions) => void; close: () => void };
type Status = "loading" | "playing" | "paused" | "ended" | "error";

const HIDE_AFTER = 2600;
const pad = (value: number) => String(value).padStart(2, "0");
function clock(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = s % 60;
  return h ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}
function storedVolume() {
  try { const value = Number(localStorage.getItem("35mm:volume")); return value > 0 && value <= 1 ? value : 1; } catch { return 1; }
}
function storeVolume(value: number) {
  try { if (value > 0) localStorage.setItem("35mm:volume", String(value)); } catch { /* Volume still works for this visit. */ }
}

/** Captions follow the CC button; a newly loaded film takes the visitor's last choice. */
function showCaptions(element: HTMLVideoElement | null, on: boolean) {
  const tracks = element?.textTracks;
  if (tracks && tracks.length) tracks[0].mode = on ? "showing" : "hidden";
}

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;
}
function Skip({ forward }: { forward: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d={forward ? "M18.6 8.4A8 8 0 1 0 20 12.9" : "M5.4 8.4A8 8 0 1 1 4 12.9"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d={forward ? "M19.4 3.9v4.8h-4.8" : "M4.6 3.9v4.8h4.8"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <text x="12" y="15.6" textAnchor="middle" fontSize="7.4" fontWeight="600" fill="currentColor" fontFamily="system-ui, sans-serif">10</text>
  </svg>;
}
const CLOSE = "m6 6 12 12M18 6 6 18";
const ENTER = "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5";
const EXIT = "M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5";
const REPLAY = "M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4 3.5V8h4.5";
const ARROW = "M6 18 18 6M8 6h10v10";

/**
 * The screening: every full film on the site plays here. Sound is on from the press that opens it; fullscreen puts the
 * picture itself on the whole screen (the phone turns to the film's orientation where the browser allows it, and an
 * iPhone uses its own player). Portrait phones keep the controls under the picture; wide screens and fullscreen lay them
 * over it and let them fade while the film plays.
 */
export function Screening({ ref, next, onClose, onNext, onFullscreenChange, label }: {
  ref?: Ref<ScreeningHandle>;
  next?: ScreeningNext | null;
  onClose?: () => void;
  onNext?: () => void;
  onFullscreenChange?: (fullscreen: boolean) => void;
  label?: string;
}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<NativeVideo>(null);
  const scrub = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const elapsed = useRef<HTMLSpanElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const session = useRef(0);
  const dragging = useRef(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTap = useRef<{ at: number; x: number } | null>(null);
  const fullscreenExitAt = useRef(0);
  const [film, setFilm] = useState<ScreeningFilm | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [waiting, setWaiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [layout, setLayout] = useState<"bars" | "overlay">("overlay");
  const [chrome, setChrome] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [seekHint, setSeekHint] = useState<{ forward: boolean; key: number } | null>(null);
  const [duration, setDuration] = useState(0);
  const mainButton = useRef<HTMLButtonElement>(null);
  const lastPointer = useRef("mouse");
  // Handlers passed in by the page change identity every render; the listeners below read the latest one.
  const callbacks = useRef({ onClose, onNext, onFullscreenChange });
  useEffect(() => { callbacks.current = { onClose, onNext, onFullscreenChange }; });
  const view = useRef({ layout, fullscreen, chrome });
  useEffect(() => { view.current = { layout, fullscreen, chrome }; });

  /** Progress, buffer and clock follow the picture without re-rendering the player. */
  const paint = useCallback(() => {
    const player = video.current; const bar = scrub.current;
    if (!player || !bar) return;
    const total = Number.isFinite(player.duration) ? player.duration : 0;
    const time = dragging.current ? Number(bar.dataset.time || player.currentTime) : player.currentTime;
    let buffered = 0;
    for (let index = 0; index < player.buffered.length; index++) if (player.buffered.start(index) <= player.currentTime + .5) buffered = Math.max(buffered, player.buffered.end(index));
    if (!dragging.current) bar.style.setProperty("--played", total ? String(Math.min(1, time / total)) : "0");
    bar.style.setProperty("--buffered", total ? String(Math.min(1, buffered / total)) : "0");
    if (elapsed.current) elapsed.current.textContent = clock(time);
    if (left.current) left.current.textContent = total ? `-${clock(total - time)}` : "-0:00";
    bar.setAttribute("aria-valuenow", String(Math.round(time)));
    bar.setAttribute("aria-valuetext", `${clock(time)} / ${clock(total)}`);
  }, []);

  useEffect(() => {
    if (status !== "playing") { paint(); return; }
    let frame = 0;
    const tick = () => { paint(); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, paint]);

  /** Show the controls; over a playing picture they fade again after a moment of stillness. */
  const wake = useCallback((delay = HIDE_AFTER) => {
    setChrome(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      const player = video.current;
      if (player && !player.paused && !dragging.current) setChrome(false);
    }, delay);
  }, []);

  const say = useCallback((message: string) => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3800);
  }, []);

  const play = useCallback((id = session.current) => {
    const player = video.current; if (!player) return;
    if (player.ended) player.currentTime = 0;
    player.play()?.catch((error: DOMException) => {
      if (session.current !== id || !dialog.current?.open) return;
      if (error?.name === "NotAllowedError" && !player.muted) {
        // This browser will not start sound here: start the picture silently and offer the sound as one tap.
        player.muted = true; setSoundBlocked(true);
        player.play()?.catch(() => { if (session.current === id) setStatus("paused"); });
      } else if (error?.name !== "AbortError") setStatus("paused");
    });
  }, []);

  const soundBlockedRef = useRef(false);
  useEffect(() => { soundBlockedRef.current = soundBlocked; }, [soundBlocked]);
  /** A press on play (a user gesture) always brings the sound with it. */
  const toggle = useCallback(() => {
    const player = video.current; if (!player || !player.hasAttribute("src")) return;
    if (player.paused || player.ended) {
      if (player.muted && soundBlockedRef.current) { player.muted = false; setSoundBlocked(false); }
      play();
    } else player.pause();
  }, [play]);

  const seekTo = useCallback((time: number) => {
    const player = video.current;
    if (!player || !Number.isFinite(player.duration) || player.duration <= 0) return;
    player.currentTime = Math.max(0, Math.min(player.duration - .05, time));
    paint();
  }, [paint]);
  const skip = useCallback((delta: number) => { const player = video.current; if (player) seekTo(player.currentTime + delta); }, [seekTo]);

  const toggleMute = useCallback(() => {
    const player = video.current; if (!player) return;
    if (player.muted || player.volume === 0) { player.muted = false; if (player.volume === 0) player.volume = storedVolume(); setSoundBlocked(false); }
    else player.muted = true;
  }, []);

  const exitFullscreen = useCallback(() => {
    const native = document as NativeDocument; const player = video.current;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else if (native.webkitFullscreenElement) native.webkitExitFullscreen?.();
    if (player?.webkitDisplayingFullscreen) { try { player.webkitExitFullscreen?.(); } catch { /* Native fullscreen may already have ended. */ } }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const native = document as NativeDocument; const element = stage.current as NativeElement | null; const player = video.current;
    if (!element || !player) return;
    if (document.fullscreenElement || native.webkitFullscreenElement || player.webkitDisplayingFullscreen) { exitFullscreen(); return; }
    // The picture and its own controls take the screen, nothing of the page around it.
    if (document.fullscreenEnabled && element.requestFullscreen) {
      try {
        await element.requestFullscreen({ navigationUI: "hide" });
        const orientation = screen.orientation as Orientation | undefined;
        if (orientation?.lock && window.matchMedia("(pointer: coarse)").matches) await orientation.lock((film?.ratio ?? 1.78) >= 1 ? "landscape" : "portrait").catch(() => {});
        return;
      } catch { /* Fall through to the prefixed and native paths. */ }
    }
    if (native.webkitFullscreenEnabled && element.webkitRequestFullscreen) { element.webkitRequestFullscreen(); return; }
    // iPhone: only the video element can go fullscreen, in the system player.
    if (player.webkitEnterFullscreen) {
      if (player.readyState < 1) { say(t("One moment, the film is loading.", "Et øyeblikk, filmen lastes.")); return; }
      try { player.webkitEnterFullscreen(); return; } catch { /* Reported below. */ }
    }
    say(t("Fullscreen isn't available in this browser. The film keeps playing here.", "Fullskjerm er ikke tilgjengelig i denne nettleseren. Filmen spilles her."));
  }, [exitFullscreen, film, say, t]);

  /** Stops the film and closes the screening. Only the visitor's own close tells the page. */
  const teardown = useCallback(() => {
    session.current += 1;
    clearTimeout(hideTimer.current); clearTimeout(tapTimer.current);
    exitFullscreen();
    const player = video.current;
    if (player) { player.pause(); player.removeAttribute("src"); player.load(); }
    if (dialog.current?.open) dialog.current.close();
    setFilm(null); setStatus("loading"); setSoundBlocked(false); setNotice(null); setSeekHint(null);
  }, [exitFullscreen]);
  const requestClose = useCallback(() => { teardown(); callbacks.current.onClose?.(); }, [teardown]);

  const open = useCallback((chosen: ScreeningFilm, options: ScreeningOptions = {}) => {
    const modal = dialog.current; const player = video.current;
    if (!modal || !player) return;
    const id = ++session.current;
    if (!modal.open) modal.showModal();
    // Keyboard focus starts on play/pause, so Space pauses the film rather than pressing close.
    mainButton.current?.focus({ preventScroll: true });
    setFilm(chosen); setDuration(0); setStatus(options.autoplay ? "loading" : "paused"); setWaiting(false); setSoundBlocked(false); setNotice(null); setSeekHint(null); setChrome(true);
    // Everything up to play() runs inside the press that opened the film, so the browser lets the sound through.
    player.poster = chosen.poster ?? "";
    player.src = window.matchMedia("(max-width: 700px)").matches && chosen.mobileSrc ? chosen.mobileSrc : chosen.src;
    player.volume = storedVolume();
    player.muted = false;
    player.load();
    if (options.start && options.start > 0) {
      const start = options.start;
      player.addEventListener("loadedmetadata", () => { if (session.current === id) player.currentTime = Math.min(start, Math.max(0, player.duration - 1)); }, { once: true });
    }
    if (options.autoplay) play(id);
    const from = options.from;
    if (from && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const top = Math.max(0, Math.min(innerHeight - 1, from.top)), right = Math.max(0, innerWidth - Math.min(innerWidth, from.right));
      const bottom = Math.max(0, innerHeight - Math.min(innerHeight, from.bottom)), leftEdge = Math.max(0, Math.min(innerWidth - 1, from.left));
      requestAnimationFrame(() => {
        const surface = stage.current; if (!surface || session.current !== id) return;
        surface.getAnimations().forEach(animation => animation.cancel());
        surface.animate([{ clipPath: `inset(${top}px ${right}px ${bottom}px ${leftEdge}px)` }, { clipPath: "inset(0px 0px 0px 0px)" }], { duration: 640, easing: "cubic-bezier(.16,1,.3,1)" });
      });
    }
    // The first look at the controls lasts a little longer than later ones.
    wake(4200);
  }, [play, wake]);

  useImperativeHandle(ref, () => ({ open, close: teardown }), [open, teardown]);

  // Fullscreen, hidden tabs and leaving the page.
  useEffect(() => {
    const native = document as NativeDocument; const player = video.current; const surface = stage.current;
    const changed = () => {
      const element = document.fullscreenElement ?? native.webkitFullscreenElement ?? null;
      const full = Boolean(element && (element === surface || element === player));
      setFullscreen(full); callbacks.current.onFullscreenChange?.(full);
      if (!full) { fullscreenExitAt.current = performance.now(); try { (screen.orientation as Orientation | undefined)?.unlock?.(); } catch { /* Not locked. */ } }
    };
    const began = () => { setFullscreen(true); callbacks.current.onFullscreenChange?.(true); };
    const ended = () => { setFullscreen(false); fullscreenExitAt.current = performance.now(); callbacks.current.onFullscreenChange?.(false); };
    const hidden = () => { if (document.hidden) video.current?.pause(); };
    document.addEventListener("fullscreenchange", changed); document.addEventListener("webkitfullscreenchange", changed);
    player?.addEventListener("webkitbeginfullscreen", began); player?.addEventListener("webkitendfullscreen", ended);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("fullscreenchange", changed); document.removeEventListener("webkitfullscreenchange", changed);
      player?.removeEventListener("webkitbeginfullscreen", began); player?.removeEventListener("webkitendfullscreen", ended);
      document.removeEventListener("visibilitychange", hidden);
      clearTimeout(hideTimer.current); clearTimeout(tapTimer.current); clearTimeout(noticeTimer.current);
      if (document.fullscreenElement && (document.fullscreenElement === surface || document.fullscreenElement === player)) void document.exitFullscreen().catch(() => {});
      if (player) { player.pause(); player.removeAttribute("src"); player.load(); }
    };
  }, []);

  // Controls sit under the picture when the screen has room for both; otherwise they lie over it.
  useEffect(() => {
    const element = stage.current; if (!element || !film) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const reserve = width < 700 ? 262 : 218;
      setLayout(!fullscreen && width / film.ratio + reserve <= height ? "bars" : "overlay");
    };
    measure();
    const observer = new ResizeObserver(measure); observer.observe(element);
    return () => observer.disconnect();
  }, [film, fullscreen]);

  const applyCaptions = useCallback((on: boolean) => showCaptions(video.current, on), []);

  function fraction(clientX: number) {
    const rect = scrub.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }
  function scrubTo(clientX: number) {
    const player = video.current; const bar = scrub.current;
    if (!player || !bar || !Number.isFinite(player.duration)) return;
    const f = fraction(clientX); const time = f * player.duration;
    bar.style.setProperty("--played", String(f)); bar.style.setProperty("--tip", String(f)); bar.dataset.time = String(time);
    if (tip.current) tip.current.textContent = clock(time);
    if (elapsed.current) elapsed.current.textContent = clock(time);
    if (typeof player.fastSeek === "function") player.fastSeek(time); else player.currentTime = time;
  }
  function scrubDown(event: ReactPointerEvent<HTMLDivElement>) {
    const player = video.current;
    if (!player || !Number.isFinite(player.duration) || event.button > 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true; event.currentTarget.dataset.dragging = "true";
    scrubTo(event.clientX); wake();
  }
  function scrubMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragging.current) { scrubTo(event.clientX); return; }
    const player = video.current;
    if (event.pointerType !== "mouse" || !player || !Number.isFinite(player.duration)) return;
    const f = fraction(event.clientX);
    scrub.current?.style.setProperty("--tip", String(f));
    if (tip.current) tip.current.textContent = clock(f * player.duration);
  }
  function scrubUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    dragging.current = false; delete event.currentTarget.dataset.dragging;
    const player = video.current; const time = Number(event.currentTarget.dataset.time);
    if (player && Number.isFinite(time)) player.currentTime = time;
    paint(); wake();
  }
  function scrubKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    const player = video.current; if (!player || !Number.isFinite(player.duration)) return;
    const steps: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: player.duration / 10, PageDown: -player.duration / 10 };
    if (event.key in steps) skip(steps[event.key]);
    else if (event.key === "Home") seekTo(0);
    else if (event.key === "End") seekTo(player.duration);
    else return;
    event.preventDefault(); wake();
  }

  /** Touch: double-tap a side to skip ten seconds; a single tap plays and pauses (or shows the controls over the picture). */
  function surfaceUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width; const now = performance.now(); const previous = lastTap.current;
    if (previous && now - previous.at < 320 && (x < .4 || x > .6) && (previous.x < .4) === (x < .4)) {
      clearTimeout(tapTimer.current); lastTap.current = { at: now, x };
      skip(x > .5 ? 10 : -10); setSeekHint({ forward: x > .5, key: now }); wake();
      return;
    }
    lastTap.current = { at: now, x };
    clearTimeout(tapTimer.current);
    const act = () => {
      const { layout: current, fullscreen: full, chrome: shown } = view.current;
      if (current === "overlay" || full) { if (shown && !video.current?.paused) { clearTimeout(hideTimer.current); setChrome(false); } else wake(); }
      else toggle();
    };
    // A tap in the middle has no double meaning, so it answers at once.
    if (x >= .4 && x <= .6) act(); else tapTimer.current = setTimeout(act, 260);
  }

  function keys(event: ReactKeyboardEvent<HTMLDialogElement>) {
    const target = event.target as HTMLElement;
    if (target.closest(".sc-scrub") || target.matches("input, textarea")) return;
    const onControl = target.matches("button, a");
    switch (event.key) {
      case " ": if (onControl) return; event.preventDefault(); toggle(); break;
      case "k": case "K": toggle(); break;
      case "f": case "F": void toggleFullscreen(); break;
      case "m": case "M": toggleMute(); break;
      case "ArrowRight": if (onControl) return; event.preventDefault(); skip(5); break;
      case "ArrowLeft": if (onControl) return; event.preventDefault(); skip(-5); break;
      case "l": case "L": skip(10); break;
      case "j": case "J": skip(-10); break;
      default: return;
    }
    wake();
  }

  const playing = status === "playing";
  const loading = (status === "loading" || waiting) && status !== "error" && status !== "ended";
  const hidden = !chrome && (layout === "overlay" || fullscreen) && playing;
  const titleText = film ? label ?? t(`${film.title} film player`, `Filmspiller: ${film.title}`) : t("Film player", "Filmspiller");
  return <dialog ref={dialog} className="sc" aria-label={titleText} onKeyDown={keys}
    onCancel={event => {
      event.preventDefault();
      if (fullscreen || document.fullscreenElement) { exitFullscreen(); return; }
      // Escape that just left fullscreen should not also close the film.
      if (performance.now() - fullscreenExitAt.current < 350) return;
      requestClose();
    }}>
    <div ref={stage} className="sc-stage" data-layout={fullscreen ? "overlay" : layout} data-chrome={hidden ? "off" : "on"} data-status={status}
      style={{ "--sc-ratio": film?.ratio ?? 16 / 9 } as CSSProperties}
      onPointerMove={event => { if (event.pointerType === "mouse") wake(); }}>
      <div className="sc-top">
        <div className="sc-heading">
          <h2>{film?.title}</h2>
          {film && <p>{film.meta}{film.silent ? <span className="sc-silent">{t("No sound", "Uten lyd")}</span> : null}</p>}
          {film?.note && <small className="sc-note">{film.note}</small>}
        </div>
        <button type="button" className="sc-close" onClick={requestClose} aria-label={t("Close the film", "Lukk filmen")}><Icon d={CLOSE} /></button>
      </div>

      <div className="sc-picture">
        <video ref={video} className="sc-video" playsInline preload="auto" poster={film?.poster} aria-label={film?.title}
          onPlay={() => setStatus("playing")}
          onPlaying={() => { setStatus("playing"); setWaiting(false); }}
          onPause={() => { if (!video.current?.ended) setStatus(value => value === "error" ? value : "paused"); setChrome(true); clearTimeout(hideTimer.current); }}
          onEnded={() => { setStatus("ended"); setChrome(true); clearTimeout(hideTimer.current); }}
          onWaiting={() => setWaiting(true)} onCanPlay={() => setWaiting(false)} onSeeked={() => setWaiting(false)}
          onLoadedMetadata={() => { applyCaptions(captions); paint(); }} onDurationChange={event => { setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0); paint(); }} onTimeUpdate={paint} onProgress={paint}
          onVolumeChange={event => { setMuted(event.currentTarget.muted); setVolume(event.currentTarget.volume); if (!event.currentTarget.muted) storeVolume(event.currentTarget.volume); }}
          onError={() => { if (video.current?.hasAttribute("src")) setStatus("error"); }}>
          {film?.captions && <track kind="captions" src={film.captions.src} srcLang={film.captions.language} label={film.captions.label} default />}
        </video>
        {/* Taps are read from pointer events; a click only counts when it came from a mouse, so a tap never acts twice. */}
        <div className="sc-surface" onPointerDown={event => { lastPointer.current = event.pointerType; }} onPointerUp={surfaceUp}
          onClick={event => { if (lastPointer.current === "mouse" && event.detail < 2) toggle(); }}
          onDoubleClick={() => { if (lastPointer.current === "mouse") void toggleFullscreen(); }} />
        {status !== "playing" && status !== "ended" && status !== "error" && !loading && <button type="button" className="sc-center" onClick={toggle} aria-label={t("Play the film", "Spill filmen")}><PlayDisc size="large" /></button>}
        {loading && <span className="sc-spinner" role="status" aria-label={t("Loading the film", "Laster filmen")} />}
        {seekHint && <span key={seekHint.key} className="sc-seek" data-forward={seekHint.forward} aria-hidden="true"><Skip forward={seekHint.forward} /></span>}
      </div>

      {soundBlocked && muted && <button type="button" className="sc-unmute" onClick={toggleMute}><SoundGlyph muted /><span>{t("Tap for sound", "Trykk for lyd")}</span></button>}

      <div className="sc-controls" onPointerDown={() => wake()}>
        <div className="sc-timeline">
          <span ref={elapsed} className="sc-time">0:00</span>
          <div ref={scrub} className="sc-scrub" role="slider" tabIndex={0} aria-label={t("Position in the film", "Posisjon i filmen")} aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={0}
            onPointerDown={scrubDown} onPointerMove={scrubMove} onPointerUp={scrubUp} onPointerCancel={scrubUp} onKeyDown={scrubKey}>
            <span className="sc-scrub-track"><i className="sc-scrub-buffer" /><i className="sc-scrub-fill" /></span>
            <i className="sc-scrub-thumb" />
            <span ref={tip} className="sc-scrub-tip" aria-hidden="true">0:00</span>
          </div>
          <span ref={left} className="sc-time sc-time-left">-0:00</span>
        </div>
        <div className="sc-buttons">
          <div className="sc-group">
            <button ref={mainButton} type="button" className="sc-btn sc-btn-main" onClick={toggle} aria-label={playing ? t("Pause", "Pause") : t("Play", "Spill av")}>{playing ? <PauseGlyph /> : <PlayGlyph />}</button>
            <button type="button" className="sc-btn" onClick={() => { skip(-10); wake(); }} aria-label={t("Back 10 seconds", "10 sekunder tilbake")}><Skip forward={false} /></button>
            <button type="button" className="sc-btn" onClick={() => { skip(10); wake(); }} aria-label={t("Forward 10 seconds", "10 sekunder frem")}><Skip forward /></button>
          </div>
          <div className="sc-group">
            {film?.silent ? <span className="sc-badge">{t("No sound", "Uten lyd")}</span> : <div className="sc-sound">
              <button type="button" className="sc-btn" onClick={toggleMute} aria-pressed={!muted && volume > 0} aria-label={muted || volume === 0 ? t("Turn sound on", "Slå på lyd") : t("Turn sound off", "Slå av lyd")}><SoundGlyph muted={muted || volume === 0} /></button>
              <input className="sc-volume" type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} aria-label={t("Volume", "Lydnivå")}
                style={{ "--level": muted ? 0 : volume } as CSSProperties}
                onChange={event => { const player = video.current; if (!player) return; const value = Number(event.target.value); player.volume = value; player.muted = value === 0; if (value > 0) setSoundBlocked(false); }} />
            </div>}
            {film?.captions && <button type="button" className="sc-btn sc-cc" onClick={() => { applyCaptions(!captions); setCaptions(!captions); }} aria-pressed={captions} aria-label={t("Captions", "Undertekster")}>CC</button>}
            <button type="button" className="sc-btn" onClick={() => void toggleFullscreen()} aria-pressed={fullscreen} aria-label={fullscreen ? t("Exit fullscreen", "Avslutt fullskjerm") : t("Fullscreen", "Fullskjerm")}><Icon d={fullscreen ? EXIT : ENTER} /></button>
          </div>
        </div>
      </div>

      {film && (film.projectHref || (next && onNext)) && <div className="sc-after">
        {film.projectHref && <Link className="sc-project" href={film.projectHref} prefetch={false}>{t("About the film", "Om filmen")}<Icon d={ARROW} /></Link>}
        {next && onNext && <button type="button" className="sc-next" onClick={() => callbacks.current.onNext?.()}>
          {next.poster && <img src={next.poster} alt="" loading="lazy" decoding="async" />}
          <span><small>{t("Next film", "Neste film")}</small><b>{next.title}</b></span>
        </button>}
      </div>}

      {status === "ended" && film && <div className="sc-end">
        <p className="sc-end-kicker">{film.title}</p>
        <div className="sc-end-actions">
          <button type="button" className="sc-end-replay" onClick={() => { const player = video.current; if (player) { player.currentTime = 0; play(); } }}><Icon d={REPLAY} />{t("Watch again", "Se igjen")}</button>
          {next && onNext && <button type="button" className="sc-end-next" onClick={() => callbacks.current.onNext?.()}>
            {next.poster && <img src={next.poster} alt="" loading="lazy" decoding="async" />}
            <span><small>{t("Next film", "Neste film")}</small><b>{next.title}</b>{next.meta && <em>{next.meta}</em>}</span>
          </button>}
        </div>
        {film.askHref && <div className="sc-end-ask">
          <p>{t("Want something like this?", "Vil dere ha noe lignende?")}</p>
          <Link href={film.askHref} className="sc-end-cta" prefetch={false}>{t("Get a quote", "Få et tilbud")}<Icon d={ARROW} /></Link>
        </div>}
      </div>}

      {status === "error" && <div className="sc-error" role="alert">
        <p>{t("The film could not load.", "Filmen kunne ikke lastes.")}</p>
        <div>{film && <button type="button" onClick={() => open(film, { autoplay: true })}>{t("Try again", "Prøv igjen")}</button>}{film && <a href={film.src}>{t("Open the video file", "Åpne videofilen")}</a>}</div>
      </div>}
      <p className="sc-notice" role="status" aria-live="polite">{notice}</p>
    </div>
  </dialog>;
}
