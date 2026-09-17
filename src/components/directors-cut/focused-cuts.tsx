"use client";

import Link from "next/link";
import { useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { originalFilm } from "@/lib/original-films";
import { homeDirectory, homeProgram } from "@/lib/home-program";
import { sequenceProgress } from "@/lib/sequence-score";
import { contactEmail } from "@/lib/site";
import { useLanguage, LanguageSwitch } from "../language-provider";
import { useMotion } from "../motion-provider";
import { Attention, Film, FilmField } from "./film-field";
import { HomeContent } from "./site-content";
import { FilmTrigger, Mark, PlayIcon, Reel } from "./shared";
import { SpatialRoom } from "./spatial-room";

type Direction = "utsnitt" | "dybde";
function Arrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }

function useOpeningScore(root: RefObject<HTMLDivElement | null>, variant: Direction, cameraRef: RefObject<number>) {
  const { reduced, playing, paused } = useMotion();
  const staticOpening = reduced || (variant === "dybde" && paused);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const allowed = useRef(playing);
  useEffect(() => { allowed.current = playing; }, [playing]);
  useEffect(() => {
    if (staticOpening || !root.current) { cameraRef.current = 0; return; }
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const opening = root.current!.querySelector<HTMLElement>(".fc-opening")!;
      const progress = { value: 0 };
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
        trigger: opening, start: "top top", end: "bottom bottom", scrub: .18, invalidateOnRefresh: true,
        onLeave: self => { self.animation?.progress(1); }, onLeaveBack: self => { self.animation?.progress(0); },
      } });
      timeline.current = tl;
      tl.to(progress, { value: 1, duration: 1, onUpdate: () => { cameraRef.current = sequenceProgress(progress.value); } }, 0);
      if (variant === "utsnitt") {
        tl.to(".fc-aperture-image", { "--window-w": "100%", "--window-h": "100%", duration: .42, ease: "power1.inOut" }, .2)
          .fromTo(".fc-aperture-image", { "--mark-size": root.current!.clientWidth <= 700 ? "128%" : "100%" }, { "--mark-size": "350%", duration: .42, ease: "power1.inOut" }, .16)
          .to(".fc-aperture-ghost", { scale: 1.15, opacity: 0, duration: .2 }, .18)
          .to(".fc-opening-intro", { opacity: 0, y: -24, duration: .14 }, .26)
          .fromTo(".fc-opening-statement", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .2, ease: "power2.out" }, .43);
      } else {
        tl.to(".fc-depth-mark", { opacity: 0, y: -16, duration: .24, ease: "power1.inOut" }, .18)
          .to(".fc-depth-intro", { opacity: 0, y: -15, duration: .14 }, .26)
          .fromTo(".fc-depth-title", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .18 }, .48);
      }
      if (!allowed.current) tl.scrollTrigger?.disable(false, false);
    }, root);
    return () => { context.revert(); timeline.current = null; cameraRef.current = 0; };
  }, [staticOpening, variant, root, cameraRef]);
  useEffect(() => {
    const tl = timeline.current;
    if (playing) tl?.scrollTrigger?.enable(false, false);
    else { tl?.scrollTrigger?.disable(false, false); tl?.scrollTrigger?.getTween()?.pause(); }
  }, [playing, staticOpening]);
}

function World({ variant, children }: { variant: Direction; children: (camera: RefObject<number>) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null); const camera = useRef(0);
  const { reduced, paused } = useMotion();
  useOpeningScore(root, variant, camera);
  return <FilmField><div ref={root} className={`fc-world fc-world-${variant}`} data-static={reduced || (variant === "dybde" && paused) ? "true" : "false"}>{children(camera)}</div></FilmField>;
}

function Enquiry({ type, children }: { type: string; children: ReactNode }) {
  return <Link className="fc-enquiry" href={`/contact?type=${encodeURIComponent(type)}`}><span>{children}</span><Arrow /></Link>;
}

function ApertureOpening() {
  const { t } = useLanguage(); const active = useContext(Attention) === "opening";
  return <section className="fc-opening fc-aperture-opening" aria-label={t("35MM opening", "35MM åpning")}><div className="fc-stage">
    <div className="fc-opening-intro"><h1>{t("Out of", "Ut av")}<br />{t("the ordinary.", "det vante.")}</h1><p>{t("Films, campaigns and content. From the first idea to the last cut.", "Film, kampanjer og innhold. Fra den første ideen til siste klipp.")}</p></div>
    <div className="fc-aperture-field" data-preview-slot="opening"><div className="fc-aperture-ghost" aria-hidden="true"><Mark /></div><div className="fc-aperture-image"><Reel active={active} mobilePortrait /></div><p className="fc-opening-statement" aria-hidden="true">{t("A DIFFERENT", "ET ANNET")}<br />{t("VIEW.", "BLIKK.")}</p></div>
    <div className="fc-opening-actions"><a href="#work">{t("Into the work", "Inn i arbeidet")}<Arrow /></a><FilmTrigger id="reel" label={t("Watch selected moments", "Se utvalgte øyeblikk")}><PlayIcon /><span>{t("Selected moments", "Utvalgte øyeblikk")}</span></FilmTrigger></div>
  </div></section>;
}

