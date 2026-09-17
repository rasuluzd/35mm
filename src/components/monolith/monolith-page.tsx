import localFont from "next/font/local";
import { MonolithExperience, type ShowcaseVariant, type MonolithConcept } from "./monolith-experience";
import type { HeaderDirection } from "./cinematic-header";
import "./monolith.css";
import "./editorial.css";
import "./cinematic-opening.css";
import "./cinematic-header.css";
import "./cinematic-motion.css";
const monumental = localFont({ src: "../../app/fonts/direction-unbounded.woff2", variable: "--font-monolith", weight: "200 900", display: "swap" });
const cinemaSerif = localFont({ src: "../../app/fonts/instrument-serif.ttf", variable: "--font-cinema-serif", weight: "400", display: "swap", preload: false });
const cinemaCut = localFont({ src: "../../app/fonts/direction-archivo.ttf", variable: "--font-cinema-cut", weight: "400", display: "swap", preload: false });
export function MonolithPage({ variant = "sequence", preview = false, concept = "spread", header = "cinemascope" }: { variant?: ShowcaseVariant; preview?: boolean; concept?: MonolithConcept; header?: HeaderDirection }) {
  return <div className={`${monumental.variable} ${cinemaSerif.variable} ${cinemaCut.variable}`}><MonolithExperience variant={variant} preview={preview} concept={concept} header={header} /></div>;
}
