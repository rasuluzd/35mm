"use client";

import Link from "next/link";
import { useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MediaAsset } from "@/lib/projects";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { MotionMedia } from "../motion-media";
import { Attention } from "./film-field";
import "./cgi-breakdown.css";

/** Four stages of one composite: the studio's own CGI built into a Pauserommet plate. */
export const cgiPasses = [
  { id: "plate", nb: "Opptak", en: "Plate", noteNb: "Det virkelige bildet fra Pauserommet.", noteEn: "The real frame from Pauserommet." },
  { id: "layout", nb: "Modell", en: "Model", noteNb: "Kamera-match og geometri i Blender.", noteEn: "Camera match and geometry in Blender." },
  { id: "light", nb: "Lys", en: "Light", noteNb: "Lys og skygge kalibrert mot veggen i opptaket.", noteEn: "Light and shadow calibrated against the wall in the plate." },
  { id: "final", nb: "Ferdig bilde", en: "Final image", noteNb: "Materialer, animasjon og kompositt.", noteEn: "Materials, animation and compositing." },
] as const;

const finalMedia = (alt: string): MediaAsset => ({
  src: "/media/cgi-study/final.mp4", mobileSrc: "/media/cgi-study/final-mobile.mp4",
  poster: "/media/cgi-study/final.webp", mobilePoster: "/media/cgi-study/final-mobile.webp",
  aspectRatio: "64 / 27", position: "50% 50%", mobilePosition: "50% 50%", alt, status: "final",
});

// Seam positions (top edge, % of frame width) while all four stages share the frame.
const OPEN = [31, 56, 81];
const scrollQuery = "(min-width: 901px) and (min-height: 600px)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(scrollQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function seams(stage: number) {
  return OPEN.map((open, index) => {
    const t = Math.max(0, Math.min(1, stage - index));
    // Each wipe accelerates out of its hold and lands softly, like a cut being slid on a timeline.
    const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    // Past the left edge, so the incoming stage covers the whole frame whatever the seam slant.
    return open + (-16 - open) * eased;
  });
}

