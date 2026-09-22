"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { originalFilm, originalFilms, type OriginalFilm } from "@/lib/original-films";
import { contactEmail } from "@/lib/site";
import { MotionMedia } from "../motion-media";
import { MotionToggle, MotionPreference, useMotion } from "../motion-provider";
import { LanguageSwitch, useLanguage } from "../language-provider";
import type { MediaAsset } from "@/lib/projects";

const Viewing = createContext<(id: string, element: HTMLElement, fullscreen?: boolean) => void>(() => {});
type NativeVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean };
type NativeDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => Promise<void> };
export function FullscreenTrigger({ id }: { id: string }) {
  const open = useContext(Viewing); const { t } = useLanguage();
  return <button type="button" aria-label={t("Open video in fullscreen", "Åpne video i fullskjerm")} onClick={event => {
    // Native-only Safari can retain the already-loaded picture and the user's gesture.
    const inline = event.currentTarget.closest(".bf-projection")?.querySelector("video") as NativeVideo | null;
    if (!document.fullscreenEnabled && inline?.webkitEnterFullscreen && inline.readyState >= 1) {
      try { inline.webkitEnterFullscreen(); return; } catch { /* Continue through the explicit player. */ }
    }
    open(id, event.currentTarget, true);
  }}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" stroke="currentColor" strokeWidth="1.5" /></svg></button>;
}
export function Mark({ className = "" }: { className?: string }) {
  // Supplied master paths, never a typographic reconstruction.
  return <img className={`dc-mark ${className}`} src="/brand/35mm.svg" alt="35MM" width="3092" height="1330" />;
}
export function PlayIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 4 12 8-12 8V4Z" stroke="currentColor" strokeWidth="1.4" /></svg>; }
function CloseIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.5" /></svg>; }
export function FilmTrigger({ id, children, className = "", label, href }: { id: string; children?: ReactNode; className?: string; label?: string; href?: string }) {
  const open = useContext(Viewing); const { t } = useLanguage();
  return <a aria-label={label} aria-haspopup="dialog" className={`dc-film-trigger ${className}`} href={href || (id === "selection" ? "/media/bildefelt/selection.mp4" : id === "reel" ? "/media/directors-cut/monument.mp4" : `/work/${id}`)} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); open(id, event.currentTarget); }}>{children || <><PlayIcon /><span>{id === "selection" ? t("Watch video", "Se video") : t("Watch film", "Se filmen")}</span></>}</a>;
}
export function Work({ id, className = "", large = false }: { id: string; className?: string; large?: boolean }) {
  const film = originalFilm(id); const { t } = useLanguage();
  return <article className={`dc-work ${large ? "dc-work-large" : ""} ${className}`} style={{ "--work-ratio": film.ratio } as CSSProperties}>
    <FilmTrigger id={id} className="dc-work-image"><MotionMedia media={film.media} /><span className="dc-work-watch"><PlayIcon />{t("Watch film", "Se filmen")}</span></FilmTrigger>
    <div className="dc-work-caption"><div><Link href={`/work/${id}`}><h3>{film.title}</h3></Link><p>{t(film.category, film.categoryNb)}</p></div><span>{film.duration}</span></div>
  </article>;
}
export function Reel({ kind = "monument", className = "", mobilePortrait = false, active = true }: { kind?: "monument" | "sequence"; className?: string; mobilePortrait?: boolean; active?: boolean }) {
  const media: MediaAsset = { src: `/media/directors-cut/${kind}.mp4`, poster: `/media/directors-cut/${kind}.webp`, ...(mobilePortrait ? { mobileSrc: "/media/directors-cut/mobile-sequence.mp4", mobilePoster: "/media/directors-cut/mobile-sequence.webp" } : {}), aspectRatio: "16 / 9", position: "50% 50%", mobilePosition: "50% 50%", alt: "35MM", status: "final" };
  return <MotionMedia media={media} className={`dc-reel ${className}`} priority active={active} />;
}

