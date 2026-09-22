import localFont from "next/font/local";
import { ViewTransition, type ReactNode } from "react";
import { DirectorsExperience, type Concept } from "./experience";
import "./shared.css";
import "./frame-formats.css";
import "./contact-titles.css";
import "./optical-projection.css";
import "./second-cut.css";
import "./focused-cuts.css";
import "./site.css";
import "./bildefelt.css";
import "./bildefelt-inner.css";
import "./bildefelt-shell.css";
import "./montage.css";
import "./montage-shell.css";
import "./somesuch.css";
import "./navigation-lab.css";
import "./dybde-system.css";
import "./kryssklipp.css";
import "./site-shell.css";
import "./klippet-tail.css";

const wide = localFont({ src: "../../app/fonts/direction-unbounded.woff2", variable: "--font-dc-wide", weight: "200 900", display: "swap" });
const serif = localFont({ src: "../../app/fonts/instrument-serif.ttf", variable: "--font-dc-serif", weight: "400", display: "swap" });
// Each route change is a cut: the incoming page wipes in along the 35mm diagonal while the header holds.
export function DirectorsSurface({ children }: { children: ReactNode }) { return <ViewTransition enter="cut-in" exit="cut-out" default="none"><div className={`${wide.variable} ${serif.variable}`}>{children}</div></ViewTransition>; }
export function DirectorsPage({ concept = "ramme" }: { concept?: Concept }) { return <DirectorsSurface><DirectorsExperience concept={concept} /></DirectorsSurface>; }
