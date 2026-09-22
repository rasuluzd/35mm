import { DirectorsSurface } from "@/components/directors-cut/page";
import { BildefeltExperience } from "@/components/directors-cut/bildefelt";
import { WorkStudy, WorkStudyNavigation } from "@/components/directors-cut/work-studies";
import "@/components/directors-cut/work-studies.css";

export const metadata = { title: "35MM / Tre seksjonsstudier", robots: { index: false, follow: false } };

export default async function AfterHeroReview({ searchParams }: { searchParams: Promise<{ variant?: string }> }) {
  const { variant: input } = await searchParams;
  const variant = input === "kryssklipp" || input === "utsnitt" ? input : "lysbord";
  return <DirectorsSurface><BildefeltExperience key={variant} workSection={variant === "kryssklipp" ? undefined : <WorkStudy variant={variant} />} /><WorkStudyNavigation variant={variant} /></DirectorsSurface>;
}
