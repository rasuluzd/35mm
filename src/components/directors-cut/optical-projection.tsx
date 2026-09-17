"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { originalFilm } from "@/lib/original-films";
import { useLanguage } from "../language-provider";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { Contact, FilmTrigger, Mark, Offer, Work } from "./shared";
import "./optical-projection.css";

/** The stage responds to document scroll; it never captures wheel or touch input. */
function useStageProgress(ref: RefObject<HTMLElement | null>, property: string) {
  const { playing } = useMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      const bounds = element.getBoundingClientRect();
      const travel = Math.max(1, element.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -bounds.top / travel));
      if (playing) {
        element.style.setProperty(property, progress.toFixed(4));
        element.closest<HTMLElement>(".dc-root")?.style.setProperty(property, progress.toFixed(4));
      }
      frame = 0;
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [playing, property, ref]);
}

function PlayGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 9 6-9 6V6Z" fill="currentColor" /></svg>;
}

function NativeScreen({ id, className = "", priority = false }: { id: string; className?: string; priority?: boolean }) {
  const film = originalFilm(id);
  const { locale, t } = useLanguage();
  return <figure className={`op-screen ${className}`}>
    <FilmTrigger id={id} className="op-screen-link">
      <div className="op-screen-image" style={{ aspectRatio: film.media.aspectRatio } as CSSProperties}>
        <MotionMedia media={film.media} priority={priority} />
        <span className="op-screen-play"><PlayGlyph /><span>{t("Watch film", "Se filmen")}</span></span>
      </div>
    </FilmTrigger>
    <figcaption><span>{film.title}</span><span>{locale === "nb" ? film.categoryNb : film.category}</span></figcaption>
  </figure>;
}

export function Exposure() {
  const { t } = useLanguage();
  const opening = useRef<HTMLElement>(null);
  useStageProgress(opening, "--ex-progress");

  return <div className="ex-world">
    <section className="ex-opening" ref={opening} aria-labelledby="ex-title">
      <div className="ex-opening-stage">
        <div className="ex-light-field" aria-hidden="true"><div className="ex-beam" /><div className="ex-light-edge" /></div>
        <p className="ex-position">{t("A creative production company.", "Et kreativt produksjonshus.")}<br />{t("For brands, agencies and artists.", "For merkevarer, byråer og artister.")}</p>
        <h1 id="ex-title" className="ex-title"><span>{t("Bring it", "Få det")}</span><span>{t("to light.", "frem.")}</span></h1>
        <div className="ex-window">
          <NativeScreen id="solstreif" className="ex-hero-film" priority />
          <div className="ex-window-light" aria-hidden="true" />
        </div>
        <div className="ex-opening-bottom">
          <p>{t("Film, campaigns and content. From an idea to something people see.", "Film, kampanjer og innhold. Fra en idé til noe folk ser.")}</p>
          <a href="#work" className="ex-text-link">{t("Explore the work", "Utforsk arbeidet")}<span aria-hidden="true">↓</span></a>
        </div>
        <p className="ex-afterlight">{t("An expression that belongs to you.", "Et uttrykk som er deres.")}</p>
      </div>
    </section>

    <section className="ex-introduction" aria-labelledby="ex-intro-title">
      <div className="ex-intro-heading">
        <h2 id="ex-intro-title">{t("An idea needs", "En idé trenger")}<br />{t("a way out.", "et uttrykk.")}</h2>
        <p>{t("Something to launch. Something to change. Something more people should know about. We turn the starting point into films and visual content.", "Noe skal lanseres. Noe skal endres. Noe fortjener å bli kjent. Vi gjør utgangspunktet til film og visuelt innhold.")}</p>
      </div>
      <div className="ex-intro-film"><Work id="the-team" large /><p>{t("Campaign work can have its own language. The team is one expression of ours.", "Kampanjearbeid kan ha sitt eget språk. The team er ett uttrykk for vårt.")}</p></div>
      <div className="ex-intro-bridge"><span>{t("One production.", "Én produksjon.")}</span><span>{t("More possibilities.", "Flere muligheter.")}</span></div>
    </section>

    <Offer className="ex-offer" />

    <section id="work" className="ex-work" aria-labelledby="ex-work-title">
      <div className="ex-work-heading"><h2 id="ex-work-title">{t("A different light", "Et annet lys")}<br />{t("on every story.", "på hver historie.")}</h2><p>{t("A selection of films, campaign work and short formats. Every production has its own starting point.", "Et utvalg filmer, kampanjearbeid og korte formater. Hver produksjon har sitt eget utgangspunkt.")}</p></div>
      <div className="ex-work-pair">
        <div className="ex-work-landscape"><Work id="jewels" /><p className="ex-work-note">{t("The detail can carry the whole picture.", "Detaljen kan bære hele bildet.")}</p></div>
        <div className="ex-work-portrait"><Work id="texyy" /><p className="ex-work-note">{t("And a few seconds can make the point.", "Og noen sekunder kan være nok.")}</p></div>
      </div>
      <div className="ex-wide-film"><Work id="ilden" large /><div className="ex-wide-copy"><h3>{t("Give the image", "Gi bildet")}<br />{t("room to stay.", "tid til å bli.")}</h3><p>{t("We make space for a film to unfold. Then find the rhythm that belongs to it.", "Vi gir filmen plass til å utvikle seg. Og finner rytmen som hører til.")}</p></div></div>
      <div className="ex-last-film"><p>{t("The format changes. Our attention stays.", "Formatet skifter. Blikket følger med.")}</p><Work id="megamo" /></div>
    </section>

    <section className="ex-studio" aria-labelledby="ex-studio-title">
      <Mark className="ex-studio-mark" />
      <div className="ex-studio-copy"><h2 id="ex-studio-title">{t("Close to the idea.", "Tett på ideen.")}<br />{t("All the way through.", "Helt frem.")}</h2><p>{t("35MM is a production company from Syntax. We bring creative work and production together, directly with brands and artists or alongside an agency. From a single film to a continuing collaboration.", "35MM er et produksjonsselskap fra Syntax. Vi samler kreativt arbeid og produksjon, direkte med merkevarer og artister eller sammen med et byrå. Fra én film til et løpende samarbeid.")}</p><a className="ex-text-link" href="#contact">{t("Tell us what you have in mind", "Fortell hva dere har i tankene")}<span aria-hidden="true">↓</span></a></div>
    </section>
    <Contact className="ex-contact" />
  </div>;
}

