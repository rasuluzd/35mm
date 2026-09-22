import { DirectorsSurface } from "@/components/directors-cut/page";
import { HomepageLab } from "@/components/directors-cut/homepage-lab";
import "@/components/directors-cut/navigation-lab.css";
import "@/components/directors-cut/homepage-lab.css";

export const metadata = {
  title: "35MM / Ny forside",
  robots: { index: false, follow: false },
};

export default function HomepageReview() {
  return <DirectorsSurface><HomepageLab /></DirectorsSurface>;
}
