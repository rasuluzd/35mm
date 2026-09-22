import { notFound } from "next/navigation";
import { MobileExperience } from "@/components/mobile-directions/experience";
import { isMobileDirection, mobileDirections } from "@/lib/mobile-directions";
export function generateStaticParams() { return mobileDirections.map(item => ({ direction: item.id })); }
export async function generateMetadata({ params }: { params: Promise<{ direction: string }> }) { const { direction } = await params; return { title: `35mm / ${mobileDirections.find(item => item.id === direction)?.name || "Mobilstudie"}` }; }
export default async function MobileDirectionPage({ params }: { params: Promise<{ direction: string }> }) { const { direction } = await params; if (!isMobileDirection(direction)) notFound(); return <MobileExperience direction={direction} />; }
