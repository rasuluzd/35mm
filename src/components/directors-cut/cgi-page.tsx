"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MediaAsset } from "@/lib/projects";
import { cgiStudies, type CgiStudy } from "@/lib/cgi";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { BackLink, SiteFrame } from "./site-content";
import { CgiReel } from "./cgi-media";
import { Arrow, Delivery, MoreServices, pad, useSlot } from "./service-kit";
import "./service-cgi.css";

// 3D and CGI (/services/3d-modellering). The page opens on the build itself: the finished render and the wireframe of the
// very same frames, divided on the site's seam, which the visitor drags. The title is split the same way (outline where the
// model is, solid where it is finished). Then the reel with every shot named, and what the work is used for.
const LEAN = .055; // how far the seam leans, as a share of the picture's height

/** The finished render (left of the seam) and the wireframe (right) of one study. Both halves are drawn from one video
 *  (assets/cgi-cases/package.py puts them side by side), so they are always the same frame. Before the video has a
 *  picture, and with reduced motion, the poster is divided the same way. The seam is a range input: drag, press or arrows. */
function BuildWipe({ study, cut, onCut }: { study: CgiStudy; cut: number; onCut: (value: number) => void }) {
  const { t } = useLanguage(); const { slot, active } = useSlot();
  const canvas = useRef<HTMLCanvasElement>(null); const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const at = useRef(cut); const paint = useRef<() => void>(() => {});
  const media = useMemo<MediaAsset>(() => {
    const base = `/media/cgi-cases/${study.id}-build`;
    return { src: `${base}.mp4`, mobileSrc: `${base}-720.mp4`, poster: `${base}.webp`, mobilePoster: `${base}-720.webp`, aspectRatio: "8 / 5", position: "50% 50%", mobilePosition: "50% 50%", alt: "", status: "final" };
  }, [study.id]);
  useEffect(() => {
    const surface = canvas.current; if (!surface) return;
    type FrameVideo = HTMLVideoElement & { requestVideoFrameCallback?: (callback: () => void) => number; cancelVideoFrameCallback?: (handle: number) => void };
    const film = video as FrameVideo | null; const still = new Image();
    let handle = 0; let stopped = false;
    const draw = () => {
      const moving = film && film.readyState >= 2 && film.videoWidth > 0;
      if (!moving && !(still.complete && still.naturalWidth)) return;
      const source = moving ? film : still;
      const box = surface.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(box.width * dpr); const h = Math.round(box.height * dpr); if (!w || !h) return;
      if (surface.width !== w || surface.height !== h) { surface.width = w; surface.height = h; }
      const context = surface.getContext("2d"); if (!context) return;
      const sw = (moving ? film.videoWidth : still.naturalWidth) / 2; const sh = moving ? film.videoHeight : still.naturalHeight;
      const x = at.current * w; const lean = h * LEAN;
      context.drawImage(source, 0, 0, sw, sh, 0, 0, w, h);
      context.save(); context.beginPath();
      context.moveTo(x + lean, 0); context.lineTo(w, 0); context.lineTo(w, h); context.lineTo(x - lean, h); context.closePath(); context.clip();
      context.drawImage(source, sw, 0, sw, sh, 0, 0, w, h);
      context.restore();
      context.strokeStyle = "#dce2df"; context.lineWidth = Math.max(1, 1.5 * dpr);
      context.beginPath(); context.moveTo(x + lean, 0); context.lineTo(x - lean, h); context.stroke();
    };
    paint.current = draw; still.onload = draw;
    still.src = window.matchMedia("(max-width: 700px)").matches ? media.mobilePoster! : media.poster;
    const follow = () => { if (stopped) return; draw(); handle = film?.requestVideoFrameCallback ? film.requestVideoFrameCallback(follow) : requestAnimationFrame(follow); };
    if (film) follow();
    const sizes = new ResizeObserver(draw); sizes.observe(surface);
    return () => { stopped = true; sizes.disconnect(); still.onload = null; if (film?.cancelVideoFrameCallback) film.cancelVideoFrameCallback(handle); else cancelAnimationFrame(handle); };
  }, [video, media]);
  useEffect(() => { at.current = cut; paint.current(); }, [cut]);
  return <div className="cw-wipe" data-preview-slot={slot}>
    <MotionMedia media={media} active={active} priority className="cw-source" sizes="1px" onVideo={setVideo} />
    <canvas ref={canvas} role="img" aria-label={t(`${study.title.en}: the finished render and its wireframe, divided where the seam stands.`, `${study.title.nb}: ferdig render og wireframe, delt der sømmen står.`)} />
    <span className="cw-side cw-side-final" aria-hidden="true">{t("Finished", "Ferdig")}</span>
    <span className="cw-side cw-side-model" aria-hidden="true">{t("Model", "Modell")}</span>
    <span className="cw-grip" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m8 7-5 5 5 5m8-10 5 5-5 5" stroke="currentColor" strokeWidth="1.7" /></svg></span>
    <input className="cw-range" type="range" min="0" max="100" step="1" value={Math.round(cut * 100)} onChange={event => onCut(Number(event.target.value) / 100)}
      aria-label={t("Move the seam between the finished render and the model", "Flytt sømmen mellom ferdig render og modell")} />
  </div>;
}

