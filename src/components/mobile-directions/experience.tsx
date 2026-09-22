"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Opening } from "@/components/directors-cut/bildefelt";
import { Attention, FilmField } from "@/components/directors-cut/film-field";
import { DirectorsShell, FilmTrigger, Mark, PlayIcon } from "@/components/directors-cut/shared";
import { MotionMedia } from "@/components/motion-media";
import { MotionPreference, useMotion } from "@/components/motion-provider";
import { directionBase, mobileServices, type MobileDirection } from "@/lib/mobile-directions";
import { originalFilm } from "@/lib/original-films";
import { workNotes } from "@/lib/work-notes";
import { contactEmail } from "@/lib/site";

const asset = (name: string) => `/media/mobile-directions/${name}.webp`;
const names: Record<string, string> = { "the-team": "The team", ilden: "Ilden puster liv", jewels: "Grillz" };
function Arrow() { return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.4" /></svg>; }
function Close() { return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.4" /></svg>; }

function MobileNavigation({ direction, project = false }: { direction: MobileDirection; project?: boolean }) {
  const base = directionBase(direction); const router = useRouter();
  const { setPlayerOpen } = useMotion(); const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null); const [open, setOpen] = useState(false); const [pastHero, setPastHero] = useState(project);
  const pushed = useRef(false); const destination = useRef<string | null>(null); const overflow = useRef<string | null>(null);
  const links = [["work", "Arbeid"], ["approach", "Kreativ produksjon"], ["digital", "3D + VFX"], ["contact", "Kontakt"]];
  useEffect(() => {
    const measure = () => setPastHero(project || window.scrollY > (document.querySelector('.bf-opening')?.clientHeight || 0) - 100);
    measure(); window.addEventListener("scroll", measure, { passive: true }); return () => window.removeEventListener("scroll", measure);
  }, [project]);
  useEffect(() => {
    const element = dialog.current;
    const release = () => { element?.close(); setOpen(false); setPlayerOpen(false); if (overflow.current !== null) { document.body.style.overflow = overflow.current; overflow.current = null; } };
    const pop = () => { if (!pushed.current) return; pushed.current = false; release(); trigger.current?.focus({ preventScroll: true }); const href = destination.current; destination.current = null; if (href) router.push(href); };
    window.addEventListener("popstate", pop);
    return () => { window.removeEventListener("popstate", pop); if (element?.open) release(); };
  }, [router, setPlayerOpen]);
  const show = () => { if (!dialog.current) return; overflow.current = document.body.style.overflow; document.body.style.overflow = "hidden"; setPlayerOpen(true); setOpen(true); history.pushState({ ...history.state, mobileMenu: true }, "", location.href); pushed.current = true; dialog.current.showModal(); };
  const close = (href?: string) => {
    if (href) {
      // Replace the temporary menu entry instead of racing Next's popstate restore.
      pushed.current = false; destination.current = null; dialog.current?.close(); setOpen(false); setPlayerOpen(false);
      if (overflow.current !== null) document.body.style.overflow = overflow.current; overflow.current = null;
      const url = new URL(href, location.origin);
      if (url.pathname === location.pathname) {
        history.replaceState({ ...history.state, mobileMenu: false }, "", href);
        const target = document.getElementById(url.hash.slice(1)); target?.scrollIntoView({ behavior: "smooth" });
        target?.setAttribute("tabindex", "-1"); target?.focus({ preventScroll: true });
      } else router.replace(href);
      return;
    }
    if (pushed.current) history.back();
    else { dialog.current?.close(); setOpen(false); setPlayerOpen(false); if (overflow.current !== null) document.body.style.overflow = overflow.current; overflow.current = null; trigger.current?.focus({ preventScroll: true }); }
  };
  return <>
    <header className={`md-header md-header-${direction}`} data-past-hero={pastHero}>
      <Link href={base} aria-label="35mm forside"><Mark /></Link>
      {direction === "lysrom" && <a className="md-header-contact" href={`${base}#contact`}>La oss snakke</a>}
      {direction === "sats" && <span className="md-header-label">Film / 3D / VFX</span>}
      {direction === "etterklang" && <a className="md-header-contact" href={`${base}#work`}>Filmene</a>}
      <button ref={trigger} aria-label="Åpne meny" aria-haspopup="dialog" aria-expanded={open} onClick={show}>Meny <span className="md-menu-sign" aria-hidden="true"><i /><i /></span></button>
    </header>
    {direction === "sjikt" && <nav className="md-bottom-nav" aria-label="Snarveier"><a href={`${base}#work`}>Arbeid</a><a href={`${base}#digital`}>3D + VFX</a><a href={`${base}#contact`}>Kontakt</a><button onClick={show} aria-label="Åpne hele menyen">Meny</button></nav>}
    <dialog ref={dialog} className={`md-menu md-menu-${direction}`} aria-label="Hovedmeny" onCancel={event => { event.preventDefault(); close(); }} onKeyDown={event => {
      if (event.key !== "Tab") return;
      const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled])')];
      if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0]?.focus(); }
    }}>
      <div className="md-menu-top"><Mark /><button autoFocus onClick={() => close()} aria-label="Lukk meny">Lukk <Close /></button></div>
      <nav aria-label="Hovedvalg">{links.map(([id, title], index) => <a href={`${base}#${id}`} key={id} onClick={event => { event.preventDefault(); close(`${base}#${id}`); }}><span>{title}</span>{direction === "sjikt" && <img src={index === 2 ? asset("sats-finish") : `/media/films/${["the-team", "ilden", "jewels", "passages"][index]}-detail.webp`} alt="" width="90" height="60" />}<Arrow /></a>)}</nav>
      <div className="md-menu-bottom"><p>Film, kreativ produksjon<br />og digitale verdener.</p><a href={`mailto:${contactEmail}`}>{contactEmail}</a><MotionPreference /></div>
    </dialog>
  </>;
}

