import { notFound } from "next/navigation";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SectionDemo } from "@/components/section-demos/demo-shell";

export const metadata = {
  title: "To filmrom / Seksjonsstudier",
  robots: { index: false, follow: false },
};

export default async function FilmRoomDemo({ params }: { params: Promise<{ concept: string }> }) {
  const { concept } = await params;
  if (concept !== "utenfor-rammen" && concept !== "gjennom-bildet") notFound();
  return <DirectorsSurface><SectionDemo concept={concept} /></DirectorsSurface>;
}
