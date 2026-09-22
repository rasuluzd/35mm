"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { Opening } from "../directors-cut/bildefelt";
import { FilmField } from "../directors-cut/film-field";
import { SplitNavigation } from "../directors-cut/navigation";
import { DirectorsShell } from "../directors-cut/shared";
import { BeyondFrame } from "./beyond-frame";
import { InsideFrame } from "./inside-frame";
import "./demo-shell.css";

export type SectionDemoConcept = "utenfor-rammen" | "gjennom-bildet";

function ReturnArrow() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7" stroke="currentColor" strokeWidth="1.3" /></svg>;
}

export function SectionDemo({ concept }: { concept: SectionDemoConcept }) {
  useEffect(() => {
    if (location.hash !== "#work") return;
    const frame = requestAnimationFrame(() => document.getElementById("work")?.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [concept]);

  return <DirectorsShell concept="second fc-cut fc-dybde bf-site ss-system dy-system fd-demo" navigation={<SplitNavigation />}>
    <FilmField className="bf-home fd-demo-content">
      <div id="fd-opening"><Opening treatment="depth" /></div>
      {concept === "utenfor-rammen" ? <BeyondFrame /> : <InsideFrame />}
      <footer className="fd-demo-end">
        <Link href="/" aria-label="Til dagens 35mm-forside"><Image src="/brand/35mm.svg" alt="35MM" width={115} height={48} /></Link>
        <p>To måter å gå videre fra heroen.<br /><span>Design- og bevegelsesstudier. Hovedsiden er uendret.</span></p>
        <a href="#fd-opening">Se overgangen fra heroen <ReturnArrow /></a>
      </footer>
    </FilmField>
    <nav className="fd-demo-switch" aria-label="Sammenlign seksjonsdemoer">
      <span className="fd-demo-label">35mm / Seksjonsstudier</span>
      <div>
        <Link href="/utforsk/filmrom/utenfor-rammen#work" aria-current={concept === "utenfor-rammen" ? "page" : undefined}>Utenfor rammen</Link>
        <Link href="/utforsk/filmrom/gjennom-bildet#work" aria-current={concept === "gjennom-bildet" ? "page" : undefined}>Gjennom bildet</Link>
      </div>
      <a className="fd-demo-context" href="#fd-opening">Fra heroen <ReturnArrow /></a>
    </nav>
  </DirectorsShell>;
}