function DepthOpening({ camera }: { camera: RefObject<number> }) {
  const { t } = useLanguage();
  const active = useContext(Attention) === "opening";
  const film = originalFilm("ilden");
  return <section className="fc-opening fc-depth-opening" aria-label={t("35MM screening room", "35MM visningsrom")}><div className="fc-stage">
    <div className="fc-depth-room" data-film-id="ilden" data-preview-slot="opening"><SpatialRoom selected="ilden" active={active} score={camera} singleFilm /></div>
    <div className="fc-depth-mark" aria-hidden="true"><Mark /></div>
    <div className="fc-depth-intro"><h1>{t("Film. Campaign.", "Film. Kampanje.")}<br />{t("Content.", "Innhold.")}</h1><p>{t("Creative production for brands, agencies and artists.", "Kreativ produksjon for merkevarer, byråer og artister.")}</p></div>
    <p className="fc-depth-title" aria-hidden="true">{t("SELECTED FILM", "UTVALGT FILM")}<span>ILDEN PUSTER LIV</span></p>
    <div className="fc-room-dock"><FilmTrigger id="ilden" className="fc-hero-film" label={t("Watch Ilden puster liv", "Se Ilden puster liv")}><span className="fc-hero-film-copy"><span>Ilden puster liv</span><small>{t("Watch film", "Se filmen")}<span aria-hidden="true"> · </span>{film.duration}</small></span><span className="fc-hero-film-icon"><PlayIcon /></span></FilmTrigger></div>
  </div></section>;
}

function Screening({ variant }: { variant: Direction }) {
  const { t } = useLanguage(); const id = homeProgram[variant].feature[0];
  return <section id="work" className="fc-screening"><div className="fc-screening-title"><h2>{variant === "utsnitt" ? t("LET IT STAY.", "LA DET SITTE.") : t("GIVE IT ROOM.", "GI DET PLASS.")}</h2><p>{t("A film with a world of its own.", "En film med sin egen verden.")}</p></div><Film id={id} reveal /><div className="fc-screening-after"><p>{t("An idea, a story, a release. We develop the expression and follow the production through to the finished film.", "En idé, en historie, en utgivelse. Vi utvikler uttrykket og følger produksjonen helt frem til ferdig film.")}</p><Enquiry type="Film production">{t("Make a film with us", "Lag en film med oss")}</Enquiry></div></section>;
}

function Release({ variant }: { variant: Direction }) {
  const { t } = useLanguage();
  return <section className={`fc-release fc-release-${variant}`} id="campaigns"><div className="fc-release-heading"><h2>{t("OUT INTO", "UT I")}<br />{t("THE WORLD.", "VERDEN.")}</h2><div><p>{t("A launch needs an expression. We bring idea, production and editing together for campaign films and content for brands.", "En lansering trenger et uttrykk. Vi samler idé, produksjon og klipp i kampanjefilm og innhold for merkevarer.")}</p><Enquiry type="Campaign delivery">{t("Plan a campaign", "Planlegg en kampanje")}</Enquiry></div></div>
    <div className="fc-release-main"><Film id="the-team" /><div className="fc-release-aside"><p>{t("The whole expression.", "Hele uttrykket.")}<br />{t("Down to the detail.", "Helt ned i detaljen.")}</p><Film id="jewels" /></div></div>
    <div className="fc-release-tail"><div><p>{t("Different subjects. Independent productions. Each one with its own starting point.", "Forskjellige motiver. Selvstendige produksjoner. Hver med sitt eget utgangspunkt.")}</p><span className="fc-open-frame" aria-hidden="true" /></div><Film id="megamo" /></div>
  </section>;
}

function ShortFormats({ variant }: { variant: Direction }) {
  const { t } = useLanguage();
  return <section className={`fc-short fc-short-${variant}`} id="short-form"><div className="fc-short-title"><h2>{t("AND THE", "OG DEN")}<br />{t("NEXT ONE.", "NESTE.")}<br /><span>{t("TOO.", "OGSÅ.")}</span></h2><p>{t("Reels, short films and social content. For a single release, or a collaboration with more to come.", "Reels, korte filmer og innhold for sosiale kanaler. Til ett slipp, eller et samarbeid som fortsetter.")}</p></div><div className="fc-short-portrait"><Film id="texyy" /></div><div className="fc-short-landscape"><Film id="brodre" /><p>{t("Short can mean more than one format. We plan for where the work will meet people.", "Kort kan ha flere formater. Vi planlegger for der innholdet skal møte folk.")}</p><Enquiry type="Ongoing content">{t("Create content with us", "Lag innhold med oss")}</Enquiry></div></section>;
}