function Picture({ id, detail = false, className = "" }: { id: string; detail?: boolean; className?: string }) {
  const film = originalFilm(id);
  return <img className={className} src={detail ? film.detail : film.media.poster} alt={film.detailAlt} width="960" height="720" loading="lazy" />;
}

function Clip({ direction, id, className = "", heading = true }: { direction: MobileDirection; id: string; className?: string; heading?: boolean }) {
  const film = originalFilm(id); const title = names[id] || film.title;
  const slot = useId(); const active = useContext(Attention) === slot;
  return <figure id={`work-${id}`} className={`md-clip ${className}`} data-project={id} style={{ "--native-ratio": film.ratio } as CSSProperties}>
    {heading && <h3><Link href={`${directionBase(direction)}/work/${id}`}>{title}</Link></h3>}
    <FilmTrigger id={id} href={`${directionBase(direction)}/work/${id}`} className="md-film-image" label={`Spill ${title}`}>
      <div data-preview-slot={slot}><MotionMedia media={film.media} active={active} /></div>
      <span className="md-play"><PlayIcon /><span>Spill filmen</span></span>
    </FilmTrigger>
    <figcaption><span>{film.categoryNb}<small>{film.duration}</small></span><Link href={`${directionBase(direction)}/work/${id}`}>Om filmen <Arrow /></Link></figcaption>
  </figure>;
}

function StudyMotion({ name, poster, alt, loop = true, enabled = true }: { name: string; poster: string; alt: string; loop?: boolean; enabled?: boolean }) {
  const slot = useId(); const active = useContext(Attention) === slot; const { playing, reduced } = useMotion();
  const ref = useRef<HTMLVideoElement>(null); const [paused, setPaused] = useState(false); const [ready, setReady] = useState(false); const [error, setError] = useState(false);
  useEffect(() => {
    const video = ref.current; if (!video) return;
    const sync = () => {
      if (!active || !playing || paused || !enabled || document.hidden) { video.pause(); return; }
      if (!video.hasAttribute("src")) { video.src = `/media/mobile-directions/${name}.mp4`; video.load(); }
      video.play().catch(() => setReady(false));
    };
    sync(); document.addEventListener("visibilitychange", sync);
    return () => { video.pause(); document.removeEventListener("visibilitychange", sync); };
  }, [active, playing, paused, name, enabled]);
  return <div className="md-study-motion" data-preview-slot={slot}>
    <img src={asset(poster)} alt={alt} width="720" height="900" loading="lazy" />
    <video ref={ref} muted playsInline loop={loop} preload="none" aria-hidden="true" tabIndex={-1} className={ready && !error ? "is-ready" : ""} onPlaying={() => setReady(true)} onError={() => setError(true)} />
    {!reduced && !error && <button aria-label={paused ? "Spill 3D-sekvens" : "Pause 3D-sekvens"} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <PlayIcon /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>}<span>{paused ? "Spill sekvens" : "Pause sekvens"}</span></button>}
    {error && <span className="md-study-fallback">Stillbilde · filmen kunne ikke lastes</span>}
  </div>;
}