export function Projection() {
  const { t } = useLanguage();
  const opening = useRef<HTMLElement>(null);
  useStageProgress(opening, "--pj-progress");

  return <div className="pj-world">
    <section className="pj-opening" ref={opening} aria-labelledby="pj-title">
      <div className="pj-opening-stage">
        <div className="pj-room-back" aria-hidden="true" />
        <div className="pj-room-floor" aria-hidden="true" />
        <div className="pj-opening-heading"><h1 id="pj-title">{t("Picture what’s next.", "Se det for deg.")}</h1><p>{t("Film and creative production for brands, agencies and artists.", "Film og kreativ produksjon for merkevarer, byråer og artister.")}</p></div>
        <div className="pj-room" aria-label={t("Selected films", "Utvalgte filmer")}>
          <NativeScreen id="the-team" className="pj-plane pj-plane-left" priority />
          <NativeScreen id="solstreif" className="pj-plane pj-plane-centre" priority />
          <NativeScreen id="texyy" className="pj-plane pj-plane-right" priority />
        </div>
        <div className="pj-room-caption"><span>{t("From a first thought to the final frame.", "Fra den første tanken til det siste bildet.")}</span><a href="#work">{t("See the work", "Se arbeidet")}<span aria-hidden="true">↓</span></a></div>
      </div>
    </section>

    <section className="pj-proposition" aria-labelledby="pj-proposition-title">
      <p>{t("A launch. A film. Something to keep the conversation going.", "En lansering. En film. Noe som holder samtalen i gang.")}</p>
      <h2 id="pj-proposition-title">{t("We build the picture", "Vi bygger bildet")}<br />{t("around the idea.", "rundt ideen.")}</h2>
      <div className="pj-proposition-bottom"><p>{t("35MM develops and produces films, campaigns and visual content. We bring the creative decisions and the production together, with the work’s intended use in view.", "35MM utvikler og produserer film, kampanjer og visuelt innhold. Vi samler de kreative valgene og produksjonen, med blikk for hvor arbeidet skal brukes.")}</p><a href="#approach">{t("How we can work together", "Slik kan vi samarbeide")}<span aria-hidden="true">↓</span></a></div>
    </section>

    <section id="work" className="pj-program" aria-labelledby="pj-program-title">
      <div className="pj-program-title"><h2 id="pj-program-title">{t("Take a seat.", "Se nærmere.")}</h2><p>{t("Different productions. Different points of view.", "Ulike produksjoner. Ulike perspektiver.")}</p></div>
      <div className="pj-screening"><Work id="ilden" large /><p>{t("A film has its own time. We give it the screen.", "En film har sin egen tid. Vi gir den lerretet.")}</p></div>
      <div className="pj-campaign-row"><Work id="the-team" /><div><h3>{t("An idea can", "En idé kan")}<br />{t("take up space.", "ta plass.")}</h3><p>{t("Campaign films bring an expression into the world. We can help shape and produce yours, from the first conversation to the finished versions.", "Kampanjefilm gir et uttrykk plass i verden. Vi kan utvikle og produsere deres, fra den første samtalen til ferdige versjoner.")}</p><a href="#contact">{t("Talk about a production", "Snakk med oss om en produksjon")}</a></div></div>
      <div className="pj-format-row"><div className="pj-format-copy"><h3>{t("Made for", "Laget for")}<br />{t("the moment.", "øyeblikket.")}</h3><p>{t("A product up close. A short film for the feed. The work starts with what people should see, and where they will see it.", "Et produkt på nært hold. En kort film i feeden. Arbeidet starter med hva folk skal se, og hvor de skal se det.")}</p><Work id="jewels" /></div><div className="pj-portrait"><Work id="texyy" /><p>{t("Helt texyy. Filmed for a vertical frame.", "Helt texyy. Filmet for en vertikal flate.")}</p></div></div>
    </section>

    <Offer className="pj-offer" />

    <section className="pj-studio" aria-labelledby="pj-studio-title">
      <div className="pj-studio-copy"><h2 id="pj-studio-title">{t("People behind", "Menneskene")}<br />{t("the picture.", "bak bildet.")}</h2><p>{t("35MM is a Syntax production company. We work with the people behind the brand, whether the next step is one production or an ongoing creative collaboration.", "35MM er et produksjonsselskap fra Syntax. Vi jobber med menneskene bak merkevaren, enten neste steg er én produksjon eller et løpende kreativt samarbeid.")}</p><a href="#contact">{t("Start a conversation", "Start en samtale")}</a></div>
      <div className="pj-studio-film"><Work id="passages" /><span>{t("There is always another way to see it.", "Det finnes alltid en annen måte å se det på.")}</span></div>
    </section>
    <Contact className="pj-contact" />
  </div>;
}
