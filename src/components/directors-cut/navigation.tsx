"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { originalFilm } from "@/lib/original-films";
import { contactEmail, contactPhone, contactPhoneHref } from "@/lib/site";
import { useLanguage, LanguageSwitch } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Mark } from "./shared";

export type NavigationVariant = "splitt" | "lysrom" | "sekvens";
const variants: { id: NavigationVariant; name: string }[] = [{ id: "splitt", name: "Splitt" }, { id: "lysrom", name: "Lysrom" }, { id: "sekvens", name: "Sekvens" }];
type MenuMedia = { src: string; mobileSrc: string; poster: string; mobilePoster?: string; label: string; position?: string };
const reel = (name: string, label: string): MenuMedia => ({ src: `/media/menu/${name}.mp4`, mobileSrc: `/media/menu/${name}-mobile.mp4`, poster: `/media/menu/${name}.webp`, label });
const single = (id: string, poster?: string): MenuMedia => { const media = originalFilm(id).media; return { src: media.src!, mobileSrc: media.mobileSrc || media.src!, poster: poster || media.poster, label: originalFilm(id).title }; };
// Each destination previews footage that fits it: a cut across the archive, one shot per discipline,
// the studio's own CGI for Studio (no stranger's face where the people behind 35MM belong), and people
// meeting the camera for Contact.
// The mark sits in the right of this wide cut, clear of the shade the menu lays over the left of every picture.
const studioReel: MenuMedia = { src: "/media/cgi-cases/logo-metal-menu.mp4", mobileSrc: "/media/cgi-cases/logo-metal-menu-mobile.mp4", poster: "/media/cgi-cases/logo-metal-menu.webp", mobilePoster: "/media/cgi-cases/logo-metal-menu-mobile.webp", label: "35MM", position: "100% 50%" };
const destinations = [
  { href: "/work", nb: "Arbeid", en: "Work", detailNb: "Alle filmene", detailEn: "All the films", media: reel("work", "35MM") },
  { href: "/services", nb: "Tjenester", en: "Services", detailNb: "Film, kampanje, sosialt og 3D", detailEn: "Film, campaign, social and 3D", media: reel("services", "Film · Kampanje · Sosialt") },
  { href: "/studio", nb: "Studio", en: "Studio", detailNb: "Folka bak 35MM", detailEn: "The people behind 35MM", media: studioReel },
  { href: "/contact", nb: "Kontakt", en: "Contact", detailNb: "Få et tilbud", detailEn: "Get a quote", media: single("tokyo") },
];
const ROTATE_MS = 3600;

/** Menu previews have their own playback state: opening the menu pauses the page beneath it. */
function MenuFootage({ media, active, quiet }: { media: MenuMedia; active: boolean; quiet: boolean }) {
  const video = useRef<HTMLVideoElement>(null); const [ready, setReady] = useState(false);
  const poster = media.poster;
  useEffect(() => {
    const player = video.current; if (!player) return;
    const mobile = window.matchMedia("(max-width: 700px)");
    const sync = () => {
      if (!active || quiet || document.hidden) { player.pause(); return; }
      const source = mobile.matches ? media.mobileSrc : media.src;
      if (player.getAttribute("src") !== source) { player.src = source; player.load(); }
      void player.play().catch(() => {});
    };
    sync(); mobile.addEventListener("change", sync); document.addEventListener("visibilitychange", sync);
    return () => { mobile.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); player.pause(); player.removeAttribute("src"); player.load(); };
  }, [active, quiet, media]);
  return <div className={`nv-footage${active && ready && !quiet ? " is-playing" : ""}`} aria-hidden="true" style={media.position ? { "--nv-position": media.position } as CSSProperties : undefined}><Image src={poster} alt="" fill sizes="(max-width: 700px) 90vw, 70vw" className={media.mobilePoster ? "nv-poster-wide" : undefined} />{media.mobilePoster && <Image src={media.mobilePoster} alt="" fill sizes="90vw" className="nv-poster-narrow" />}<video ref={video} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" onPlaying={() => setReady(true)} onEmptied={() => setReady(false)} /></div>;
}

function VariantChoice({ value, onChange }: { value: NavigationVariant; onChange: (value: NavigationVariant) => void }) {
  return <div className="nv-variants" role="group" aria-label="Sammenlign header og meny">{variants.map((variant, i) => <button type="button" key={variant.id} aria-pressed={value === variant.id} onClick={() => onChange(variant.id)}><small>{"ABC"[i]}</small>{variant.name}</button>)}</div>;
}

