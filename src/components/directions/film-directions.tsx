"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/projects";
import { categoryLabel, localizedProject } from "@/lib/language";
import { MotionMedia } from "../motion-media";
import { MotionToggle, useMotion } from "../motion-provider";
import { useLanguage } from "../language-provider";
import { Arrow } from "../icons";

export function CinemaDirection() {
  const { locale, t } = useLanguage(); const { playing, reduced } = useMotion();
  const cuts = [projects[2], projects[0], projects[3]].map(project => localizedProject(project, locale));
  const [cut, setCut] = useState(0); const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!playing || !root.current) return;
    let visible = true; const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); observer.observe(root.current);
    const timer = window.setInterval(() => { if (visible && !document.hidden) setCut(value => (value + 1) % 3); }, 7000);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [playing]);
  return <div className={`v-cinema ${playing && !reduced ? "v-cinema--playing" : ""}`}>
    <section className="v-cinema-opening" ref={root} aria-labelledby="cinema-title">
      <div className="v-cinema-screen">{cuts.map((project, index) => <div className={`v-cinema-cut ${index === cut ? "is-active" : ""}`} key={project.slug} aria-hidden={index !== cut}><MotionMedia media={project.hero} active={index === cut} priority={index === 0} /></div>)}</div>
      <div className="v-cinema-titles"><h1 id="cinema-title">{t("Make it", "Helt til")}<br /><em>{t("stay.", "det sitter.")}</em></h1><p>{t("Direction. People. Places.\nImages you carry with you.", "Regi. Mennesker. Steder.\nBilder du tar med deg videre.")}</p></div>
      <div className="v-cinema-controls"><div className="v-cinema-cuts" aria-label={t("Choose scene", "Velg scene")}>{cuts.map((project, index) => <button key={project.slug} onClick={() => setCut(index)} aria-pressed={cut === index}>{project.title}</button>)}</div><MotionToggle /></div>
      <a className="v-cinema-discover" href="#cinema-selection">{t("Enter the films", "Inn i filmene")}<Arrow className="arrow-down" /></a>
    </section>
    <section className="v-cinema-intro"><p>{t("35MM is the film and visual production label by Syntax.", "35MM er film- og produksjonsselskapet fra Syntax.")}</p><h2>{t("From the first\nwhat if.", "Fra det første\ntenk om.")}<br /><span>{t("To the last cut.", "Til siste klipp.")}</span></h2><Link href="/studio">{t("Meet the studio", "Bli kjent med studioet")}<Arrow diagonal /></Link></section>
    <section className="v-cinema-selection" id="cinema-selection" aria-labelledby="cinema-films"><div className="v-cinema-selection-title"><h2 id="cinema-films">{t("Different worlds.\nOne point of view.", "Ulike verdener.\nEtt blikk.")}</h2><p>{t("Four licensed motion studies.\nAn exploration of the films to come.", "Fire lisensierte filmstudier.\nEn utforskning av filmene som skal komme.")}</p></div>
      {[projects[0], projects[1]].map((item, index) => { const project = localizedProject(item, locale); return <Link href={`/work/${project.slug}`} className={`v-cinema-project v-cinema-project--${index}`} key={project.slug}><div><MotionMedia media={project.hero} /><Arrow diagonal /></div><h3>{project.title}</h3><span>{categoryLabel(project.category, locale)} / {t("Study", "Studie")}</span></Link>; })}
    </section>
    <DirectionEnding />
  </div>;
}

export function CurrentDirection() {
  const { locale, t } = useLanguage(); const [scene, setScene] = useState(0);
  const choices = [projects[1], projects[0], projects[3]].map(item => localizedProject(item, locale));
  const project = choices[scene];
  return <div className="v-current">
    <section className="v-current-opening" aria-labelledby="current-title">
      <h1 id="current-title"><span>{t("Feel", "Kjenn")}</span><span>{t("it.", "det.")}</span></h1>
      <div className="v-current-frame" key={project.slug}><MotionMedia media={project.hero} priority /><Link href={`/work/${project.slug}`} aria-label={`${t("Explore", "Utforsk")} ${project.title}`}><Arrow diagonal /></Link><span>{project.title} / {t("Motion study", "Filmstudie")}</span></div>
      <div className="v-current-side"><p>{t("Films with pulse.\nPeople with presence.", "Film med puls.\nFolk med nærvær.")}</p><a href="#current-films">{t("Explore", "Utforsk")}<Arrow className="arrow-down" /></a></div>
      <div className="v-current-controls"><div>{choices.map((choice, index) => <button key={choice.slug} onClick={() => setScene(index)} aria-pressed={scene === index}>{categoryLabel(choice.category, locale)}</button>)}</div><MotionToggle /></div>
    </section>
    <section className="v-current-statement"><p>{t("Commercials. Music videos. Fashion & culture.", "Reklamefilm. Musikkvideo. Mote og kultur.")}</p><h2>{t("Ideas are good.", "Ideer er bra.")}<br /><span>{t("Let's make them move.", "La oss få dem til å bevege seg.")}</span></h2><Link href="/contact">{t("Start a project", "Start et prosjekt")}<Arrow diagonal /></Link></section>
    <section className="v-current-films" id="current-films" aria-labelledby="current-films-title"><div className="v-current-films-top"><h2 id="current-films-title">{t("Keep\nlooking.", "Se\nvidere.")}</h2><p>{t("Licensed temporary studies.\nNo invented client work.", "Lisensierte, midlertidige studier.\nEt blikk på uttrykket vi utforsker.")}</p></div>
      {[projects[0], projects[2], projects[3]].map((item, index) => { const film = localizedProject(item, locale); return <Link key={film.slug} href={`/work/${film.slug}`} className={`v-current-project v-current-project--${index}`}><figure><Image src={film.hero.poster} alt={film.hero.alt} fill sizes="(max-width:700px) 90vw, 55vw" /><Arrow diagonal /></figure><div><h3>{film.title}</h3><span>{categoryLabel(film.category, locale)}</span></div></Link>; })}
    </section>
    <DirectionEnding />
  </div>;
}

function DirectionEnding() {
  const { t } = useLanguage();
  return <footer className="direction-ending"><p>{t("A thought. A place. A person.\nThat's enough to start.", "En tanke. Et sted. Et menneske.\nDet er nok til å starte.")}</p><Link href="/contact">{t("Shall we?", "Skal vi?")}<Arrow diagonal /></Link><div><Image src="/brand/35mm.svg" alt="35MM" width={156} height={51} /><span>{t("Film & visual production by Syntax.", "Film og visuell produksjon fra Syntax.")}</span><Link href="/work">{t("All films", "Alle filmer")}</Link></div></footer>;
}
