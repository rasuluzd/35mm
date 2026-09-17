import { notFound } from "next/navigation";
import { DirectorsPage } from "@/components/directors-cut/page";
import type { Concept } from "@/components/directors-cut/experience";
const concepts = ["ramme", "lysrom", "kontaktark", "fortekst", "projeksjon", "flater", "utsnitt", "anslag", "dybde"];
export async function generateMetadata({ params }: { params: Promise<{ concept: string }> }) { const { concept } = await params; return { title: `35MM / ${concept}`, robots: { index: false, follow: false } }; }
export default async function ConceptPage({ params }: { params: Promise<{ concept: string }> }) { const { concept } = await params; if (!concepts.includes(concept)) notFound(); return <DirectorsPage concept={concept as Concept} />; }
