import { ArchiveReturn, ArchiveScrollRestore } from "@/components/archive-origin-link";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { WorkWall } from "@/components/directors-cut/work-wall";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";

export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Arbeid" : "Work", "/work", locale === "nb" ? "Alt arbeidet til 35MM på én side: reklame, kortfilm, reels, reise og 3D." : "All of 35MM's work on one page: commercials, short films, reels, travel and 3D.", undefined, locale); }

/** All the work on one page, each kind standing together. Older links into the paged archive (?page=, ?category=, ?q=) land here too. */
export default function Work() {
  return <DirectorsSurface><SiteFrame className="ww-page"><ArchiveScrollRestore /><ArchiveReturn /><WorkWall /></SiteFrame></DirectorsSurface>;
}