function StudyNote({ children }: { children?: ReactNode }) { return <p className="md-study-note"><strong>35mm — 3D-studie</strong>{children || "Original modell og rendering i Blender. Intern demonstrasjon, ikke et kundeoppdrag."}</p>; }

function LightStudy() {
  const [night, setNight] = useState(false);
  return <section className="md-light-study" id="digital"><h2>Også det som<br /><em>ikke finnes.</em></h2><p>Vi modellerer, animerer og lysetter i Blender. Et produkt. En ny verden. Eller det digitale laget filmen trenger.</p><div className="md-light-visual" data-night={night}><StudyMotion name="lysrom" poster="lysrom-day" alt="En original plissert lampe i et skiftende studiolys" enabled={!night} />{night && <img className="md-night-image" src={asset("lysrom-night")} alt="Den egenmodellerte lampen i lavt, fiolett scenelys" width="720" height="900" loading="lazy" />}<div className="md-light-buttons" role="group" aria-label="Velg lyssetting"><button aria-pressed={!night} onClick={() => setNight(false)}>Dagslys</button><button aria-pressed={night} onClick={() => setNight(true)}>Scenelys</button></div></div><StudyNote /><p className="md-application">3D-animasjon · produktvisualisering · CGI i film</p></section>;
}

function ConstructionStudy() {
  const [stage, setStage] = useState(1); const stages = ["Modell", "Deler", "Materiale"]; const files = ["sats-model", "sats-parts", "sats-finish"];
  return <div className="md-construction" id="digital"><div className="md-construction-heading"><h2>Bygd<br />fra lyset.</h2><span>3D / Blender / VFX</span></div><div className="md-construction-picture"><img src={asset(files[stage])} alt={`Original lampestudie i Blender: ${stages[stage].toLowerCase()}`} width="720" height="900" loading="lazy" /></div><div className="md-stage-controls" role="group" aria-label="Vis modellens oppbygning">{stages.map((label, index) => <button key={label} aria-pressed={stage === index} onClick={() => setStage(index)}>{label}</button>)}</div><p className="md-study-explanation">Fra 3D-modell til lys, materialer og bevegelse. Vi lager produktvisualisering, Blender-animasjon og CGI som kan inngå i film.</p><StudyNote /></div>;
}

function CompositeStudy() {
  const [cgi, setCgi] = useState(true);
  return <section className="md-composite" id="digital"><h2>Et opptak.<br /><span>Et nytt lag.</span></h2><p>Det du filmer og det du forestiller deg, kan bli samme bilde.</p><div className="md-composite-window" data-cgi={cgi}><img className="md-plate" src="/media/bildefelt/new-cut/pauserommet-overhead.webp" alt="Eksisterende stillbilde fra Pauserommet med en person på en opplyst gangvei" width="1440" height="608" loading="lazy" />{cgi && <img className="md-object" src={asset("sjikt-composite")} alt="Original Blender-lampe med skygge integrert i gangveien fra Pauserommet" width="1440" height="608" loading="lazy" />}<span>{cgi ? "Opptak + digitalt objekt" : "Eksisterende opptak"}</span></div><div className="md-composite-controls" role="group" aria-label="Sammenlign bildelag"><button aria-pressed={!cgi} onClick={() => setCgi(false)}>Opptak</button><button aria-pressed={cgi} onClick={() => setCgi(true)}>Med CGI</button></div><div className="md-layer-explain"><span>Film fra Pauserommet</span><span>Original Blender-modell</span><span>Kompositt / lagstudie</span></div><StudyNote>Intern komposittstudie: egen Blender-modell og skygge over et stillbilde fra Pauserommet. Ikke VFX levert i originalfilmen.</StudyNote><p>3D-modellering, animasjon i Blender og digitale elementer til film. Vi utvikler form, materialer og bevegelse rundt ideen.</p></section>;
}

function MacroStudy() { return <section className="md-macro" id="digital"><h2>En detalj.<br /><em>En hel verden.</em></h2><StudyMotion name="etterklang" poster="etterklang-detail" alt="Blender-kameraet går fra lampeskjermens folder til hele det modellerte objektet" /><div className="md-macro-copy"><span>Blender / 3D / VFX</span><p>Vi bygger det kameraet ikke kan finne. Modellerer objekter, former materialer og lar digitale elementer møte film.</p></div><StudyNote /><img className="md-macro-whole" src={asset("etterklang-whole")} alt="Hele den originale lampemodellen i et vinrødt studiorom" width="720" height="900" loading="lazy" /><p className="md-application">Produktvisualisering og 3D-animasjon. Fra nærbilde til helhet.</p></section>; }

