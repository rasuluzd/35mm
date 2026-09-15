import localFont from "next/font/local";
import { MonolithExperience, type ShowcaseVariant, type MonolithConcept } from "./monolith-experience";
import "./monolith.css";
import "./editorial.css";
const monumental = localFont({ src: "../../app/fonts/direction-unbounded.woff2", variable: "--font-monolith", weight: "200 900", display: "swap" });
export function MonolithPage({ variant = "sequence", preview = false, concept = "spread" }: { variant?: ShowcaseVariant; preview?: boolean; concept?: MonolithConcept }) {
  return <div className={monumental.variable}><MonolithExperience variant={variant} preview={preview} concept={concept} /></div>;
}
