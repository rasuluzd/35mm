"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { guangzhouRows, guangzhouRuntime, guangzhouShots as shots } from "@/lib/guangzhou";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { PlayDisc } from "../player/play-glyph";
import { GlyphStage } from "./guangzhou-glyphs";
import { FilmAsk, NextFilm } from "./project-film";
import { BackLink, SiteFrame } from "./site-content";
import "./project-film.css";
import "./guangzhou-sheet.css";

// Guangzhou (/work/guangzhou): seventeen silent shots as a contact sheet that runs. One row plays at a time: its frames play
// together, once, and the cut travels to the next row on screen, so the page moves like an edit and few videos decode at once.
// The pointer (or keyboard focus) takes the cut to a frame's row; a press opens the frame in the viewer, where the shots play on.
// No frame carries a name: the strip of all seventeen, each as wide as it is long, is the only index.
// The page is set as a Chinese book (guangzhou-sheet.css): a cinnabar opening with the footage inside the city's name, then a
// leaf of rice paper ruled in red, with the frames set on its columns and the studio's seal at the foot.
const ID = "guangzhou";
const WIDE = "(min-width: 900px)"; // must match the twelve-column layout in guangzhou-sheet.css
const EASE = "cubic-bezier(.16, 1, .3, 1)";
const file = (index: number, suffix = "") => `/media/guangzhou/${String(index + 1).padStart(2, "0")}${suffix}`;
/** The 960 px cut, or the 1920 px one for a frame at least seven columns wide on a wide screen. */
const preview = (index: number) => `${file(index, shots[index].wide[1] >= 7 && window.matchMedia(WIDE).matches ? "" : "-mobile")}.mp4`;
const full = (index: number) => `${file(index)}.mp4`;
type Turn = { index: number; turn: number };
const rows = { wide: guangzhouRows("wide"), phone: guangzhouRows("phone") };
const rowsNow = () => window.matchMedia(WIDE).matches ? rows.wide : rows.phone;
const none: readonly number[] = [];
/** Where each shot stands in its row (0 or 1), per layout: the second frame of a row opens a beat after the first. */
const place = (layout: number[][]) => shots.map((_, index) => layout.find(row => row.includes(index))!.indexOf(index));
const places = { wide: place(rows.wide), phone: place(rows.phone) };
/** The studio's seal: 卅五毫米, thirty-five millimetres, read down the right column and then the left. */
function Seal() { return <span className="gz-seal" role="img" aria-label="35MM" lang="zh-Hans"><span>卅</span><span>五</span><span>毫</span><span>米</span></span>; }

/** The opening: cinnabar, with the city's name cut out of it as two windows onto the footage. It stands still; the page
 *  scrolls straight on to the frames (owner, 13 Nov: no zoom through the characters). */
function Gate({ count }: { count: number }) {
  const { t } = useLanguage();
  return <header className="gz-gate">
    <GlyphStage priority>
      <div className="gz-gate-copy">
        <BackLink href="/work" archive>{t("All work", "Alt arbeid")}</BackLink>
        <h1><span className="sr-only" lang="zh-Hans">广州 </span>Guangzhou</h1>
        <p className="gz-facts"><span>{count} {t("shots", "klipp")}</span><span>{guangzhouRuntime}</span></p>
      </div>
    </GlyphStage>
  </header>;
}

/** Every shot side by side, each as wide as it is long: the overview on the page, the scrubber in the viewer.
 *  With `label` the segments are the viewer's controls; without, they repeat the frames below and stay out of the tab order. */
function Strip({ current, progress, label, onPick }: { current: readonly number[]; progress?: "wait" | "run" | "hold"; label?: (index: number) => string; onPick: (index: number, from: HTMLElement) => void }) {
  return <div className="gz-strip" data-progress={progress} aria-hidden={label ? undefined : true}>
    <img src="/media/guangzhou/strip.webp" alt="" width="1920" height="80" decoding="async" />
    {shots.map((shot, index) => <button type="button" key={index} tabIndex={label ? undefined : -1} aria-label={label?.(index)} aria-current={label && current.includes(index) ? "true" : undefined}
      data-live={current.includes(index)} style={{ flexGrow: shot.seconds, "--seconds": `${shot.seconds}s` } as CSSProperties} onClick={event => onPick(index, event.currentTarget)}><i /></button>)}
  </div>;
}

