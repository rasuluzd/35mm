import { originalProjects } from "./original-films";

export type MediaAsset = {
  src?: string; poster: string; mobileSrc?: string; mobilePoster?: string;
  aspectRatio: string; position: string; mobilePosition: string; alt: string;
  status: "temporary" | "final"; captions?: { src: string; language: string; label: string };
};
export type VfxBreakdown = { before: string; after: string; beforeAlt: string; afterAlt: string; caption: string; aspectRatio: string };
export type ProjectCategory = "Commercial" | "Fashion" | "Culture" | "Documentary" | "Movement" | "Atmosphere" | "Portrait" | "VFX" | "CGI" | "Post-production" | "Experiment" | "Campaign";
export type BilingualText = { en: string; nb: string };
export type Credit = { role: string; name: string; url?: string };
export type ProjectStill = { src: string; alt: string; aspectRatio: string; caption?: BilingualText };
export type ProjectModule =
  | { type: "context"; id: string; title: BilingualText; body: BilingualText; detail?: BilingualText }
  | { type: "image"; id: string; image: ProjectStill }
  | { type: "gallery"; id: string; title: BilingualText; images: ProjectStill[] }
  | { type: "video"; id: string; title: BilingualText; media: MediaAsset };
export type Project = {
  slug: string; title: string; category: ProjectCategory; year?: number;
  description: string; note: string; palette: string; client?: string; director?: string;
  directors: { name: string; url?: string }[]; production: string[]; authorship: Credit[];
  tags: string[]; formats: string[]; featured: boolean; featuredOrder?: number;
  archiveStatus: "published" | "unlisted" | "draft"; relatedSlugs: string[];
  translations?: { nb?: { title?: string; description?: string; note?: string } };
  modules: ProjectModule[];
  hero: MediaAsset; film?: MediaAsset; stills: ProjectStill[];
  alternateCuts: { title: string; media: MediaAsset }[]; bts: { title: string; media: MediaAsset }[];
  credits: Credit[]; vfxCredits: Credit[]; postCredits: Credit[]; socialImage: string;
  breakdowns?: VfxBreakdown[];
  deliverables?: string[];
};
// The archive is the supplied films only. The four licensed stock studies that used to sit unlisted beside them
// (with their licence notes) are retired; their encodes stay in public/media for provenance only.
export const projects: Project[] = originalProjects;
export function getProject(slug: string) { return projects.find((project) => project.slug === slug && project.archiveStatus !== "draft"); }
