"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotion } from "../motion-provider";
import "./inside-frame.css";

// All raster planes share one camera and composition. These are concept assets,
// not a claimed breakdown of an existing client production.
const sceneAssets = {
  car: {
    finished: "/media/section-demos/shot.jpg",
    environment: "/media/section-demos/shot-environment.jpg",
    subject: "/media/section-demos/shot-subject.png",
    light: null,
  },
  room: {
    finished: "/media/section-demos/blender-final.png",
    environment: "/media/section-demos/blender-environment.png",
    subject: "/media/section-demos/blender-foreground.png",
    light: "/media/section-demos/blender-light.png",
  },
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => value * value * (3 - 2 * value);

function separationAt(progress: number) {
  if (progress < 0.12) return 0;
  if (progress < 0.48) return ease((progress - 0.12) / 0.36);
  if (progress < 0.72) return 1;
  return 1 - ease(clamp((progress - 0.72) / 0.25));
}

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" stroke="currentColor" strokeWidth="1.3" /></svg>;
}

export function InsideFrame() {
  const section = useRef<HTMLElement>(null);
  const { reduced, paused: globalPaused, playing } = useMotion();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manual, setManual] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [scene, setScene] = useState<keyof typeof sceneAssets>("car");
  const assets = sceneAssets[scene];
  const room = scene === "room";
  const quiet = reduced || globalPaused || paused || !playing;
  const spread = manual ?? separationAt(scrollProgress);
  const open = spread > 0.5;

  useEffect(() => {
    if (quiet || manual !== null) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const node = section.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const pin = node.querySelector<HTMLElement>(".fd-shot-pin");
      const stickyTop = pin ? parseFloat(getComputedStyle(pin).top) || 0 : 0;
      const travel = Math.max(1, rect.height - (pin?.offsetHeight ?? window.innerHeight));
      setScrollProgress(clamp((stickyTop - rect.top) / travel));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [quiet, manual]);

  const style = {
    "--fd-shot-open": spread,
    "--fd-shot-label": clamp((spread - 0.2) / 0.6),
    "--fd-shot-beauty": 1 - clamp(spread * 5),
  } as CSSProperties;

  return <section ref={section} id="work" className="fd-shot" style={style} data-scene={scene} data-manual={manual !== null} data-quiet={quiet} aria-labelledby="fd-shot-title">
    <div className="fd-shot-pin">
      <div className="fd-shot-overline">
        <span>Gjennom bildet</span>
        <button type="button" className="fd-shot-pause" disabled={reduced || globalPaused} onClick={() => setPaused(value => !value)} aria-pressed={paused}>
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">{quiet ? <path d="m6 3 8 6-8 6V3Z" stroke="currentColor" strokeWidth="1.2" /> : <path d="M6 3v12M12 3v12" stroke="currentColor" strokeWidth="1.2" />}</svg>
          <span>{reduced || globalPaused ? "Bevegelse av" : paused ? "Fortsett" : "Pause"}</span>
        </button>
      </div>

      <div className="fd-shot-composition">
        <div className="fd-shot-copy">
          <h2 id="fd-shot-title">Mer enn<br />det du{" "}<br /><span>ser.</span></h2>
          <p>Ett bilde.<br />En hel verden bak.</p>
          <div className="fd-shot-scroll-note" aria-hidden="true"><span />{manual !== null ? "Du styrer bildet" : quiet ? "Utforsk med knappene" : "Rull for å åpne bildet"}</div>
        </div>

        <div className="fd-shot-visual">
          <div className="fd-shot-stage" role="img" aria-label={room ? (open ? "En egenbygd blå 3D-tunnel åpnet i separate lag for miljø, arkitektur og lys." : "En egenbygd 3D-tunnel med blått lys og våte refleksjoner.") : (open ? "En nattlig bilscene åpnet i rommet: miljø, motiv og fargebehandling vises som separate lag." : "En filmatisk bilscene i et blått byrom om natten.")}>
            <div className="fd-shot-registration" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="fd-shot-planes" aria-hidden="true">
              <div className="fd-shot-plane fd-shot-environment">
                <Image src={assets.environment} alt="" fill unoptimized sizes="(max-width: 800px) 94vw, 75vw" />
                <span className="fd-shot-plane-label"><span>Miljø</span><small>Verden rundt motivet</small></span>
              </div>
              <div className="fd-shot-plane fd-shot-subject">
                <Image src={assets.subject} alt="" fill unoptimized sizes="(max-width: 800px) 94vw, 75vw" />
                <span className="fd-shot-plane-label"><span>{room ? "Arkitektur" : "Motiv"}</span><small>{room ? "Rom, form og dybde" : "Tilstedeværelse og detaljer"}</small></span>
              </div>
              <div className="fd-shot-plane fd-shot-light">
                {assets.light ? <Image src={assets.light} alt="" fill unoptimized sizes="(max-width: 800px) 94vw, 75vw" /> : <div className="fd-shot-light-field" />}
                <span className="fd-shot-plane-label"><span>{room ? "Lys" : "Atmosfære"}</span><small>Farge. Lys. Følelse.</small></span>
              </div>
              <div className="fd-shot-beauty">
                <Image src={assets.finished} alt="" fill unoptimized sizes="(max-width: 800px) 94vw, 75vw" />
              </div>
            </div>
          </div>

          <div className="fd-shot-caption"><span>{room ? "Original romstudie / Blender" : "Generert konseptstudie / 35mm"}</span><span>{open ? "Bildet, åpnet." : "Alle lag. Ett uttrykk."}</span></div>
          <div className="fd-shot-interaction">
            <div className="fd-shot-actions" aria-label="Utforsk bildet">
              <button type="button" aria-pressed={open} onClick={() => setManual(1)}>Se lagene<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 10 9 5 9-5M3 15l9 5 9-5M3 5l9 5 9-5" stroke="currentColor" strokeWidth="1.3" /></svg></button>
              <button type="button" aria-pressed={!open} onClick={() => setManual(0)}>Samle bildet<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4h6M4 4v6m16-6h-6m6 0v6M4 20h6m-6 0v-6m16 6h-6m6 0v-6" stroke="currentColor" strokeWidth="1.3" /></svg></button>
            </div>
            {manual !== null && !quiet ? <button type="button" className="fd-shot-follow" onClick={() => setManual(null)}>Følg scroll igjen</button> : <span className="fd-shot-follow-note">Prøv bildet selv</span>}
          </div>
          <div className="fd-shot-scenes" role="group" aria-label="Velg motiv">
            <span>Velg motiv</span>
            <button type="button" aria-pressed={!room} onClick={() => setScene("car")}>Bilscene</button>
            <button type="button" aria-pressed={room} onClick={() => setScene("room")}>Rom i 3D</button>
          </div>
        </div>
      </div>

      <div className="fd-shot-close">
        <p>{room ? <>Egenbygd 3D-scene.<br />Lagene viser rommets oppbygning.</> : <>Generert konseptbilde.<br />Lagdelingen illustrerer opplevelsen.</>}</p>
        <Link href="/utforsk/filmrom/utenfor-rammen#work"><span>Den andre retningen</span><strong>Utenfor rammen</strong><Arrow /></Link>
      </div>
    </div>
  </section>;
}
