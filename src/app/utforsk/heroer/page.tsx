import { DirectorsSurface } from "@/components/directors-cut/page";
import { HeroGallery } from "@/components/hero-explorations/shell";

export const metadata = { title: "Seks hero-retninger", robots: { index: false, follow: false } };
export default function HeroDirections() { return <DirectorsSurface><HeroGallery /></DirectorsSurface>; }