export function CgiBreakdown({ variant = "home" }: { variant?: "home" | "service" }) {
  const { t, locale } = useLanguage();
  const { reduced, paused, playing } = useMotion();
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(scrollQuery).matches, () => false);
  const cinema = wide && !reduced && !paused;
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const stageValue = useRef(0);
  const tween = useRef<gsap.core.Tween | null>(null);
  const slot = useId();
  const attention = useContext(Attention) === slot;
  const media = useMemo(() => finalMedia(locale === "nb" ? "En 35mm-filmrull og en løpende filmstripe komponert inn i veggen fra Pauserommet." : "A 35mm film cartridge and running film strip composited into the Pauserommet wall."), [locale]);

  function paint(value: number) {
    stageValue.current = value;
    const element = frame.current;
    if (!element) return;
    seams(value).forEach((position, index) => element.style.setProperty(`--cg-s${index + 1}`, `${position}%`));
    const next = Math.min(3, Math.round(value));
    setStep(previous => previous === next ? previous : next);
  }

  // Scroll-driven sequence on large screens: the pipeline collapses into the final composite.
  useEffect(() => {
    if (!cinema || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const element = root.current;
    const cursor = { value: 0 };
    const header = () => parseFloat(getComputedStyle(element).getPropertyValue("--kf-header")) || 88;
    const sequence = gsap.to(cursor, {
      value: 1, ease: "none",
      onUpdate: () => paint(Math.max(0, Math.min(3, (cursor.value - .16) / .62 * 3))),
      scrollTrigger: {
        trigger: element, start: () => `top top+=${header()}`,
        end: () => `+=${Math.max(1, element.offsetHeight - window.innerHeight + header())}`,
        scrub: .5, invalidateOnRefresh: true,
        onRefresh: self => { cursor.value = self.progress; paint(Math.max(0, Math.min(3, (self.progress - .16) / .62 * 3))); },
      },
    });
    return () => { sequence.scrollTrigger?.kill(); sequence.kill(); };
  }, [cinema]);

  // Everywhere else the breakdown plays itself once when it arrives, and each stage stays selectable.
  useEffect(() => {
    if (cinema || !frame.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio > .55), { threshold: [0, .55] });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [cinema]);
  const played = useRef(false);
  const auto = useRef<gsap.core.Timeline | null>(null);
  const chosen = useRef(false);
  useEffect(() => {
    if (cinema || !inView || played.current || !playing) return;
    played.current = true;
    let finished = false;
    const holder = { value: stageValue.current };
    const timeline = gsap.timeline({ delay: .7, onComplete: () => { finished = true; } });
    auto.current = timeline;
    [1, 2, 3].filter(target => target > holder.value).forEach((target, index) => timeline.to(holder, { value: target, duration: .95, ease: "none", onUpdate: () => paint(holder.value) }, `+=${index === 0 ? 0 : .55}`));
    // Interrupted by the menu, the player or a scroll away: pick up from the current stage next time.
    return () => { timeline.kill(); auto.current = null; if (!finished && !chosen.current) played.current = false; };
  }, [cinema, inView, playing]);
  useEffect(() => { if (!cinema) paint(reduced ? 0 : stageValue.current); }, [cinema, reduced]);
  useEffect(() => () => { tween.current?.kill(); }, []);

  function choose(index: number) {
    played.current = true; chosen.current = true;
    auto.current?.kill();
    tween.current?.kill();
    if (reduced || !playing) { paint(index); return; }
    const holder = { value: stageValue.current };
    tween.current = gsap.to(holder, { value: index, duration: .45 + Math.abs(index - holder.value) * .3, ease: "none", onUpdate: () => paint(holder.value) });
  }

  const heading = variant === "home" ? <>{t("Same wall.", "Samme vegg.")}<br />{t("New image.", "Nytt bilde.")}</> : <>{t("From plate", "Fra opptak")}<br />{t("to final image.", "til ferdig bilde.")}</>;

  return <section ref={root} className={`cg cg-${variant}`} id={variant === "home" ? "cgi" : undefined} data-cinema={cinema} aria-labelledby={`${slot}-title`}>
    <div className="cg-stage">
      <header className="cg-head">
        <h2 id={`${slot}-title`}>{heading}</h2>
        <p>{t("We built a CGI film cartridge into our own footage from Pauserommet: modelled, lit and animated in Blender, then composited into the frame.", "Vi bygde en CGI-filmrull inn i vårt eget opptak fra Pauserommet: modellert, lyssatt og animert i Blender, og komponert inn i bildet.")}</p>
      </header>

      <div className="cg-frame-box"><div className="cg-frame" ref={frame} data-step={step} data-preview-slot={slot}
        role="img" aria-label={t("A CGI study in four stages: the plate from Pauserommet, the 3D model and camera match, a lighting pass and the final composite of a 35mm film cartridge and running film strip.", "En CGI-studie i fire trinn: opptaket fra Pauserommet, 3D-modell og kamera-match, lys og skygge, og det ferdige bildet med en 35mm-filmrull og en løpende filmstripe.")}>
        {cgiPasses.map((pass, index) => <div key={pass.id} className={`cg-layer cg-layer-${pass.id}`} data-index={index}>
          {index > 0 && <span className="cg-edge" aria-hidden="true" />}
          <div className="cg-picture">
            {pass.id === "final"
              ? <MotionMedia media={media} active={attention && (cinema || inView)} className="cg-media" sizes="100vw" />
              : <picture><source media="(max-width: 700px)" srcSet={`/media/cgi-study/${pass.id}-mobile.webp`} /><img src={`/media/cgi-study/${pass.id}.webp`} alt="" loading="lazy" decoding="async" /></picture>}
          </div>
          <span className="cg-tag" aria-hidden="true"><b>{String(index + 1).padStart(2, "0")}</b>{locale === "nb" ? pass.nb : pass.en}</span>
        </div>)}
      </div></div>

      <div className="cg-foot">
        <ol className="cg-passes" aria-label={t("Stages", "Trinn")}>
          {cgiPasses.map((pass, index) => <li key={pass.id} data-state={index < step ? "done" : index === step ? "current" : "next"}>
            {cinema ? <span className="cg-pass" aria-current={index === step ? "step" : undefined}><b>{String(index + 1).padStart(2, "0")}</b><strong>{t(pass.en, pass.nb)}</strong><span>{t(pass.noteEn, pass.noteNb)}</span></span>
              : <button type="button" className="cg-pass" aria-current={index === step ? "step" : undefined} onClick={() => choose(index)}><b>{String(index + 1).padStart(2, "0")}</b><strong>{t(pass.en, pass.nb)}</strong><span>{t(pass.noteEn, pass.noteNb)}</span></button>}
          </li>)}
        </ol>
        {variant === "home" && <div className="cg-action"><p>{t("Our own study, not a client production.", "Egen studie, ikke et kundeprosjekt.")}</p><Link href="/services/3d-modellering">{t("3D and CGI", "3D og CGI")}<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.5" /></svg></Link></div>}
      </div>
    </div>
  </section>;
}