function StartingPoint({ direction }: { direction: MobileDirection }) {
  const data = [{ name: "En tanke", text: "Vi finner ideen og uttrykket sammen." }, { name: "En brief", text: "Vi tar den videre til regi, opptak og etterarbeid." }, { name: "Et opptak", text: "Vi klipper, bearbeider og bygger videre." }];
  return <section className={`md-start md-start-${direction}`} id="start"><h2>{direction === "sats" ? <>Hvor<br />starter vi?</> : direction === "etterklang" ? <>Det første<br /><em>er en samtale.</em></> : direction === "sjikt" ? <>Vi kommer inn<br />der dere er.</> : <>En første tanke<br /><em>er nok.</em></>}</h2><div className="md-start-options">{data.map(item => <div key={item.name}><h3>{item.name}</h3><p>{item.text}</p></div>)}</div><p className="md-start-agreement">Vi avklarer uttrykk, omfang og formater før produksjonen starter. Dere ser arbeidet underveis.</p></section>;
}

function Contact({ direction }: { direction: MobileDirection }) {
  const [subject, setSubject] = useState("");
  const email = `mailto:${contactEmail}?subject=${encodeURIComponent(subject ? `35mm — ${subject}` : "Et nytt prosjekt")}`;
  return <footer className={`md-contact md-contact-${direction}`} id="contact"><h2>{direction === "lysrom" ? <>La oss skape<br /><em>noe å se på.</em></> : direction === "sats" ? <>Har du<br />noe på<br /><span>hjertet?</span></> : direction === "sjikt" ? <>Neste bilde<br />kan være<br /><span>deres.</span></> : <>Vi begynner<br /><em>her.</em></>}</h2><a className="md-email" href={`mailto:${contactEmail}`}>{contactEmail}<Arrow /></a><label className="md-contact-label" htmlFor={`subject-${direction}`}>Hva har dere i tankene? <span>Valgfritt</span></label><input id={`subject-${direction}`} value={subject} onChange={event => setSubject(event.target.value)} placeholder="En film, en lansering, en idé …" maxLength={200} /><a className="md-email-draft" href={email}>Åpne e-postutkast <Arrow /></a><p className="md-contact-note">Åpner e-postappen din. Ingenting sendes fra nettsiden.</p><div className="md-footer-base"><Mark /><p>Film + 3D + VFX<br />En del av Syntax-familien</p></div><Link className="md-review-return" href="/utforsk/mobil">Tilbake til de fire mobilstudiene</Link></footer>;
}