export function NavigationStudy({ variant, setVariant = () => {}, homepage = false, review = true, concise = false }: { variant: NavigationVariant; setVariant?: (value: NavigationVariant) => void; homepage?: boolean; review?: boolean; concise?: boolean }) {
  const { t } = useLanguage(); const pathname = usePathname(); const { reduced, paused, setPlayerOpen } = useMotion();
  const quiet = reduced || paused; const id = useId(); const modal = useRef<HTMLDialogElement>(null); const trigger = useRef<HTMLButtonElement>(null); const returnTo = useRef<HTMLElement | null>(null);
  const lock = useRef<string | null>(null); const closing = useRef(false); const [opened, setOpened] = useState(false); const [active, setActive] = useState(0); const [hovering, setHovering] = useState(false); const [touch, setTouch] = useState(false);
  const openingAnimations = useRef<Animation[]>([]);

  function release() {
    if (lock.current !== null) { document.body.style.overflow = lock.current; lock.current = null; }
    setPlayerOpen(false); setOpened(false); closing.current = false;
    returnTo.current?.focus({ preventScroll: true });
  }
  function open(from: HTMLElement) {
    if (modal.current?.open) return;
    returnTo.current = from;
    lock.current = document.body.style.overflow; document.body.style.overflow = "hidden";
    // Open on the page the visitor is on, not always the first item.
    setActive(Math.max(0, destinations.findIndex(destination => pathname.startsWith(destination.href))));
    setHovering(false); setPlayerOpen(true); setOpened(true); modal.current?.showModal();
  }
  function close(immediate = false) {
    const dialog = modal.current; if (!dialog?.open || closing.current) return;
    closing.current = true; openingAnimations.current.forEach(animation => animation.cancel());
    const finish = () => { dialog.close(); release(); };
    if (quiet || immediate) { finish(); return; }
    const frames = variant === "lysrom" ? [{ clipPath: "ellipse(150% 150% at 90% 5%)" }, { clipPath: "ellipse(0% 0% at 90% 5%)" }] : variant === "sekvens" ? [{ opacity: 1, transform: "perspective(1800px) rotateX(0deg)" }, { opacity: 0, transform: "perspective(1800px) rotateX(-8deg)" }] : [{ clipPath: "inset(0% 0 0% 0)" }, { clipPath: "inset(50% 0 50% 0)" }];
    dialog.animate(frames, { duration: 280, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }).finished.then(() => { dialog.getAnimations().forEach(animation => animation.cancel()); finish(); }, finish);
  }
  useEffect(() => {
    const dialog = modal.current; if (!opened || !dialog || quiet) return;
    const animations: Animation[] = []; const motion = (element: Element, frames: Keyframe[], delay = 0, duration = 650) => { animations.push(element.animate(frames, { duration, delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" })); };
    if (variant === "splitt") {
      motion(dialog, [{ clipPath: "inset(49% 0 49% 0)" }, { clipPath: "inset(0% 0 0% 0)" }], 0, 480);
      dialog.querySelectorAll(".nv-destination").forEach((element, index) => motion(element, [{ transform: `translateX(${index % 2 ? "12" : "-12"}%)`, opacity: 0 }, { transform: "translateX(0%)", opacity: 1 }], index * 55 + 80));
    } else if (variant === "lysrom") {
      motion(dialog, [{ clipPath: "ellipse(0% 0% at 90% 5%)" }, { clipPath: "ellipse(150% 150% at 90% 5%)" }], 0, 650);
      dialog.querySelectorAll(".nv-word").forEach((element, index) => motion(element, [{ transform: "perspective(1000px) rotateX(70deg) translateY(30%)", opacity: 0 }, { transform: "perspective(1000px) rotateX(0deg) translateY(0%)", opacity: 1 }], 100 + index * 55, 800));
    } else {
      motion(dialog, [{ opacity: 0 }, { opacity: 1 }], 0, 220);
      dialog.querySelectorAll(".nv-destination").forEach((element, index) => motion(element, [{ transform: "perspective(1400px) rotateY(-75deg) translateX(-8%)", opacity: 0 }, { transform: "perspective(1400px) rotateY(0deg) translateX(0%)", opacity: 1 }], 45 * index, 700));
    }
    openingAnimations.current = animations;
    return () => animations.forEach(animation => animation.cancel());
  }, [opened, variant, quiet]);
  useEffect(() => () => { if (lock.current !== null) { document.body.style.overflow = lock.current; setPlayerOpen(false); } }, [setPlayerOpen]);

  // Without hover, the menu opened from the home page cycles through the destinations so each one gets its moment
  // on screen. On any other page it holds on the page the visitor is on.
  useEffect(() => { const query = window.matchMedia("(hover: none)"); const sync = () => setTouch(query.matches); sync(); query.addEventListener("change", sync); return () => query.removeEventListener("change", sync); }, []);
  const rotating = touch && !quiet && pathname === "/";
  useEffect(() => {
    if (!opened || !rotating || hovering) return;
    const timer = setInterval(() => setActive(index => (index + 1) % destinations.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [opened, rotating, hovering, active]);
  const current = destinations[active];
  return <div className={`nv-study nv-${variant}${review ? "" : " nv-live"}`} data-quiet={quiet}>
    <header className="nv-header" style={{ viewTransitionName: "site-header" }}>
      <Link className="nv-brand" href="/" aria-label={t("35MM home", "35MM forside")}><Mark /></Link>
      <p className="nv-header-statement">{t("Film and VFX studio", "Film- og VFX-studio")}</p>
      <Link className="nv-header-contact" href="/contact">{t("Get a quote", "Få et tilbud")}</Link>
      <button ref={trigger} type="button" className="nv-trigger" aria-label={t("Open menu", "Åpne meny")} aria-haspopup="dialog" aria-expanded={opened} aria-controls={id} onClick={event => open(event.currentTarget)}><span className="nv-trigger-word">{[...t("Menu", "Meny")].map((letter, index) => <span key={index}>{letter}</span>)}</span><span className="nv-trigger-symbol" aria-hidden="true"><i /><i /><i /></span></button>
    </header>
    <dialog id={id} ref={modal} className="nv-menu" aria-label={t("Main navigation", "Hovedmeny")} onCancel={event => { event.preventDefault(); close(); }} onClose={release} onKeyDown={event => {
      if (event.key !== "Tab") return;
      const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]')].filter(element => element.getClientRects().length > 0);
      const first = stops[0], last = stops.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
      <div className="nv-menu-top"><Link href="/" className="nv-brand" onClick={() => close(true)} aria-label={t("35MM home", "35MM forside")}><Mark /></Link><p>{t("Film and VFX studio", "Film- og VFX-studio")}</p><button type="button" className="nv-close" autoFocus onClick={() => close()}><span>{t("Close", "Lukk")}</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.5" /></svg></button></div>
      <div className="nv-scene" onPointerMove={event => { if (quiet || event.pointerType !== "mouse" || variant !== "lysrom") return; const bounds = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--nv-x", String((event.clientX - bounds.left) / bounds.width - .5)); event.currentTarget.style.setProperty("--nv-y", String((event.clientY - bounds.top) / bounds.height - .5)); }} style={{ "--nv-active": active } as CSSProperties}>
        {variant === "lysrom" && <div className="nv-projection" aria-hidden="true"><div className="nv-light" /><div className="nv-screen"><MenuFootage media={current.media} active={opened} quiet={quiet} /><span>{current.media.label}</span></div><span className="nv-screen-shadow" /></div>}
        <nav className="nv-destinations" aria-label={t("Main navigation", "Hovedmeny")}>
          {destinations.map((destination, index) => <Link key={destination.href} href={destination.href} aria-current={pathname.startsWith(destination.href) ? "page" : undefined} aria-label={`${t(destination.en, destination.nb)} — ${t(destination.detailEn, destination.detailNb)}`} className={`nv-destination${active === index ? " is-active" : ""}`} data-rotating={rotating ? "true" : undefined} onMouseEnter={() => { setActive(index); setHovering(true); }} onMouseLeave={() => setHovering(false)} onFocus={() => { setActive(index); setHovering(true); }} onBlur={() => setHovering(false)} onClick={() => close(true)} style={{ "--nv-index": index } as CSSProperties}>
            {variant !== "lysrom" && <div className="nv-picture"><MenuFootage media={destination.media} active={opened && active === index} quiet={quiet} /><span className="nv-film-title" aria-hidden="true">{destination.media.label}</span></div>}
            <span className="nv-word"><span>{t(destination.en, destination.nb)}</span></span>
            <span className="nv-destination-detail">{t(destination.detailEn, destination.detailNb)}</span>
            <svg className="nv-destination-arrow" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M7 41 41 7M7 7h34v34" stroke="currentColor" strokeWidth="1.4" /></svg>
          </Link>)}
        </nav>
      </div>
      <footer className="nv-menu-bottom"><div className="nv-menu-contact"><a href={contactPhoneHref}>{contactPhone}</a><a href={`mailto:${contactEmail}`}>{contactEmail}</a></div><LanguageSwitch /></footer>
      {review && <div className="nv-menu-review"><span>{homepage ? t("Compare homepages", "Sammenlign forsider") : t("Compare menus", "Sammenlign menyer")}</span><VariantChoice value={variant} onChange={setVariant} /></div>}
    </dialog>
    {review && <aside className="nv-review" aria-label={homepage ? "Forhåndsvisning av forside og meny" : "Forhåndsvisning av header og meny"}><span>{homepage ? "Forside + meny" : "Header + meny"}</span><VariantChoice value={variant} onChange={setVariant} /><button className="nv-review-open" type="button" onClick={event => open(event.currentTarget)}>{t("Open menu", "Åpne meny")}<span aria-hidden="true">＋</span></button></aside>}
  </div>;
}


export function SplitNavigation({ concise = false }: { concise?: boolean }) { return <NavigationStudy variant="splitt" review={false} concise={concise} />; }
