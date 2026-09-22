"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { FilmPlayer } from "../film-player";
import type { MediaAsset } from "@/lib/projects";
import "./beyond-the-frame.css";

const film: MediaAsset = {
  src: "/media/beyond-frame/film.mp4",
  poster: "/media/beyond-frame/poster.webp",
  aspectRatio: "16 / 9", position: "center", mobilePosition: "center",
  alt: "A figure emerges from a freight lift into a monumental blue night environment.",
  status: "final",
};
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => n * n * (3 - 2 * n);

function Arrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={down ? { transform: "rotate(90deg)" } : undefined}><path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.35" /></svg>;
}

/** The film's camera, talent and reflections move together; scroll only reveals its world. */
export function BeyondTheFrame() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef(0);
  const drawFrame = useRef<() => void>(() => {});
  const { t } = useLanguage();
  const { reduced, playing } = useMotion();
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const quiet = reduced || paused || !playing;

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: "70% 0px" });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = section.current;
    const pin = stage.current;
    const player = video.current;
    if (!root || !pin || !player) return;
    let scheduled = 0;
    let desiredTime = 0;

    // Serialize seeks: a quick wheel gesture updates the destination, never builds a decode queue.
    const seek = () => {
      if (player.readyState < 1 || !Number.isFinite(player.duration) || player.seeking) return;
      desiredTime = Math.min(player.duration - 0.045, progress.current * player.duration);
      if (Math.abs(player.currentTime - desiredTime) > 0.022) player.currentTime = Math.max(0, desiredTime);
    };
    const draw = () => {
      scheduled = 0;
      const bounds = root.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      if (reduced) progress.current = 1;
      else if (!quiet) progress.current = clamp((top - bounds.top) / Math.max(1, root.offsetHeight - pin.offsetHeight));
      const p = progress.current;
      const opening = ease(clamp((p - 0.16) / 0.57));
      const departure = ease(clamp((p - 0.10) / 0.29));
      root.style.setProperty("--btf-open", opening.toFixed(4));
      root.style.setProperty("--btf-leave", departure.toFixed(4));
      root.style.setProperty("--btf-progress", p.toFixed(4));
      root.style.setProperty("--btf-boundary", (Math.sin(clamp((p - .16) / .7) * Math.PI) * .45).toFixed(4));
      root.dataset.phase = p < .25 ? "frame" : p < .74 ? "opening" : "world";
      seek();
    };
    const schedule = () => { if (!scheduled) scheduled = requestAnimationFrame(draw); };
    drawFrame.current = schedule;
    const afterSeek = () => { if (!quiet) seek(); };
    player.addEventListener("seeked", afterSeek);
    player.addEventListener("loadedmetadata", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(pin);
    draw();
    return () => {
      cancelAnimationFrame(scheduled);
      resize.disconnect();
      player.removeEventListener("seeked", afterSeek);
      player.removeEventListener("loadedmetadata", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      drawFrame.current = () => {};
    };
  }, [quiet, reduced]);

  return <section ref={section} className="btf" id="work" aria-labelledby="btf-title" data-quiet={quiet} data-reduced={reduced} data-phase="frame" data-ready={ready && !failed}>
    <div ref={stage} className="btf-stage">
      <div className="btf-world" aria-hidden="true">
        <Image src={reduced ? "/media/beyond-frame/end.webp" : film.poster} alt="" fill unoptimized sizes="100vw" className="btf-poster" />
        <video ref={video} className="btf-film" src={near && !reduced ? film.src : undefined} preload="auto" muted playsInline disablePictureInPicture tabIndex={-1} onLoadStart={() => setReady(false)} onLoadedData={() => { setReady(true); setFailed(false); drawFrame.current(); }} onError={() => setFailed(true)} />
        <div className="btf-exposure" />
      </div>

      <div className="btf-frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="btf-old-boundary" aria-hidden="true" />
      <div className="btf-copy">
        <h2 id="btf-title">{t("We build", "Vi bygger")}{" "}<br />{t("worlds.", "verdener.")}</h2>
        <p>{t("From what we film.\nTo what we imagine.", "Fra det vi filmer.\nTil det vi forestiller oss.")}</p>
        <span className="btf-scroll-hint"><Arrow down />{t("Scroll beyond the frame", "Rull utenfor rammen")}</span>
      </div>

      <div className="btf-scene-description" role="img" aria-label={t("A blue-lit freight lift opens into an immense night environment. A CGI figure walks into the space, with a shadow and reflection across the wet floor.", "En blåbelyst lasteheis åpner seg mot et enormt nattlandskap. En CGI-skikkelse går ut i rommet, med skygge og refleksjon over det våte gulvet.")} />

      <div className="btf-controls">
        <span className="btf-chapter" aria-hidden="true"><span>{t("A frame", "Et utsnitt")}</span><span>{t("The world opens", "Rommet åpner seg")}</span><span>{t("Beyond the frame", "Utenfor rammen")}</span></span>
        {!reduced && <button className="btf-pause" type="button" onClick={() => setPaused(value => !value)} disabled={!playing} aria-pressed={paused} aria-label={paused ? t("Resume scroll animation", "Fortsett scrollanimasjonen") : t("Pause scroll animation", "Sett scrollanimasjonen på pause")}>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">{paused ? <path d="m7 4 8 6-8 6V4Z" stroke="currentColor" strokeWidth="1.3" /> : <path d="M7 4v12M13 4v12" stroke="currentColor" strokeWidth="1.3" />}</svg>
          <span>{paused ? t("Resume", "Fortsett") : t("Pause", "Pause")}</span>
        </button>}
      </div>

      <div className="btf-caption">
        <div className="btf-film-title"><span>{t("Beyond the frame", "Utenfor rammen")}</span><small>{t("An original CGI film", "En original CGI-film")}</small></div>
        <FilmPlayer film={film} title={t("Beyond the frame / CGI", "Utenfor rammen / CGI")} playLabel={t("Watch film", "Se filmen")} />
      </div>
      <div className="btf-timeline" aria-hidden="true"><span /></div>
      {failed && <p className="btf-load-note" role="status">{t("The scroll film could not load. Try the film player below.", "Scrollfilmen kunne ikke lastes. Prøv filmspilleren under.")}</p>}
    </div>
    <div className="btf-exit"><p>{t("The frame is just the beginning.", "Bildet er bare begynnelsen.")}</p><Link href="/work">{t("Explore our films", "Utforsk filmene våre")}<Arrow /></Link></div>
  </section>;
}