function Voices({ variant }: { variant: Direction }) {
  const { t } = useLanguage(); const id = variant === "utsnitt" ? "solstreif" : "ilden";
  return <section className="fc-voices"><div className="fc-voices-heading"><h2>{t("Its own rhythm.", "Sin egen rytme.")}</h2><p>{t("For artists, people and stories that call for a different way in.", "For artister, mennesker og historier som trenger sin egen vei inn.")}</p></div><Film id={id} /><div className="fc-music"><p>{t("The track has a voice.", "Låten har en stemme.")}<br />{t("The images can have one too.", "Bildene kan ha sin egen.")}</p><Film id="spillervinne" /></div></section>;
}

function Production({ variant }: { variant: Direction }) {
  const { t } = useLanguage();
  return <section className={`fc-production fc-production-${variant}`} id="approach"><div className="fc-production-title"><h2>{t("FROM A", "FRA EN")}<br />{t("THOUGHT.", "TANKE.")}<br /><span>{t("TO FILM.", "TIL FILM.")}</span></h2><p>{t("35MM brings creative development, production and post together. For brands, agencies and artists. A finished brief is welcome. A good question is enough.", "35MM samler idéutvikling, produksjon og etterarbeid. For merkevarer, byråer og artister. En ferdig brief er fint. Et godt spørsmål er nok.")}</p></div><div className="fc-production-process"><div><h3>{t("Find the expression.", "Finn uttrykket.")}</h3><p>{t("Idea, direction and a plan for what we will make.", "Idé, regi og en plan for det vi skal lage.")}</p></div><div><h3>{t("Make the images.", "Lag bildene.")}</h3><p>{t("A production built around the subject, the people and the formats.", "En produksjon bygget rundt motivet, menneskene og formatene.")}</p></div><div><h3>{t("Shape the final film.", "Form den ferdige filmen.")}</h3><p>{t("Edit and finish. The main film and the versions we have planned together.", "Klipp og ferdigstilling. Hovedfilmen og versjonene vi har planlagt sammen.")}</p></div><Link href="/studio">{t("Meet 35MM", "Bli kjent med 35MM")}<Arrow /></Link></div><div className="fc-production-still"><Film id="passages" /><p>{t("There is room to look, too.", "Det er plass til å se, også.")}</p></div></section>;
}

function Programme() {
  const { t } = useLanguage();
  return <section className="fc-programme" id="all-work"><div><h2>{t("Keep looking.", "Se videre.")}</h2><p>{t("All 15 works. Choose a title to watch the complete film, or explore the archive.", "Alle 15 arbeider. Velg en tittel for å se hele filmen, eller gå inn i arkivet.")}</p><Link href="/work">{t("Open the work archive", "Åpne arbeidsarkivet")}<Arrow /></Link></div><div className="fc-programme-list">{homeDirectory.map(id => { const film = originalFilm(id); return <FilmTrigger key={id} id={id} label={t(`Watch ${film.title} from the programme`, `Se ${film.title} fra programmet`)}><span>{film.title}<small>{t(film.category, film.categoryNb)}</small></span><span>{film.duration}<PlayIcon /></span></FilmTrigger>; })}</div></section>;
}

function Invitation({ variant }: { variant: Direction }) {
  const { t } = useLanguage();
  return <footer id="contact" className={`fc-invitation fc-invitation-${variant}`}><div className="fc-invitation-frame"><p>{t("Your next production starts with a conversation.", "Din neste produksjon begynner med en samtale.")}</p><h2>{variant === "utsnitt" ? <>{t("WHAT", "HVA")}<br /><span>{t("IF?", "OM?")}</span></> : <>{t("ROOM FOR", "PLASS TIL")}<br /><span>{t("YOUR IDEA.", "DIN IDÉ.")}</span></>}</h2><div className="fc-invitation-actions"><Link href="/contact">{t("Start a production", "Start en produksjon")}<Arrow /></Link><a href={`mailto:${contactEmail}`}>{contactEmail}</a></div></div><div className="fc-footer"><Link href="#main" aria-label={t("Back to the opening", "Tilbake til åpningen")}><Mark /></Link><span>{t("A Syntax production company", "Et produksjonsselskap fra Syntax")}</span><Link href="#all-work">{t("All work", "Alle arbeider")}</Link><LanguageSwitch /></div></footer>;
}

export function Utsnitt() {
  return <World variant="utsnitt">{() => <><ApertureOpening /><Screening variant="utsnitt" /><Release variant="utsnitt" /><ShortFormats variant="utsnitt" /><Voices variant="utsnitt" /><Production variant="utsnitt" /><Programme /><Invitation variant="utsnitt" /></>}</World>;
}
export function Dybde() {
  return <World variant="dybde">{camera => <><DepthOpening camera={camera} /><HomeContent /></>}</World>;
}