function Lysrom() { return <>
  <section className="md-lys-work" id="work"><div className="md-work-intro"><h2>Et bilde.<br /><em>En følelse.</em></h2><p>Utvalgte arbeider fra 35mm</p></div><Clip direction="lysrom" id="the-team" /><div className="md-lys-pair"><Clip direction="lysrom" id="ilden" /><Clip direction="lysrom" id="jewels" /></div></section>
  <section className="md-lys-production" id="approach"><h2>Idé, møt<br /><em>virkelighet.</em></h2><p className="md-production-intro">Kreativ produksjon. Fra det første vi ser for oss, til det siste bildet.</p><div className="md-lys-service-film"><Picture id="hoang" detail /><div><h3>Film</h3><p>{mobileServices[0].text}</p></div></div><div className="md-lys-service-copy"><div><h3>Kampanje</h3><p>{mobileServices[1].text}</p></div><div><h3>Sosialt innhold</h3><p>{mobileServices[2].text}</p></div></div></section>
  <LightStudy /><StartingPoint direction="lysrom" /><Contact direction="lysrom" />
</>; }
function Sats() { return <>
  <section className="md-sats-work" id="work"><div className="md-sats-title"><h2>Se<br /><span>her.</span></h2><p>Utvalgte<br />arbeider</p></div><Clip direction="sats" id="the-team" /><div className="md-sats-other"><Clip direction="sats" id="ilden" /><Clip direction="sats" id="jewels" /></div></section>
  <section className="md-sats-production" id="approach"><h2>Fra tanke<br />til <span>take.</span></h2><p>Kreativ produksjon, i alle lag.</p><div className="md-sats-film"><Picture id="hoang" detail /><h3>Film</h3><p>{mobileServices[0].text}</p></div><ConstructionStudy /><div className="md-sats-campaign"><h3>Kampanje</h3><Picture id="megamo" /><p>{mobileServices[1].text}</p></div><div className="md-sats-social"><Picture id="texyy" /><div><h3>Sosialt<br />innhold</h3><p>{mobileServices[2].text}</p></div></div></section>
  <StartingPoint direction="sats" /><Contact direction="sats" />
</>; }
function Sjikt() { return <>
  <section className="md-sjikt-work" id="work"><h2>Virkeligheten.<br /><span>Og litt til.</span></h2><div className="md-sjikt-lead"><Clip direction="sjikt" id="the-team" /><Picture id="the-team" detail className="md-sjikt-echo" /><p>Film + kreativ produksjon + digitale verdener.</p></div></section>
  <CompositeStudy /><section className="md-sjikt-more" aria-label="Flere utvalgte arbeider"><Clip direction="sjikt" id="ilden" /><Clip direction="sjikt" id="jewels" /></section>
  <section className="md-sjikt-production" id="approach"><h2>Alt henger<br /><span>sammen.</span></h2><p>Kreativ produksjon, fra første idé til ferdig uttrykk.</p><div className="md-sjikt-services">{mobileServices.slice(0, 3).map((service, index) => <article key={service.name}><h3>{service.name}</h3>{index !== 1 && <Picture id={index === 0 ? "hoang" : "texyy"} detail />}<p>{service.text}</p></article>)}</div></section>
  <StartingPoint direction="sjikt" /><Contact direction="sjikt" />
</>; }
function Etterklang() { return <>
  <section className="md-echo-work" id="work"><div className="md-echo-intro"><Picture id="jewels" detail /><h2>Det som<br /><em>blir igjen.</em></h2><p>Filmene våre.<br />Ulike verdener, ett blikk.</p></div><Clip direction="etterklang" id="the-team" /><Clip direction="etterklang" id="ilden" /><Clip direction="etterklang" id="jewels" /></section>
  <section className="md-echo-production" id="approach"><h2>Fra en idé.<br /><em>Til et uttrykk.</em></h2><div className="md-echo-services"><article><h3>Film</h3><p>{mobileServices[0].text}</p></article><Picture id="hoang" detail /><article><h3>Kampanje</h3><p>{mobileServices[1].text}</p></article><article><h3>Sosialt innhold</h3><p>{mobileServices[2].text}</p></article></div></section>
  <MacroStudy /><StartingPoint direction="etterklang" /><Contact direction="etterklang" />
</>; }

export function MobileExperience({ direction }: { direction: MobileDirection }) {
  useEffect(() => {
    // Direct review links account for the approved sticky hero before settling.
    const target = location.hash.slice(1); if (!target) return;
    const timer = window.setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "instant" }), 250);
    return () => clearTimeout(timer);
  }, []);
  return <DirectorsShell projectBaseHref={`${directionBase(direction)}/work`} concept={`second fc-cut fc-dybde bf-site ss-system dy-system md-preview md-${direction}`} navigation={<MobileNavigation direction={direction} />}><FilmField className="bf-home"><Opening treatment="depth" /><div className="md-body">{direction === "lysrom" ? <Lysrom /> : direction === "sats" ? <Sats /> : direction === "sjikt" ? <Sjikt /> : <Etterklang />}</div></FilmField></DirectorsShell>;
}

export function MobileProject({ direction, id }: { direction: MobileDirection; id: string }) {
  const film = originalFilm(id); const title = names[id] || film.title; const base = directionBase(direction);
  return <DirectorsShell projectBaseHref={`${directionBase(direction)}/work`} concept={`second fc-cut fc-dybde bf-site ss-system dy-system md-preview md-${direction}`} navigation={<MobileNavigation direction={direction} project />}><FilmField><article className="md-body md-project"><a className="md-project-back" href={`${base}#work-${id}`}>Tilbake til arbeidene</a><div className="md-project-title"><h1>{title}</h1><p>{film.categoryNb}</p></div><Clip direction={direction} id={id} heading={false} /><div className="md-project-story"><p>{workNotes[id]?.nb}</p><dl><div><dt>Format</dt><dd>{film.ratio.replace(" / ", ":")}</dd></div><div><dt>Lengde</dt><dd>{film.duration}</dd></div><div><dt>Uttrykk</dt><dd>{film.categoryNb.split(" / ").at(-1)}</dd></div></dl></div><div className="md-project-detail"><Picture id={id} detail /><p>Stillbilde fra {title}.</p></div><div className="md-project-next"><h2>Et annet<br /><em>uttrykk.</em></h2><Clip direction={direction} id={id === "ilden" ? "jewels" : "ilden"} /></div><Contact direction={direction} /></article></FilmField></DirectorsShell>;
}
