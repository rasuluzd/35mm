"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "../motion-provider";
import "./beyond-frame.css";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

function WorldArrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={down ? "fd-world-arrow-down" : undefined}><path d="M5 16h21m-9-9 9 9-9 9" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function SequenceIcon({ stop = false }: { stop?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{stop ? <path d="M7 7h10v10H7z" stroke="currentColor" strokeWidth="1.5" /> : <path d="m8 5 10 7-10 7V5Z" stroke="currentColor" strokeWidth="1.5" />}</svg>;
}

/** Isolated study: a photographic frame opens into a full cinematic environment. */
export function BeyondFrame() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const autoFrame = useRef(0);
  const { reduced, playing } = useMotion();
  const [sequencePlaying, setSequencePlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const element = section.current;
    const stage = scene.current;
    if (!element || !stage) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const distance = Math.max(1, element.offsetHeight - stage.offsetHeight);
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = reduced ? 1 : clamp((stickyTop - bounds.top) / distance);
      const opening = ease(clamp((progress - 0.06) / 0.78));
      const title = 1 - ease(clamp((progress - 0.04) / 0.42));
      const finish = ease(clamp((progress - 0.59) / 0.25));
      element.style.setProperty("--fd-world-progress", progress.toFixed(4));
      element.style.setProperty("--fd-world-open", opening.toFixed(4));
      element.style.setProperty("--fd-world-title", title.toFixed(4));
      element.style.setProperty("--fd-world-end", finish.toFixed(4));
      element.dataset.phase = progress < 0.24 ? "frame" : progress < 0.8 ? "opening" : "world";
    };
    const schedule = () => {
      if (!frame && (playing || reduced)) frame = requestAnimationFrame(draw);
    };
    // Pausing preserves the current composition; reduced motion receives the final shot.
    if (playing || reduced || !element.style.getPropertyValue("--fd-world-progress")) draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [playing, reduced]);

  useEffect(() => {
    if (!sequencePlaying || !playing || reduced) return;
    const element = section.current;
    const stage = scene.current;
    if (!element || !stage) return;
    const start = element.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
    const distance = Math.max(1, element.offsetHeight - stage.offsetHeight);
    let startTime = 0;
    const stop = () => {
      cancelAnimationFrame(autoFrame.current);
      setSequencePlaying(false);
    };
    const stopForKey = (event: KeyboardEvent) => {
      if (["Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End", "Tab"].includes(event.key)) stop();
    };
    window.scrollTo({ top: start, behavior: "instant" });
    const advance = (time: number) => {
      if (!startTime) startTime = time;
      const progress = clamp((time - startTime) / 5400);
      window.scrollTo({ top: start + distance * ease(progress), behavior: "instant" });
      if (progress < 1) autoFrame.current = requestAnimationFrame(advance);
      else setSequencePlaying(false);
    };
    autoFrame.current = requestAnimationFrame(advance);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stopForKey);
    return () => {
      cancelAnimationFrame(autoFrame.current);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stopForKey);
    };
  }, [sequencePlaying, playing, reduced]);

  return <div className="fd-world-demo">
    <section ref={section} id="work" className="fd-world" data-reduced={reduced} data-phase="frame" aria-labelledby="fd-world-title">
      <div ref={scene} className="fd-world-stage">
        <div className="fd-world-image-clip">
          {/* A single full composition keeps the opening spatially coherent. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fd-world-image" src="/media/section-demos/world.jpg" alt="En skikkelse i en monumental industriverden, med blått filmlys og refleksjoner i det våte gulvet." width="1672" height="941" loading="eager" decoding="async" onError={() => setImageFailed(true)} />
          <div className="fd-world-image-shade" aria-hidden="true" />
        </div>
        <div className="fd-world-frame" aria-hidden="true"><span /><span /><span /><span /></div>
        <div className="fd-world-frame-echo" aria-hidden="true" />

        <div className="fd-world-meta">
          <span>35mm / Visuell konseptstudie</span>
          <span className="fd-world-phase" aria-hidden="true"><span>Et utsnitt</span><span>Rammen åpner seg</span><span>En hel verden</span></span>
          <span>Film + CGI</span>
        </div>

        <h2 id="fd-world-title" className="fd-world-title"><span>Utenfor</span><span>rammen.</span></h2>

        <div className="fd-world-invitation">
          <p>Et bilde er bare<br />begynnelsen.</p>
          {!reduced && <span className="fd-world-scroll"><WorldArrow down />Skroll. Verden åpner seg.</span>}
        </div>

        <div className="fd-world-finish" aria-hidden="true">
          <p className="fd-world-finish-title"><span>Vi bygger</span><span>verdener.</span></p>
          <p className="fd-world-finish-copy">Fra det vi filmer.<br />Til det vi forestiller oss.</p>
        </div>

        <div className="fd-world-bottom">
          <span className="fd-world-study-note">Konseptvisual · Ikke et kundearbeid</span>
          {!reduced && <button className="fd-world-sequence" type="button" onClick={() => setSequencePlaying(value => !value)} disabled={!playing} aria-pressed={sequencePlaying}>
            <SequenceIcon stop={sequencePlaying} /><span>{sequencePlaying ? "Stopp sekvensen" : "Spill sekvensen"}</span>
          </button>}
          {reduced && <span className="fd-world-reduced-note">Sluttbilde · redusert bevegelse</span>}
        </div>
        {imageFailed && <p className="fd-world-image-error" role="status">Konseptbildet kunne ikke lastes. Last siden på nytt for å se scenen.</p>}
      </div>
    </section>
    <div className="fd-world-outro">
      <div><p>Rammen åpner seg.<br /><span>Historien fortsetter.</span></p><span>En studie i rom, skala og filmatisk dybde.</span></div>
      <Link href="/utforsk/filmrom/gjennom-bildet#work"><span>Se den andre retningen<strong>Gjennom bildet</strong></span><WorldArrow /></Link>
    </div>
  </div>;
}
