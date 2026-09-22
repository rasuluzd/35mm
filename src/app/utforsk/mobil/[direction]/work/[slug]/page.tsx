import { notFound } from "next/navigation";
import { MobileProject } from "@/components/mobile-directions/experience";
import { isMobileDirection, mobileDirections } from "@/lib/mobile-directions";
import { originalFilms } from "@/lib/original-films";
export function generateStaticParams() { return mobileDirections.flatMap(item => originalFilms.map(film => ({ direction: item.id, slug: film.id }))); }
export async function generateMetadata({ params }: { params: Promise<{ direction: string; slug: string }> }) { const { slug } = await params; const film = originalFilms.find(item => item.id === slug); return { title: film?.title || "Arbeid", openGraph: film ? { title: film.title, images: [film.media.poster] } : undefined }; }
export default async function MobileProjectPage({ params }: { params: Promise<{ direction: string; slug: string }> }) { const { direction, slug } = await params; if (!isMobileDirection(direction) || !originalFilms.some(film => film.id === slug)) notFound(); return <MobileProject direction={direction} id={slug} />; }
