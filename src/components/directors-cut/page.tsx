import localFont from "next/font/local";
import { ViewTransition, type ReactNode } from "react";
import "./shared.css";
import "./focused-cuts.css";
import "./site.css";
import "./bildefelt-inner.css";
import "./bildefelt-shell.css";
import "./montage-shell.css";
import "./somesuch.css";
import "./navigation-lab.css";
import "./dybde-system.css";
import "./site-shell.css";
import "./klippet-tail.css";

// No visible text uses this family any more (the studio statement has its own subset), so nothing preloads the 255 KB file.
const wide = localFont({ src: "../../app/fonts/direction-unbounded.woff2", variable: "--font-dc-wide", weight: "200 900", display: "swap", preload: false });
// Each route change is a cut: the incoming page wipes in along the 35mm diagonal while the header holds.
export function DirectorsSurface({ children }: { children: ReactNode }) { return <ViewTransition enter="cut-in" exit="cut-out" default="none"><div className={wide.variable}>{children}</div></ViewTransition>; }
