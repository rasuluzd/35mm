import { notFound } from "next/navigation";
import { getProject } from "@/lib/projects";
import { socialImage } from "@/lib/social-image";
import { getLanguage } from "@/lib/server-language";
export const alt = "35MM — Filmstudie / Motion study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) { const project = getProject((await params).slug); if (!project) notFound(); return socialImage(project, await getLanguage()); }