/** A frame that is not showing gives its decoder and buffer back, and shows its poster again. */
function release(video: HTMLVideoElement | null | undefined) { if (video?.hasAttribute("src")) { video.removeAttribute("src"); video.load(); } }
/** Every frame off screen lets go of its video, except the running row's: those play to their end so the row can finish. */
function sweep(tiles: (HTMLElement | null)[], visible: Set<number>, keep: readonly number[] | null | undefined) {
  tiles.forEach((tile, index) => { if (!visible.has(index) && !keep?.includes(index)) release(tile?.querySelector("video")); });
}

/** Which row is running. Its frames play together, once; when the longest has ended (the shorter hold their last frame)
 *  the cut goes to the next row on screen, round again from the first. Returns the running row and a way to cut to a shot's row. */
function useSheet(tiles: RefObject<(HTMLButtonElement | null)[]>, playing: boolean) {
  const [live, setLive] = useState<{ shots: number[]; turn: number } | null>(null);
  const visible = useRef(new Set<number>()); const at = useRef(-1); // `at`: a shot in the running row, or -1
  const rowOf = useCallback((index: number) => rowsNow().find(row => row.includes(index)) ?? null, []);
  const after = useCallback((from: number) => {
    const rows = rowsNow(); const start = rows.findIndex(row => row.includes(from));
    for (let step = 1; step <= rows.length; step++) { const row = rows[(start + step) % rows.length]; if (row.some(index => visible.current.has(index))) return row; }
    return null;
  }, []);
  const cut = useCallback((row: number[] | null) => { at.current = row?.[0] ?? -1; setLive(previous => row ? { shots: row, turn: (previous?.turn ?? 0) + 1 } : null); }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        if (entry.isIntersecting) visible.current.add(index); else visible.current.delete(index);
      }
      const running = rowOf(at.current); const showing = running?.some(index => visible.current.has(index));
      sweep(tiles.current, visible.current, showing ? running : null);
      if (!showing) cut(after(at.current));
    }, { threshold: .15 });
    tiles.current.forEach(tile => tile && observer.observe(tile));
    // The rows are different on phones and wide screens.
    const media = window.matchMedia(WIDE); const relaid = () => cut(after(-1));
    media.addEventListener("change", relaid);
    return () => { observer.disconnect(); media.removeEventListener("change", relaid); };
  }, [tiles, rowOf, after, cut]);
  useEffect(() => {
    if (!live || !playing) return;
    sweep(tiles.current, visible.current, live.shots); // the row before this one, and anything cued for a cut that went elsewhere
    let left = 0; const stops: (() => void)[] = [];
    // With one row on screen there is nothing to cut to, so that row plays again.
    const next = () => cut(after(live.shots[0]));
    for (const index of live.shots) {
      const tile = tiles.current[index]; const video = tile?.querySelector("video");
      if (!tile || !video) continue;
      left++;
      const source = preview(index);
      if (video.getAttribute("src") !== source) video.src = source; else if (video.readyState) video.currentTime = 0;
      let over = false;
      const end = () => { if (over) return; over = true; if (--left === 0) next(); };
      const running = () => { tile.dataset.running = ""; };
      video.addEventListener("ended", end); video.addEventListener("error", end); video.addEventListener("playing", running);
      video.play().catch(() => { /* Autoplay refused: the posters stay, and a press still opens the viewer. */ });
      stops.push(() => {
        video.removeEventListener("ended", end); video.removeEventListener("error", end); video.removeEventListener("playing", running);
        video.pause(); delete tile.dataset.running;
      });
    }
    // Cue the row the cut goes to next, so it lands on loaded pictures.
    const following = after(live.shots[0]);
    if (following && following[0] !== live.shots[0]) for (const index of following) {
      const cue = tiles.current[index]?.querySelector("video");
      if (cue && !cue.hasAttribute("src")) { cue.preload = "auto"; cue.src = preview(index); }
    }
    return () => stops.forEach(stop => stop());
  }, [live, playing, tiles, after, cut]);
  const take = useCallback((index: number) => cut(rowOf(index)), [cut, rowOf]);
  return [live?.shots ?? none, take] as const;
}

