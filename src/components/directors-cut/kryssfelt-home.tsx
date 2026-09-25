"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import { originalFilm } from "@/lib/original-films";
import { openingEdits, openingFilms } from "@/lib/home-program";
import { MotionMedia } from "../motion-media";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Attention, FilmField } from "./film-field";
import { DirectorsShell, Mark } from "./shared";
import { SplitNavigation } from "./navigation";
import { KlippetWork } from "./klippet-work";
import { loadScrollMotion } from "./scroll-motion";
import { CUE, HOLD, LAST_FRAME, STILL, cue, cut, due, openingProgramme, planes, release, type Plane, type Programme } from "@/lib/opening-reel";
import "./kryssfelt-home.css";

// Each hero edit brings its own first frames and a portrait cut for phones, so each still opens on its loop's picture.
const openingMedia = openingFilms.map(id => ({ ...originalFilm(id).media, ...openingEdits[id] }));

const filmIndex = (id: string | undefined) => openingFilms.findIndex(film => film === id);

/** The scroll withdrawal holds still while the menu, the player or a manual pause has the screen. */
function holdScroll(timeline: gsap.core.Timeline | null, playing: boolean) {
  const trigger = timeline?.scrollTrigger;
  if (playing) trigger?.enable(false, false);
  else { trigger?.disable(false, false); trigger?.getTween()?.pause(); }
}

function KryssfeltOpening() {
  const { t } = useLanguage();
  const { playing, reduced } = useMotion();
  const [programme, setProgramme] = useState(() => openingProgramme(openingFilms.length));
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const playingNow = useRef(playing);
  const slot = useId();
  const active = useContext(Attention) === slot;
  const running = active && playing;

  // The edit follows the pictures themselves: each plane's time left is read from its video every frame.
  useEffect(() => {
    if (!running) return;
    const waits = { main: { film: "", waited: 0 }, companion: { film: "", waited: 0 } };
    const holds = { main: { film: "", since: 0 }, companion: { film: "", since: 0 } };
    // One request per change: the reducers ignore stale ones, this keeps them from being sent every frame.
    const sent = { main: "", companion: "" };
    const send = (plane: Plane, key: string, update: (programme: Programme) => Programme) => {
      if (sent[plane] === key) return;
      sent[plane] = key; setProgramme(update);
    };
    let frame = 0; let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const step = Math.min(now - last, 100) / 1000; last = now;
      const left = { main: 0, companion: 0 }; const films = { main: -1, companion: -1 };
      for (const plane of planes) {
        const layer = (role: string) => root.current?.querySelector<HTMLElement>(`.kf-plane-${plane} > [data-role="${role}"]`);
        const current = layer("current"); const id = current?.dataset.film;
        if (!current || !id) return;
        const video = current.querySelector("video");
        const started = !!video && video.currentTime > 0 && Number.isFinite(video.duration);
        const wait = waits[plane];
        if (wait.film !== id) { wait.film = id; wait.waited = 0; }
        if (!started) wait.waited += step;
        left[plane] = started ? video.duration - video.currentTime : STILL - wait.waited;
        films[plane] = filmIndex(id);
        // The finished film goes once the new one is moving, or after HOLD at the most.
        const finished = layer("outgoing")?.dataset.film;
        if (finished) {
          const hold = holds[plane];
          if (hold.film !== finished) { hold.film = finished; hold.since = now; }
          const gone = filmIndex(finished);
          if (started || now - hold.since > HOLD * 1000) send(plane, `release:${finished}`, programme => release(programme, plane, gone));
        }
      }
      const cuts = due(left);
      for (const plane of planes) {
        const film = films[plane];
        if (cuts[plane] <= LAST_FRAME) send(plane, `cut:${film}`, programme => cut(programme, plane, film));
        else if (cuts[plane] <= CUE) send(plane, `cue:${film}`, programme => cue(programme, plane, film));
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      // A paused hero comes back on the films it stopped on, not on a finished one.
      setProgramme(programme => planes.reduce((next, plane) => next[plane].outgoing === null ? next : { ...next, [plane]: { ...next[plane], outgoing: null } }, programme));
    };
  }, [running]);

  useEffect(() => {
    if (!root.current || reduced) return;
    let context: gsap.Context | undefined;
    let cancelled = false;
    void loadScrollMotion().then(gsap => {
      if (cancelled || !root.current) return;
      context = gsap.context(() => {
        // The hero completes its own composition before the film programme starts.
        timeline.current = gsap.timeline({ scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom 24%", scrub: .25,
        } })
          .to(".kf-opening-mark", { yPercent: -32, scale: .86, opacity: 0, duration: .6, ease: "power1.in" }, 0)
          .to(".kf-opening-caption", { y: -18, opacity: 0, duration: .32, ease: "power1.in" }, 0)
          .to(".kf-opening-pictures", { yPercent: 12, duration: 1, ease: "none" }, 0)
          .to(".kf-plane-main", { scale: 1.055, duration: 1, ease: "none" }, 0);
      }, root);
      holdScroll(timeline.current, playingNow.current);
    });
    return () => { cancelled = true; context?.revert(); timeline.current = null; };
  }, [reduced]);

  useEffect(() => {
    playingNow.current = playing;
    holdScroll(timeline.current, playing);
  }, [playing, reduced]);

  function planeMedia(plane: Plane) {
    const reel = programme[plane];
    // Bottom to top: the next film on its first frame, the film on screen, and a finished film covering the cut.
    const layers: { index: number; role: "cued" | "current" | "outgoing" }[] = [];
    if (reel.cued !== null) layers.push({ index: reel.cued, role: "cued" });
    layers.push({ index: reel.film, role: "current" });
    if (reel.outgoing !== null && running) layers.push({ index: reel.outgoing, role: "outgoing" });
    return layers.map(({ index, role }) => <div key={openingFilms[index]} data-film={openingFilms[index]} data-role={role} className="kf-reel-frame">
      {/* Both opening films load at once; the main plane is the larger picture, so it alone asks for bandwidth first. */}
      <MotionMedia media={openingMedia[index]} active={active && role !== "cued"} cue={role === "cued"} loop={false}
        priority={plane === "main" && role === "current" ? true : "eager"} className="kf-opening-media" />
    </div>);
  }

  return <section className="kf-opening" ref={root} aria-label={t("35mm — film and creative production", "35mm — film og kreativ produksjon")}>
    <div className="kf-opening-frame" data-preview-slot={slot}>
      <div className="kf-opening-pictures" aria-hidden="true">
        <div className="kf-plane-main">{planeMedia("main")}</div>
        <div className="kf-plane-companion">{planeMedia("companion")}</div>
      </div>
      <div className="kf-opening-shade" aria-hidden="true" />
      <h1 className="kf-opening-mark"><Mark /><span className="sr-only">{t("Film and creative production", "Film og kreativ produksjon")}</span></h1>
      <div className="kf-opening-caption"><p>{t("Film, commercials and CGI for brands, agencies and artists.", "Film, reklame og CGI for merkevarer, byråer og artister.")}</p><a href="#work">{t("Watch the work", "Se arbeidet")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></a></div>
    </div>
  </section>;
}

export function KryssfeltExperience() {
  return <DirectorsShell concept="second fc-cut fc-dybde bf-site ss-system dy-system kf-site" navigation={<SplitNavigation concise />}>
    <FilmField className="kf-home"><KryssfeltOpening /><KlippetWork /></FilmField>
  </DirectorsShell>;
}