export function ModellingPage() {
  const { locale, t } = useLanguage();
  const [id, setId] = useState<CgiStudy["id"]>("product"); const [cut, setCut] = useState(.52);
  const study = cgiStudies.find(item => item.id === id)!;
  const title = t("3D and CGI", "3D og CGI");
  const uses = [t("Packshots without a photo shoot", "Packshots uten fotografering"), t("Logos and titles in 3D", "Logoer og titler i 3D"), t("Sets that don't exist", "Kulisser som ikke finnes"), t("CGI in filmed footage", "CGI i filmede opptak")];
  return <SiteFrame className="sx-page cw-page" type="3D modelling">
    <header className="cw-open" style={{ "--cut": cut } as CSSProperties}>
      <div className="cw-copy">
        <BackLink href="/services">{t("All services", "Alle tjenester")}</BackLink>
        <h1 data-text={title}>{title}</h1>
        <p className="cw-lead">{t("Products and logos in 3D. No photo shoot, and every angle is possible.", "Produkter og logoer i 3D. Ingen fotografering, og produktet kan vises fra alle kanter.")}</p>
        <Link className="cw-ask" href={`/contact?type=${encodeURIComponent("3D modelling")}`}>{t("Get a quote on 3D", "Få tilbud på 3D")}<Arrow /></Link>
        {/* Three studies; the one chosen is the one on the stage. */}
        <ol className="cw-studies" aria-label={t("Studies", "Studier")}>{cgiStudies.map((item, index) => <li key={item.id}>
          <button type="button" aria-pressed={item.id === id} onClick={() => setId(item.id)}><span aria-hidden="true">{pad(index + 1)}</span><strong>{item.title[locale]}</strong><em>{item.lead[locale]}</em></button>
        </li>)}</ol>
      </div>
      <div className="cw-stage">
        <BuildWipe study={study} cut={cut} onCut={setCut} />
        <p className="cw-hint">{t("Drag the seam: the model on one side, the finished picture on the other.", "Dra i sømmen: modellen på den ene siden, det ferdige bildet på den andre.")}</p>
      </div>
    </header>

    <section className="cw-reel" aria-labelledby="cw-reel-title">
      <div className="cw-reel-head"><h2 id="cw-reel-title">{t("The reel", "Reelen")}</h2><p>{t("Six shots, 0:24", "Seks bilder, 0:24")}</p></div>
      <CgiReel variant="list" sizes="(max-width: 899px) 100vw, 34vw" />
    </section>

    <Delivery title={t("Used for", "Brukes til")} items={uses} />
    <MoreServices current="3d-modellering" />
  </SiteFrame>;
}
