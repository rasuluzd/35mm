import localFont from "next/font/local";
import type { ReactNode } from "react";
import { DirectorsExperience, type Concept } from "./experience";
import "./shared.css";
import "./frame-formats.css";
import "./contact-titles.css";
import "./optical-projection.css";
import "./second-cut.css";
import "./focused-cuts.css";
import "./site.css";

const wide = localFont({ src: "../../app/fonts/direction-unbounded.woff2", variable: "--font-dc-wide", weight: "200 900", display: "swap" });
const serif = localFont({ src: "../../app/fonts/instrument-serif.ttf", variable: "--font-dc-serif", weight: "400", display: "swap" });
export function DirectorsSurface({ children }: { children: ReactNode }) { return <div className={`${wide.variable} ${serif.variable}`}>{children}</div>; }
export function DirectorsPage({ concept = "ramme" }: { concept?: Concept }) { return <DirectorsSurface><DirectorsExperience concept={concept} /></DirectorsSurface>; }
