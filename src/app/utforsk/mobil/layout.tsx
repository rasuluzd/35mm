import type { ReactNode } from "react";
import localFont from "next/font/local";
import { DirectorsSurface } from "@/components/directors-cut/page";
import "@/components/mobile-directions/mobile-directions.css";

const dela = localFont({ src: "../../fonts/direction-dela.woff", variable: "--font-mobile-dela", weight: "400", display: "swap" });
const bodoni = localFont({ src: "../../fonts/direction-bodoni-italic.ttf", variable: "--font-mobile-bodoni", weight: "400 900", style: "italic", display: "swap" });
export const metadata = { title: "Fire mobilretninger", robots: { index: false, follow: false } };
export default function MobileLayout({ children }: { children: ReactNode }) { return <DirectorsSurface><div className={`${dela.variable} ${bodoni.variable}`}>{children}</div></DirectorsSurface>; }