/** The viewer: one shot at its full size and own ratio on screening black, cutting on to the next when it ends.
 *  Two players take turns, so each cut lands on a picture that is already loaded. */
function Viewer({ start, from, tileOf, onClose }: { start: number; from: DOMRect; tileOf: (index: number) => HTMLElement | null; onClose: (index: number) => void }) {
  const { t, locale } = useLanguage(); const { reduced } = useMotion();
  const dialog = useRef<HTMLDialogElement>(null); const screen = useRef<HTMLButtonElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]); const slot = useRef(0);
  const [view, setView] = useState<Turn>({ index: start, turn: 0 });
  const [held, setHeld] = useState(reduced);
  const [ran, setRan] = useState(-1); // the turn whose picture has started
  const at = useRef(start); const leaving = useRef(false); const press = useRef<{ x: number; y: number } | null>(null); const swiped = useRef(false);
  /** Closing is a step back in history (once), so the browser's own back does the same. */
  const backed = useRef(false); const back = () => { if (backed.current) return; backed.current = true; history.back(); };

  const go = useCallback((index: number) => { setView(now => ({ index: (index + shots.length) % shots.length, turn: now.turn + 1 })); setHeld(reduced); }, [reduced]);
  /** Where the screen would sit if it were the frame at `rect`, as a transform from its own place. */
  const onto = (rect: DOMRect) => {
    const box = screen.current!.getBoundingClientRect();
    return `translate(${rect.left - box.left}px, ${rect.top - box.top}px) scale(${rect.width / box.width}, ${rect.height / box.height})`;
  };
  // Closing: the sheet scrolls to the shot that is showing and the picture travels back into its frame.
  const leave = useCallback(() => {
    const element = dialog.current; const picture = screen.current;
    if (!element?.open || !picture || leaving.current) return;
    leaving.current = true;
    const index = at.current; const tile = tileOf(index);
    const done = () => { element.close(); onClose(index); };
    if (reduced || !tile) { done(); return; }
    const box = tile.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) tile.scrollIntoView({ block: "center", behavior: "instant" });
    element.dataset.leaving = "";
    element.animate({ backgroundColor: ["#030607", "#03060700"] }, { duration: 360, easing: "ease-out", fill: "forwards" });
    picture.animate({ transform: ["none", onto(tile.getBoundingClientRect())] }, { duration: 360, easing: EASE, fill: "forwards" }).finished.then(done, done);
  }, [reduced, tileOf, onClose]);

  // Open as a modal, from the frame that was pressed. The browser's back button closes it, like the film player.
  useEffect(() => {
    const element = dialog.current; const picture = screen.current;
    if (!element || !picture) return;
    if (!element.open) element.showModal();
    picture.focus({ preventScroll: true }); // Space holds and plays; the arrows step
    const overflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    if (!reduced) {
      element.animate({ backgroundColor: ["#03060700", "#030607"] }, { duration: 420, easing: "ease-out" });
      picture.animate({ transform: [onto(from), "none"] }, { duration: 460, easing: EASE });
    }
    // Going back must not put the page where it was at the press: closing scrolls it to the shot that is showing.
    const restoration = history.scrollRestoration; history.scrollRestoration = "manual";
    if (!history.state?.gzShot) history.pushState({ ...history.state, gzShot: true }, "");
    window.addEventListener("popstate", leave);
    return () => { window.removeEventListener("popstate", leave); history.scrollRestoration = restoration; document.body.style.overflow = overflow; };
    // `from` is the opening frame's place at the press; later renders must not replay the opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const [a, b] = videos.current; if (!a || !b) return;
    at.current = view.index; slot.current = 1 - slot.current;
    const incoming = slot.current ? b : a; const outgoing = slot.current ? a : b;
    if (incoming.getAttribute("src") !== full(view.index)) incoming.src = full(view.index); else if (incoming.readyState) incoming.currentTime = 0;
    const shown = () => {
      incoming.dataset.front = ""; delete outgoing.dataset.front; setRan(view.turn);
      const next = full((view.index + 1) % shots.length);
      if (outgoing.getAttribute("src") !== next) { outgoing.preload = "auto"; outgoing.src = next; }
    };
    // Reduced motion: a shot plays when asked, once, and holds its last frame.
    const ended = () => { if (reduced) setHeld(true); else setView(now => ({ index: (now.index + 1) % shots.length, turn: now.turn + 1 })); };
    incoming.addEventListener("playing", shown); incoming.addEventListener("ended", ended);
    // A refused play shows the play disc; one interrupted by the next cut is not a refusal.
    if (reduced) { delete a.dataset.front; delete b.dataset.front; } else incoming.play().catch(error => { if (error.name === "NotAllowedError") setHeld(true); });
    return () => { incoming.removeEventListener("playing", shown); incoming.removeEventListener("ended", ended); incoming.pause(); };
  }, [view, reduced]);
  useEffect(() => {
    const video = videos.current[slot.current]; if (!video) return;
    if (held) video.pause(); else video.play().catch(() => {});
  }, [held]);

  const count = shots.length; const number = view.index + 1;
  return <dialog ref={dialog} className="gz-viewer" aria-label={t("Guangzhou, shot by shot", "Guangzhou, klipp for klipp")}
    onCancel={event => { event.preventDefault(); back(); }}
    // A second Escape in a row can't be intercepted: the browser closes the dialog itself, and the page must still be handed back.
    onClose={() => { if (leaving.current) return; leaving.current = true; back(); onClose(at.current); }}
    onKeyDown={event => { if (event.key === "ArrowRight") go(view.index + 1); else if (event.key === "ArrowLeft") go(view.index - 1); }}>
    <div className="gz-top"><button type="button" className="gz-close" onClick={back}>{t("Close", "Lukk")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.5" /></svg></button></div>
    {/* A swipe steps through the shots, a press on the picture holds or plays it, a press beside it closes. */}
    <div className="gz-stage-view"
      onPointerDown={event => { press.current = { x: event.clientX, y: event.clientY }; swiped.current = false; }}
      onPointerUp={event => {
        const down = press.current; press.current = null; if (!down) return;
        const dx = event.clientX - down.x; const dy = event.clientY - down.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped.current = true; go(view.index + (dx < 0 ? 1 : -1)); }
      }}
      onClick={event => {
        if (swiped.current) { swiped.current = false; return; }
        if (event.target === event.currentTarget) back(); else setHeld(value => !value);
      }}>
      <button type="button" ref={screen} className="gz-screen" data-held={held} aria-label={held ? t("Play", "Spill av") : t("Pause", "Pause")}
        style={{ backgroundImage: `url(${file(view.index)}.webp), url(${file(view.index, "-mobile")}.webp)` }}>
        {[0, 1].map(player => <video key={player} ref={element => { videos.current[player] = element; }} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />)}
        <PlayDisc className="gz-screen-play" />
      </button>
    </div>
    <div className="gz-deck">
      <button type="button" className="gz-step gz-prev" aria-label={t("Previous shot", "Forrige klipp")} onClick={() => go(view.index - 1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" stroke="currentColor" strokeWidth="1.6" /></svg></button>
      <Strip current={[view.index]} progress={ran !== view.turn ? "wait" : held ? "hold" : "run"} label={index => t(`Shot ${index + 1} of ${count}`, `Klipp ${index + 1} av ${count}`)} onPick={go} />
      <button type="button" className="gz-step gz-next" aria-label={t("Next shot", "Neste klipp")} onClick={() => go(view.index + 1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6" /></svg></button>
    </div>
    <p className="sr-only" aria-live="polite">{t(`Shot ${number} of ${count}`, `Klipp ${number} av ${count}`)}: {shots[view.index].alt[locale === "nb" ? 1 : 0]}</p>
  </dialog>;
}

export function GuangzhouSheet() {
  const { t, locale } = useLanguage(); const { playing } = useMotion();
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const [viewing, setViewing] = useState<{ index: number; from: DOMRect } | null>(null);
  // The sheet rests while the viewer is open. (The site's own pause would also stop the viewer's playhead: it stills every animation.)
  const [live, take] = useSheet(tiles, playing && !viewing);
  const open = (index: number, element: HTMLElement) => setViewing({ index, from: element.getBoundingClientRect() });
  const tileOf = useCallback((index: number) => tiles.current[index], []);
  // The sheet takes up where the viewer stopped.
  const closed = useCallback((index: number) => { setViewing(null); take(index); tiles.current[index]?.focus({ preventScroll: true }); }, [take]);
  const count = shots.length;
  // Frames open as they come up the screen. Without script, and for the ones already on screen at load, they are simply there.
  const sheet = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const leaf = sheet.current; if (!leaf) return;
    leaf.dataset.opens = "";
    const seen = (tile: Element) => { (tile as HTMLElement).dataset.seen = ""; };
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) { seen(entry.target); observer.unobserve(entry.target); }
    }), { rootMargin: "0px 0px -9% 0px" });
    tiles.current.forEach(tile => { if (!tile) return; if (tile.getBoundingClientRect().top < window.innerHeight) seen(tile); else observer.observe(tile); });
    return () => observer.disconnect();
  }, []);
  return <SiteFrame className="pf-page gz-page" invite={false}>
    <Gate count={count} />
    {/* The leaf: rice paper ruled in red on the columns the frames are set to, as the paper of a Chinese book is ruled. */}
    <section className="gz-sheet" ref={sheet} aria-label={t("The shots", "Klippene")}>
      <div className="gz-index"><Strip current={live} onPick={open} /></div>
      {shots.map((shot, index) => <button type="button" key={index} ref={element => { tiles.current[index] = element; }} className={`gz-shot ${shot.set ?? ""}`} data-index={index} data-live={live.includes(index)} aria-haspopup="dialog"
        aria-label={`${shot.alt[locale === "nb" ? 1 : 0]} ${t(`Open shot ${index + 1} of ${count}`, `Åpne klipp ${index + 1} av ${count}`)}`}
        style={{ "--wc": shot.wide[0], "--ws": shot.wide[1], "--pc": shot.phone[0], "--ps": shot.phone[1], "--wi": places.wide[index], "--pi": places.phone[index], "--seconds": `${shot.seconds}s` } as CSSProperties}
        onClick={event => open(index, event.currentTarget)} onFocus={() => { if (!live.includes(index)) take(index); }}
        onPointerEnter={event => { if (event.pointerType === "mouse" && !live.includes(index)) take(index); }}>
        <span className="gz-pic">
          <img src={`${file(index, "-mobile")}.webp`} srcSet={`${file(index, "-mobile")}.webp 960w, ${file(index)}.webp 1920w`} sizes={`(min-width: 900px) ${Math.round(shot.wide[1] / 12 * 100)}vw, ${Math.round(shot.phone[1] / 6 * 100)}vw`}
            alt="" width="1920" height="1080" loading={index < 2 ? "eager" : "lazy"} decoding="async" />
          <video muted playsInline preload="none" aria-hidden="true" tabIndex={-1}
            onPlaying={event => { event.currentTarget.parentElement!.dataset.ready = ""; }} onEmptied={event => { delete event.currentTarget.parentElement!.dataset.ready; }} />
        </span>
        <span className="gz-bar" aria-hidden="true"><i /></span>
      </button>)}
      <div className="gz-colophon"><Seal /></div>
    </section>
    {viewing && <Viewer start={viewing.index} from={viewing.from} tileOf={tileOf} onClose={closed} />}
    <FilmAsk id={ID} />
    <NextFilm id={ID} />
  </SiteFrame>;
}