export function Offer({ className = "" }: { className?: string }) {
  const { t } = useLanguage(); const [selected, setSelected] = useState(0);
  const options = [
    { title: t("A film to build around.", "En film å bygge rundt."), body: t("A launch, a product, a track. We develop the idea, produce the film and shape the final edit around what you want to put into the world.", "En lansering, et produkt, en låt. Vi utvikler ideen, produserer filmen og former den ferdige klippen rundt det du vil ut med."), id: "ilden", type: "Film production", action: t("Talk about a film", "Snakk med oss om en film") },
    { title: t("A campaign in motion.", "En kampanje i bevegelse."), body: t("One clear expression, considered for the places it will appear. We plan production and versions together, from the main film to shorter content.", "Ett tydelig uttrykk, tenkt for flatene det skal møte. Vi planlegger produksjon og versjoner sammen, fra hovedfilm til kortere innhold."), id: "the-team", type: "Campaign delivery", action: t("Talk about a campaign", "Snakk med oss om en kampanje") },
    { title: t("More to show. More often.", "Mer å vise. Oftere."), body: t("Films, reels and new edits for a brand with more to say. We agree on the content and rhythm together, so each production has a clear purpose.", "Filmer, reels og nye klipp for en merkevare som har mer å fortelle. Vi finner innholdet og rytmen sammen, så hver produksjon får en tydelig oppgave."), id: "texyy", type: "Ongoing content", action: t("Talk about ongoing content", "Snakk med oss om løpende innhold") },
  ]; const option = options[selected];
  return <section id="approach" className={`dc-offer ${className}`}>
    <div className="dc-offer-intro"><h2>{t("What do you want to put in motion?", "Hva vil du sette i bevegelse?")}</h2><p>{t("Creative development, production and post. Brought together around your next release.", "Idéutvikling, produksjon og etterarbeid. Samlet rundt det du skal ut med.")}</p></div>
    <div className="dc-offer-options" role="tablist" aria-label={t("Ways to collaborate", "Samarbeidsformer")}>{options.map((item, index) => <button key={item.id} id={`offer-tab-${index}`} role="tab" aria-selected={index === selected} aria-controls="offer-panel" onClick={() => setSelected(index)} onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (selected + (event.key === "ArrowRight" ? 1 : 2)) % 3; setSelected(next); document.getElementById(`offer-tab-${next}`)?.focus(); } }} tabIndex={index === selected ? 0 : -1}>{t(["Film", "Campaign", "Content"][index], ["Film", "Kampanje", "Innhold"][index])}</button>)}</div>
    <div className="dc-offer-scene" id="offer-panel" role="tabpanel" aria-labelledby={`offer-tab-${selected}`}><div className="dc-offer-visual" key={option.id}><Work id={option.id} /></div><div className="dc-offer-copy"><h3>{option.title}</h3><p>{option.body}</p><Link href={`/contact?type=${encodeURIComponent(option.type)}`}>{option.action}<span aria-hidden="true"> ↗</span></Link><small>{t("The film shown is a work example, not a package of deliverables.", "Filmen er et arbeidseksempel, ikke en leveransepakke.")}</small></div></div>
  </section>;
}
export function Contact({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  return <footer className={`dc-contact ${className}`} id="contact"><div className="dc-contact-frame"><p>{t("A first thought is enough to start.", "En første tanke er nok til å starte.")}</p><h2>{t("Your next", "Ditt neste")}<br />{t("frame.", "bilde.")}</h2><div className="dc-contact-actions"><a href={`mailto:${contactEmail}`}>{contactEmail}</a><Link href="/contact">{t("Tell us about it", "Fortell oss om det")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M4 4h16v16" /></svg></Link></div><p className="dc-contact-explain">{t("A film, a campaign or content over time. Bring us the brief, the question or the idea you have not quite worked out yet.", "En film, en kampanje eller innhold over tid. Kom med briefen, spørsmålet eller ideen du ikke helt har landet ennå.")}</p></div><div className="dc-footer-base"><Link href="/" aria-label={t("35MM home", "35MM forside")}><Mark /></Link><span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span><Link href="/work">{t("All work", "Alle arbeider")}</Link><LanguageSwitch /></div></footer>;
}

function time(seconds: number) { const n = Number.isFinite(seconds) ? Math.max(0, seconds) : 0; return `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`; }
export function DirectorsShell({ concept, children, baseHref = "", navigation, projectBaseHref = "/work" }: { concept: string; children: ReactNode; baseHref?: string; navigation?: ReactNode; projectBaseHref?: string }) {
  const { t } = useLanguage(); const { setPlayerOpen, reduced, paused } = useMotion();
  const bildefelt = concept.includes("bf-site");
  const focusedDepth = concept.includes("fc-dybde") || bildefelt;
  const quietMotion = reduced || (focusedDepth && paused);
  const [compactNav, setCompactNav] = useState(false);
  useEffect(() => {
    if ((concept !== "frame" && !concept.startsWith("second")) || baseHref) return;
    const update = () => setCompactNav(window.scrollY > window.innerHeight * .9);
    update(); window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [concept, baseHref]);
  const playerView = useRef<HTMLDivElement>(null); const menu = useRef<HTMLDialogElement>(null); const dialog = useRef<HTMLDialogElement>(null); const video = useRef<HTMLVideoElement>(null); const menuButton = useRef<HTMLButtonElement>(null); const returnFocus = useRef<HTMLElement | null>(null);
  const menuDestination = useRef<string | null>(null);
  const playbackSession = useRef(0);
  const playerScroll = useRef<{ x: number; y: number; pathname: string } | null>(null);
  const scrollRestoreFrame = useRef<number | null>(null);
  const fullscreenExitAt = useRef(0);
  const [fullscreenPreparation, setFullscreenPreparation] = useState<"idle" | "loading" | "ready">("idle");
  const menuClosing = useRef(false);
  const pushed = useRef(false); const lock = useRef<string | null>(null); const [active, setActive] = useState<string | null>(null); const [menuOpen, setMenuOpen] = useState(false);
  const [state, setState] = useState("idle"); const [isPlaying, setIsPlaying] = useState(false); const [duration, setDuration] = useState(0); const [position, setPosition] = useState(0); const [muted, setMuted] = useState(false); const [volume, setVolume] = useState(1); const [fullscreenFailed, setFullscreenFailed] = useState(false); const [isFullscreen, setIsFullscreen] = useState(false);
  const film: OriginalFilm | undefined = originalFilms.find(item => item.id === active);
  const selection = active === "selection";
  const silent = selection || active === "reel" || film?.silent === true;
  const source = selection ? "/media/bildefelt/selection.mp4" : active === "reel" ? "/media/directors-cut/monument.mp4" : film?.film.src;
  const title = selection ? t("35MM / A selection of our work", "35MM / Et utvalg av arbeidene") : active === "reel" ? t("35MM / Selected moments", "35MM / Utvalgte øyeblikk") : film?.title || "35MM";
  function suspend() { if (lock.current === null) { lock.current = document.body.style.overflow; document.body.style.overflow = "hidden"; } setPlayerOpen(true); }
  function release() { if (lock.current !== null) { document.body.style.overflow = lock.current; lock.current = null; } setPlayerOpen(false); }
  function capturePlayerScroll() {
    if (scrollRestoreFrame.current !== null) { cancelAnimationFrame(scrollRestoreFrame.current); scrollRestoreFrame.current = null; }
    if (!playerScroll.current) playerScroll.current = { x: window.scrollX, y: window.scrollY, pathname: location.pathname };
  }
  function restorePlayerScroll(saved = playerScroll.current) {
    if (!saved) return;
    if (scrollRestoreFrame.current !== null) cancelAnimationFrame(scrollRestoreFrame.current);
    const restore = () => {
      if (location.pathname === saved.pathname) window.scrollTo({ left: saved.x, top: saved.y, behavior: "instant" });
    };
    restore();
    // Fullscreen resizes the viewport; history also restores scroll after popstate.
    // Repeat after layout settles, without touching the player's own scroll or time.
    scrollRestoreFrame.current = requestAnimationFrame(() => {
      restore();
      scrollRestoreFrame.current = requestAnimationFrame(() => { restore(); scrollRestoreFrame.current = null; });
    });
  }
  function closeMenu(animate = false) {
    const element = menu.current; if (!element?.open || menuClosing.current) return;
    const finish = () => { element.close(); menuClosing.current = false; setMenuOpen(false); if (!dialog.current?.open) release(); };
    element.getAnimations().forEach(animation => animation.cancel());
    if (animate && bildefelt && !quietMotion) { menuClosing.current = true; element.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }], { duration: 180, easing: "cubic-bezier(.4,0,1,1)" }).finished.then(finish, finish); }
    else finish();
  }
  function loadFilm(id: string, autoplay: boolean) {
    const chosen = originalFilms.find(item => item.id === id); if ((!chosen || !chosen.film.src) && id !== "reel" && id !== "selection") return;
    if (!dialog.current?.open) capturePlayerScroll();
    const session = ++playbackSession.current;
    setFullscreenPreparation("idle");
    menu.current?.close(); setMenuOpen(false); setActive(id); setPosition(0); setDuration(0); setState("loading"); setIsPlaying(false); setFullscreenFailed(false); setMuted(true);
    suspend(); if (!dialog.current?.open) dialog.current?.showModal();
    const player = video.current; if (!player) return;
    player.src = id === "selection" ? "/media/bildefelt/selection.mp4" : id === "reel" ? "/media/directors-cut/monument.mp4" : chosen!.film.src!;
    player.muted = true; player.load(); if (autoplay) player.play().catch(() => { if (playbackSession.current === session && dialog.current?.open) setState("blocked"); });
  }
  function open(id: string, trigger: HTMLElement, requestFull = false) {
    if (id !== "reel" && id !== "selection" && !originalFilms.some(item => item.id === id && item.film.src)) return;
    capturePlayerScroll();
    const bounds = (trigger.querySelector(".motion-media,img") || trigger).getBoundingClientRect();
    returnFocus.current = menu.current?.contains(trigger) ? menuButton.current : trigger; const url = new URL(location.href); url.searchParams.set("film", id); history.pushState({ ...history.state, dcFilm: true }, "", url); pushed.current = true; loadFilm(id, true);
    if (requestFull) void fullscreen();
    if (!requestFull && (concept.startsWith("second") || bildefelt) && !quietMotion) {
      const top = Math.max(0, Math.min(innerHeight - 1, bounds.top));
      const right = Math.max(0, innerWidth - Math.min(innerWidth, bounds.right));
      const bottom = Math.max(0, innerHeight - Math.min(innerHeight, bounds.bottom));
      const left = Math.max(0, Math.min(innerWidth - 1, bounds.left));
      requestAnimationFrame(() => {
        const surface = playerView.current; if (!surface || !dialog.current?.open) return;
        surface.getAnimations().forEach(animation => animation.cancel());
        surface.animate([{ clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)` }, { clipPath: "inset(0px 0px 0px 0px)" }], { duration: 720, easing: "cubic-bezier(.16,1,.3,1)" });
      });
    }
  }
  function cleanupPlayer() {
    playbackSession.current += 1;
    if (document.fullscreenElement && (document.fullscreenElement === playerView.current || document.fullscreenElement === video.current)) void document.exitFullscreen().catch(() => {});
    const native = video.current as NativeVideo | null;
    if (native?.webkitDisplayingFullscreen) { try { native.webkitExitFullscreen?.(); } catch { /* Native fullscreen may already have ended. */ } }
    native?.pause(); native?.removeAttribute("src"); native?.load();
    setActive(null); setIsPlaying(false); setIsFullscreen(false); setFullscreenPreparation("idle");
    release(); returnFocus.current?.focus({ preventScroll: true });
    restorePlayerScroll(); playerScroll.current = null;
  }
  function closePlayer() { dialog.current?.close(); cleanupPlayer(); if (pushed.current || history.state?.dcFilm) { pushed.current = false; history.back(); } else { const url = new URL(location.href); url.searchParams.delete("film"); history.replaceState(history.state, "", url); } }
  useEffect(() => {
    const element = video.current; const surface = playerView.current;
    const fullChanged = () => { const current = document.fullscreenElement || (document as NativeDocument).webkitFullscreenElement; const full = Boolean((current && (current === playerView.current || current === element)) || (element as NativeVideo | null)?.webkitDisplayingFullscreen); setIsFullscreen(full); if (!full) { fullscreenExitAt.current = performance.now(); restorePlayerScroll(); } };
    const nativeBegan = () => setIsFullscreen(true);
    const nativeEnded = () => { setIsFullscreen(false); fullscreenExitAt.current = performance.now(); restorePlayerScroll(); };
    const stopHiddenPlayback = () => { if (document.hidden) element?.pause(); };
    const stopPagePlayback = () => element?.pause();
    const sync = () => { pushed.current = Boolean(history.state?.dcFilm); const id = new URL(location.href).searchParams.get("film"); if (id) loadFilm(id, false); else { menu.current?.close(); setMenuOpen(false); dialog.current?.close(); cleanupPlayer(); } };
    const initial = new URL(location.href).searchParams.get("film"); if (initial) queueMicrotask(() => loadFilm(initial, false));
    window.addEventListener("popstate", sync);
    window.addEventListener("pagehide", stopPagePlayback);
    document.addEventListener("visibilitychange", stopHiddenPlayback);
    document.addEventListener("fullscreenchange", fullChanged);
    document.addEventListener("webkitfullscreenchange", fullChanged);
    element?.addEventListener("webkitbeginfullscreen", nativeBegan); element?.addEventListener("webkitendfullscreen", nativeEnded);
    return () => {
      playbackSession.current += 1;
      if (scrollRestoreFrame.current !== null) { cancelAnimationFrame(scrollRestoreFrame.current); scrollRestoreFrame.current = null; }
      playerScroll.current = null;
      window.removeEventListener("popstate", sync); window.removeEventListener("pagehide", stopPagePlayback); document.removeEventListener("visibilitychange", stopHiddenPlayback);
      document.removeEventListener("fullscreenchange", fullChanged); document.removeEventListener("webkitfullscreenchange", fullChanged);
      element?.removeEventListener("webkitbeginfullscreen", nativeBegan); element?.removeEventListener("webkitendfullscreen", nativeEnded);
      if (document.fullscreenElement && (document.fullscreenElement === surface || document.fullscreenElement === element)) void document.exitFullscreen().catch(() => {});
      const native = element as NativeVideo | null;
      if (native?.webkitDisplayingFullscreen) { try { native.webkitExitFullscreen?.(); } catch { /* Native fullscreen may already have ended. */ } }
      element?.pause(); element?.removeAttribute("src"); element?.load();
      if (lock.current !== null) { document.body.style.overflow = lock.current; lock.current = null; }
      setPlayerOpen(false);
    };
    // The listeners intentionally read browser history and refs, not render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function togglePlay() { const player = video.current; if (!player || !dialog.current?.open) return; const session = playbackSession.current; if (player.paused) { if (player.ended) player.currentTime = 0; try { await player.play(); } catch { if (playbackSession.current === session && dialog.current?.open) setState("blocked"); } } else player.pause(); }
  function seek(seconds: number) {
    const player = video.current;
    if (!player || !Number.isFinite(player.duration) || player.duration <= 0 || !Number.isFinite(seconds)) return;
    player.currentTime = Math.min(player.duration, Math.max(0, seconds));
    setPosition(player.currentTime);
  }
  async function fullscreen() {
    const player = video.current as NativeVideo | null; const nativeDocument = document as NativeDocument;
    setFullscreenFailed(false);
    setFullscreenPreparation("idle");
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      if (nativeDocument.webkitFullscreenElement && nativeDocument.webkitExitFullscreen) { await nativeDocument.webkitExitFullscreen(); return; }
      if (player?.webkitDisplayingFullscreen) { player.webkitExitFullscreen?.(); return; }
      playerView.current?.getAnimations().forEach(animation => animation.cancel());
      if (document.fullscreenEnabled !== false && playerView.current?.requestFullscreen) {
        try { await playerView.current.requestFullscreen({ navigationUI: "hide" }); return; } catch { /* Safari may only support native video fullscreen. */ }
      }
      if (player?.webkitEnterFullscreen) {
        if (player.readyState < 1) { setFullscreenPreparation("loading"); return; }
        player.webkitEnterFullscreen(); return;
      }
      setFullscreenFailed(true);
    } catch { setFullscreenFailed(true); }
  }
  function openMenu() {
    if (menuOpen) { closeMenu(true); return; }
    suspend(); setMenuOpen(true); menu.current?.showModal();
    if (!quietMotion && (concept.startsWith("second") || bildefelt)) {
      menu.current?.getAnimations().forEach(animation => animation.cancel());
      menu.current?.animate(bildefelt
        ? [{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0)" }]
        : [{ clipPath: "polygon(0 0,100% 0,100% 4%,0 24%)" }, { clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }],
      { duration: bildefelt ? 320 : 620, easing: "cubic-bezier(.16,1,.3,1)" });
    }
  }
  return <Viewing.Provider value={open}><div className={`dc-root dc-${concept}`}>
    {navigation ?? <header className={`dc-header ${compactNav || baseHref ? "is-compact" : ""}`}>
      <Link href={bildefelt ? "/" : baseHref || "#main"} className="dc-header-brand" aria-label={t("35MM home", "35MM forside")}><Mark /></Link>
      <p className="dc-header-identity">{t("Creative production", "Kreativ produksjon")}<span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span></p>
      {!focusedDepth && <nav className="dc-header-nav" aria-label={t("Main navigation", "Hovedmeny")}><a href={`${baseHref}#work`}>{t("Work", "Arbeid")}</a><a href={`${baseHref}#approach`}>{t("What we do", "Hva vi gjør")}</a><a href={`${baseHref}#contact`}>{t("Contact", "Kontakt")}</a></nav>}
      {(concept.includes("fc-cut") || bildefelt) && <Link className="dc-quick-contact" href="/contact">{bildefelt ? t("Contact", "Kontakt") : t("Talk to us", "La oss snakke")}{focusedDepth && <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.5" /></svg>}</Link>}
      <button ref={menuButton} className="dc-menu-trigger" aria-label={t("Open menu", "Åpne meny")} aria-haspopup="dialog" aria-expanded={menuOpen} onClick={openMenu}><span>{t("Menu", "Meny")}</span><span className="dc-menu-glyph" aria-hidden="true"><i /><i /></span></button>
    </header>}
    <main id="main">{children}</main>{!focusedDepth && <div className="dc-motion"><MotionToggle /></div>}
    <dialog ref={menu} className="dc-menu" aria-label={t("Navigation", "Navigasjon")} onCancel={event => { event.preventDefault(); closeMenu(true); }} onClose={() => { setMenuOpen(false); if (!dialog.current?.open) { release(); const destination = menuDestination.current ? document.querySelector<HTMLElement>(menuDestination.current) : null; menuDestination.current = null; if (destination) { destination.tabIndex = -1; destination.focus({ preventScroll: true }); } else menuButton.current?.focus(); } }}>
      <div className="dc-menu-top"><Mark /><button autoFocus onClick={() => closeMenu(true)}>{t("Close", "Lukk")}{bildefelt ? <CloseIcon /> : <span aria-hidden="true">×</span>}</button></div>
      <div className="dc-menu-layout">
        <nav aria-label={t("Main navigation", "Hovedmeny")}>
          {focusedDepth ? <>{[["/work", t("Work", "Arbeid")], ["/services", t("Services", "Tjenester")], ["/studio", "Studio"], ["/contact", t("Contact", "Kontakt")]].map(([href, label]) => <Link href={href} key={href} onClick={() => closeMenu()}><span>{label}</span>{bildefelt && <small>{href === "/work" ? t("Films & projects", "Filmene og prosjektene") : href === "/services" ? t("What we make", "Dette lager vi") : href === "/studio" ? t("Working with us", "Slik jobber vi") : t("Start a conversation", "Start en samtale")}</small>}</Link>)}</> : <>{[["#work",t("The work", "Arbeidet")],["#approach",t("Working together", "Samarbeidet")],["#contact",t("Your next idea", "Din neste idé")]].map(([href,label]) => <a href={`${baseHref}${href}`} key={href} onClick={() => { menuDestination.current = !baseHref ? href : null; closeMenu(); if (!baseHref) requestAnimationFrame(() => document.querySelector(href)?.scrollIntoView()); }}>{label}</a>)}<div className="dc-menu-secondary"><Link href="/work" onClick={() => closeMenu()}>{t("Complete work index", "Alle arbeider")}</Link><Link href="/studio" onClick={() => closeMenu()}>{t("The company", "Selskapet")}</Link></div></>}
        </nav>
        <div className="dc-menu-film">
          {bildefelt && <div className="bf-menu-image"><img src="/media/bildefelt/new-cut/lokern-night.webp" alt={t("A night scene from Lokern", "En nattscene fra Lokern")} width="1440" height="810" /></div>}
          {!focusedDepth && <FilmTrigger id="solstreif"><img src={originalFilm("solstreif").media.poster} alt={t("Solstreif, a film by 35MM", "Solstreif, en film fra 35MM")} /><span><PlayIcon />{t("Watch Solstreif", "Se Solstreif")}</span></FilmTrigger>}
          <p>{t("Film and content for brands, agencies and artists.", "Film og innhold for merkevarer, byråer og artister.")}</p><a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>
      </div>
      <div className="dc-menu-bottom"><span>{t("Creative production", "Kreativ produksjon")}</span>{focusedDepth && <MotionPreference />}<LanguageSwitch /></div>
    </dialog>
    <dialog ref={dialog} className="dc-player" aria-label={t("Film player", "Filmspiller")} onCancel={event => { event.preventDefault(); if (isFullscreen || document.fullscreenElement) { void fullscreen(); return; } if (performance.now() - fullscreenExitAt.current < 300) return; closePlayer(); }} onKeyDown={event => { if ((event.target as HTMLElement).matches("input,button,a")) return; const player = video.current; if (!player) return; if (event.key === " ") { event.preventDefault(); void togglePlay(); } if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); seek(player.currentTime + (event.key === "ArrowRight" ? 5 : -5)); } }}>
      <div className="dc-player-view" ref={playerView} data-native-fullscreen={isFullscreen}><div className="dc-player-top"><div><span>35MM</span><h2>{title}</h2><p>{selection ? t("A short montage across four productions. Silent.", "En kort montasje fra fire produksjoner. Uten lyd.") : active === "reel" ? t("A selection across different productions. Silent.", "Et utvalg fra forskjellige produksjoner. Uten lyd.") : film && t(film.category, film.categoryNb)}</p></div><button autoFocus onClick={closePlayer}>{bildefelt ? t("Close video", "Lukk video") : t("Back to the work", "Tilbake til arbeidet")}{bildefelt ? <CloseIcon /> : <span aria-hidden="true">×</span>}</button></div>
      <div className="dc-player-screen"><video ref={video} playsInline preload="none" controls={false} tabIndex={0} poster={selection ? "/media/bildefelt/selection.webp" : film?.media.poster || (active === "reel" ? "/media/directors-cut/monument.webp" : undefined)} aria-label={title} onTimeUpdate={event => setPosition(event.currentTarget.currentTime)} onDurationChange={event => setDuration(event.currentTarget.duration)} onLoadedMetadata={() => setFullscreenPreparation(value => value === "loading" ? "ready" : value)} onCanPlay={() => setState("ready")} onWaiting={() => setState("loading")} onPlaying={() => { setIsPlaying(true); setState("ready"); }} onPause={() => setIsPlaying(false)} onEnded={() => { setState("ended"); setIsPlaying(false); }} onError={() => { setFullscreenPreparation("idle"); if (video.current?.hasAttribute("src")) setState("error"); }} onVolumeChange={event => { setMuted(event.currentTarget.muted); setVolume(event.currentTarget.volume); }}>{film?.film.captions && <track kind="captions" src={film.film.captions.src} srcLang={film.film.captions.language} label={film.film.captions.label} default />}</video>
        {!isPlaying && state !== "error" && <button className="dc-player-central" onClick={() => void togglePlay()} aria-label={state === "ended" ? t("Watch again", "Se igjen") : t("Play film", "Spill av filmen")}><PlayIcon /><span>{state === "ended" ? t("Watch again", "Se igjen") : t("Play film", "Spill av filmen")}</span></button>}
        <div className="dc-player-status" aria-live="polite">{state === "loading" && t("Loading film…", "Laster filmen…")}{state === "blocked" && t("Press play to start the film.", "Trykk spill av for å starte filmen.")}{state === "error" && <p>{t("The film could not load.", "Filmen kunne ikke lastes.")} <button onClick={() => active && loadFilm(active, true)}>{t("Try again", "Prøv igjen")}</button> {source && <a href={source}>{t("Open video file", "Åpne videofilen")}</a>}</p>}</div>
      </div>
      <div className="dc-player-controls"><button onClick={() => void togglePlay()} aria-label={isPlaying ? t("Pause film", "Pause filmen") : t("Play film", "Spill av filmen")}>{isPlaying ? t("Pause", "Pause") : t("Play", "Spill av")}</button><span className="dc-player-time">{time(position)}</span><input type="range" min="0" max={Number.isFinite(duration) ? duration : 0} value={Math.min(position, Number.isFinite(duration) ? duration : 0)} step="0.1" aria-label={t("Film position", "Posisjon i filmen")} disabled={!Number.isFinite(duration) || duration <= 0} aria-valuetext={`${time(position)} / ${time(duration)}`} onChange={event => seek(Number(event.target.value))} /><span className="dc-player-time">{time(duration)}</span><button onClick={() => { if (video.current) video.current.muted = !muted; }} disabled={silent} aria-label={silent ? t("No soundtrack", "Uten lydspor") : muted ? t("Unmute", "Slå på lyd") : t("Mute", "Slå av lyd")}>{silent ? t("Silent", "Uten lyd") : muted ? t("Sound off", "Lyd av") : t("Sound on", "Lyd på")}</button><input className="dc-volume" type="range" min="0" max="1" step="0.05" value={volume} disabled={silent} aria-label={t("Volume", "Lydnivå")} onChange={event => { if (video.current) video.current.volume = Number(event.target.value); }} /><button disabled={fullscreenPreparation === "loading"} onClick={() => void fullscreen()}>{isFullscreen ? t("Exit fullscreen", "Avslutt fullskjerm") : t("Fullscreen", "Fullskjerm")}</button></div>
      {fullscreenPreparation !== "idle" && <p role="status">{fullscreenPreparation === "loading" ? t("Preparing the video for fullscreen…", "Klargjør videoen for fullskjerm…") : t("The video is ready. Press Fullscreen to open the native player.", "Videoen er klar. Trykk Fullskjerm for å åpne den i fullskjerm.")}</p>}
      {fullscreenFailed && <p role="status">{t("Fullscreen is unavailable here. The film is still playable in this window.", "Fullskjerm er ikke tilgjengelig her. Du kan se filmen i dette vinduet.")}</p>}
      <div className="dc-player-bottom">{film && <Link href={`${projectBaseHref}/${film.id}`}>{t("Project page / share", "Prosjektside / del")}</Link>}{selection && <Link href="/work">{t("Explore the work", "Se arbeidene")}</Link>}<span>{selection ? t("Solstreif, Grillz, Ilden and Japan.", "Solstreif, Grillz, Ilden og Japan.") : t("The complete film, in its original format.", "Hele filmen, i sitt opprinnelige format.")}</span>{film && <button onClick={() => { const next = originalFilms[(originalFilms.findIndex(item => item.id === film.id) + 1) % originalFilms.length]; const url = new URL(location.href); url.searchParams.set("film", next.id); history.replaceState(history.state, "", url); loadFilm(next.id, false); }}>{t("Next film", "Neste film")}</button>}</div>
    </div></dialog>
  </div></Viewing.Provider>;
}
