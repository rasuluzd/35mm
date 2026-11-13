"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { displayFilmTitle } from "@/lib/display-film-title";
import { homeDirectory } from "@/lib/home-program";
import { originalFilm, originalFilms } from "@/lib/original-films";
import { serviceForWork } from "@/lib/services";
import { contactEmail } from "@/lib/site";
import { useMotion } from "../motion-provider";
import { LanguageSwitch, useLanguage } from "../language-provider";
import { PlayGlyph } from "../player/play-glyph";
import { Screening, type ScreeningFilm, type ScreeningHandle, type ScreeningNext } from "../player/screening";
import { workPath } from "@/lib/work-paths";

const Viewing = createContext<(id: string, element: HTMLElement, start?: number) => void>(() => {});
export function Mark({ className = "" }: { className?: string }) {
  // Supplied master paths, never a typographic reconstruction.
  return <img className={`dc-mark ${className}`} src="/brand/35mm.svg" alt="35MM" width="3092" height="1330" />;
}
/** The site's one play mark (player/play-glyph), kept under its old name for every trigger that uses it. */
export function PlayIcon() { return <PlayGlyph />; }
function CloseIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.5" /></svg>; }
/** Opens the full film; `start` jumps straight to a moment (seconds), e.g. from a frame. */
export function FilmTrigger({ id, children, className = "", label, href, start }: { id: string; children?: ReactNode; className?: string; label?: string; href?: string; start?: number }) {
  const open = useContext(Viewing); const { t } = useLanguage();
  return <a aria-label={label} aria-haspopup="dialog" className={`dc-film-trigger ${className}`} href={href || workPath(id)} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); open(id, event.currentTarget, start); }}>{children || <><PlayIcon /><span>{id === "selection" ? t("Watch video", "Se video") : t("Watch film", "Se filmen")}</span></>}</a>;
}
/** The film after this one, in the order the work is presented across the site. */
function nextFilmId(id: string): string {
  // A wall clip plays on to the next clip of its wall; everything else follows the archive order, skipping walls.
  const archive: readonly string[] = homeDirectory;
  const order = archive.includes(id) ? archive : originalFilms.map(film => film.id);
  const next = order[(order.indexOf(id) + 1) % order.length];
  return playable(next) ? next : nextFilmId(next);
}
const playable = (id: string) => originalFilms.some(item => item.id === id && item.film?.src);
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
  const menu = useRef<HTMLDialogElement>(null); const menuButton = useRef<HTMLButtonElement>(null); const returnFocus = useRef<HTMLElement | null>(null);
  const screening = useRef<ScreeningHandle>(null);
  const playerOpen = useRef(false);
  const menuDestination = useRef<string | null>(null);
  const playerScroll = useRef<{ x: number; y: number; pathname: string } | null>(null);
  const scrollRestoreFrame = useRef<number | null>(null);
  const menuClosing = useRef(false);
  const pushed = useRef(false); const lock = useRef<string | null>(null); const [active, setActive] = useState<string | null>(null); const [menuOpen, setMenuOpen] = useState(false);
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
    const finish = () => { element.close(); menuClosing.current = false; setMenuOpen(false); if (!playerOpen.current) release(); };
    element.getAnimations().forEach(animation => animation.cancel());
    if (animate && bildefelt && !quietMotion) { menuClosing.current = true; element.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }], { duration: 180, easing: "cubic-bezier(.4,0,1,1)" }).finished.then(finish, finish); }
    else finish();
  }
  function screeningFilm(id: string): ScreeningFilm {
    const film = originalFilm(id); const [width, height] = film.ratio.split("/").map(Number);
    // Always the full-resolution encode: the phone cuts are 960 px wide and too soft once the film is fullscreen.
    return { id, title: displayFilmTitle(id), meta: `${t(film.category, film.categoryNb)} · ${film.duration}`, src: film.film!.src!, poster: film.media.poster,
      ratio: width / height, silent: film.silent === true, captions: film.film?.captions, projectHref: projectBaseHref === "/work" ? workPath(film.partOf ?? id) : `${projectBaseHref}/${film.partOf ?? id}`,
      askHref: `/contact?type=${encodeURIComponent(serviceForWork(id).type)}&ref=${id}` };
  }
  /** Puts a film on the screening. From a press it starts at once, with sound; from a shared link it waits for play. */
  function screen(id: string, autoplay: boolean, start = 0, from: DOMRect | null = null) {
    if (!playable(id)) return;
    if (!playerOpen.current) capturePlayerScroll();
    menu.current?.close(); setMenuOpen(false);
    playerOpen.current = true; setActive(id); suspend();
    screening.current?.open(screeningFilm(id), { autoplay, start, from });
  }
  function open(id: string, trigger: HTMLElement, start = 0) {
    if (!playable(id)) return;
    capturePlayerScroll();
    const bounds = (trigger.querySelector(".motion-media,img") || trigger).getBoundingClientRect();
    returnFocus.current = menu.current?.contains(trigger) ? menuButton.current : trigger; const url = new URL(location.href); url.searchParams.set("film", id); history.pushState({ ...history.state, dcFilm: true }, "", url); pushed.current = true;
    screen(id, true, start, (concept.startsWith("second") || bildefelt) && !quietMotion ? bounds : null);
  }
  function cleanupPlayer() {
    if (!playerOpen.current) return;
    playerOpen.current = false; setActive(null);
    release(); returnFocus.current?.focus({ preventScroll: true });
    restorePlayerScroll(); playerScroll.current = null;
  }
  /** The visitor closed the film (close button or Escape): the ?film= entry goes the way it came. */
  function closedByVisitor() { cleanupPlayer(); if (pushed.current || history.state?.dcFilm) { pushed.current = false; history.back(); } else { const url = new URL(location.href); url.searchParams.delete("film"); history.replaceState(history.state, "", url); } }
  /** Next film, from inside the screening: the press that asks for it also starts it. */
  function playNext() {
    if (!active) return;
    const next = nextFilmId(active); const url = new URL(location.href); url.searchParams.set("film", next); history.replaceState(history.state, "", url);
    screen(next, true);
  }
  useEffect(() => {
    const sync = () => { pushed.current = Boolean(history.state?.dcFilm); const id = new URL(location.href).searchParams.get("film"); if (id) screen(id, false); else { menu.current?.close(); setMenuOpen(false); screening.current?.close(); cleanupPlayer(); } };
    const initial = new URL(location.href).searchParams.get("film"); if (initial) queueMicrotask(() => screen(initial, false));
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      if (scrollRestoreFrame.current !== null) { cancelAnimationFrame(scrollRestoreFrame.current); scrollRestoreFrame.current = null; }
      playerScroll.current = null;
      if (lock.current !== null) { document.body.style.overflow = lock.current; lock.current = null; }
      setPlayerOpen(false);
    };
    // The listeners intentionally read browser history and refs, not render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const nextId = active ? nextFilmId(active) : null;
  const upNext: ScreeningNext | null = nextId ? (() => { const film = originalFilm(nextId); return { title: displayFilmTitle(nextId), poster: film.media.poster, meta: `${t(film.category, film.categoryNb)} · ${film.duration}` }; })() : null;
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
      <p className="dc-header-identity">{t("Film and VFX studio", "Film- og VFX-studio")}</p>
      {!focusedDepth && <nav className="dc-header-nav" aria-label={t("Main navigation", "Hovedmeny")}><a href={`${baseHref}#work`}>{t("Work", "Arbeid")}</a><a href={`${baseHref}#approach`}>{t("What we do", "Hva vi gjør")}</a><a href={`${baseHref}#contact`}>{t("Contact", "Kontakt")}</a></nav>}
      {(concept.includes("fc-cut") || bildefelt) && <Link className="dc-quick-contact" href="/contact">{bildefelt ? t("Contact", "Kontakt") : t("Get a quote", "Få et tilbud")}{focusedDepth && <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.5" /></svg>}</Link>}
      <button ref={menuButton} className="dc-menu-trigger" aria-label={t("Open menu", "Åpne meny")} aria-haspopup="dialog" aria-expanded={menuOpen} onClick={openMenu}><span>{t("Menu", "Meny")}</span><span className="dc-menu-glyph" aria-hidden="true"><i /><i /></span></button>
    </header>}
    <main id="main">{children}</main>
    <dialog ref={menu} className="dc-menu" aria-label={t("Navigation", "Navigasjon")} onCancel={event => { event.preventDefault(); closeMenu(true); }} onClose={() => { setMenuOpen(false); if (!playerOpen.current) { release(); const destination = menuDestination.current ? document.querySelector<HTMLElement>(menuDestination.current) : null; menuDestination.current = null; if (destination) { destination.tabIndex = -1; destination.focus({ preventScroll: true }); } else menuButton.current?.focus(); } }}>
      <div className="dc-menu-top"><Mark /><button autoFocus onClick={() => closeMenu(true)}>{t("Close", "Lukk")}{bildefelt ? <CloseIcon /> : <span aria-hidden="true">×</span>}</button></div>
      <div className="dc-menu-layout">
        <nav aria-label={t("Main navigation", "Hovedmeny")}>
          {focusedDepth ? <>{[["/work", t("Work", "Arbeid")], ["/services", t("Services", "Tjenester")], ["/studio", "Studio"], ["/contact", t("Contact", "Kontakt")]].map(([href, label]) => <Link href={href} key={href} onClick={() => closeMenu()}><span>{label}</span>{bildefelt && <small>{href === "/work" ? t("All the films", "Alle filmene") : href === "/services" ? t("What we make", "Det vi lager") : href === "/studio" ? t("The people behind 35MM", "Folka bak 35MM") : t("Start a project", "Start et prosjekt")}</small>}</Link>)}</> : <>{[["#work",t("The work", "Arbeidet")],["#approach",t("Working together", "Samarbeidet")],["#contact",t("Your next idea", "Din neste idé")]].map(([href,label]) => <a href={`${baseHref}${href}`} key={href} onClick={() => { menuDestination.current = !baseHref ? href : null; closeMenu(); if (!baseHref) requestAnimationFrame(() => document.querySelector(href)?.scrollIntoView()); }}>{label}</a>)}<div className="dc-menu-secondary"><Link href="/work" onClick={() => closeMenu()}>{t("Complete work index", "Alle arbeider")}</Link><Link href="/studio" onClick={() => closeMenu()}>{t("The company", "Selskapet")}</Link></div></>}
        </nav>
        <div className="dc-menu-film">
          {bildefelt && <div className="bf-menu-image"><img src="/media/bildefelt/new-cut/lokern-night.webp" alt={t("A night scene from Lokern", "En nattscene fra Lokern")} width="1440" height="810" loading="lazy" decoding="async" /></div>}
          {!focusedDepth && <FilmTrigger id="fairlane"><img src={originalFilm("fairlane").media.poster} alt={t(`${displayFilmTitle("fairlane")}, a film by 35MM`, `${displayFilmTitle("fairlane")}, en film fra 35MM`)} /><span><PlayIcon />{t(`Watch ${displayFilmTitle("fairlane")}`, `Se ${displayFilmTitle("fairlane")}`)}</span></FilmTrigger>}
          <p>{t("Commercials, social content and 3D. For every industry.", "Reklamefilm, sosiale medier og 3D. For alle bransjer.")}</p><a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>
      </div>
      <div className="dc-menu-bottom"><span>{t("Film and VFX studio", "Film- og VFX-studio")}</span><LanguageSwitch /></div>
    </dialog>
    <Screening ref={screening} next={upNext} onClose={closedByVisitor} onNext={playNext} onFullscreenChange={full => { if (!full) restorePlayerScroll(); }} />
  </div></Viewing.Provider>;
}
