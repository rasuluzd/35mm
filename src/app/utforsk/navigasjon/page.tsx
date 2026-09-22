import localFont from "next/font/local";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { NavigationLab, type NavigationVariant } from "@/components/directors-cut/navigation-lab";
import "@/components/directors-cut/navigation-lab.css";

const italic = localFont({ src: "../../fonts/direction-bodoni-italic.ttf", variable: "--nav-italic", display: "swap" });
const impact = localFont({ src: "../../fonts/direction-archivo.ttf", variable: "--nav-impact", weight: "400", display: "swap" });
export const metadata = { title: "35MM / Tre header- og menyretninger", robots: { index: false, follow: false } };
export default async function NavigationReview({ searchParams }: { searchParams: Promise<{ variant?: string }> }) {
  const { variant } = await searchParams;
  const initial: NavigationVariant = variant === "lysrom" || variant === "sekvens" ? variant : "splitt";
  return <DirectorsSurface><div className={`${italic.variable} ${impact.variable}`}><NavigationLab initial={initial} /></div></DirectorsSurface>;
}
