import { notFound } from "next/navigation";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { HeroExperience } from "@/components/hero-explorations/shell";
import { heroConcepts } from "@/components/hero-explorations/concepts";

export const metadata = { title: "Hero-studie / 35mm", robots: { index: false, follow: false } };
export default async function HeroDirection({ params }: { params: Promise<{ concept: string }> }) {
  const { concept } = await params;
  const selected = heroConcepts.find(item => item.slug === concept);
  if (!selected) notFound();
  return <DirectorsSurface><HeroExperience concept={selected.slug} /></DirectorsSurface>;
}
