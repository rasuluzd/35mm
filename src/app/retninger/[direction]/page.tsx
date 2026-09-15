import Link from "next/link";
import { notFound } from "next/navigation";
import { directions, getDirection } from "@/lib/hero-directions";
import { DirectionScene } from "@/components/directions/direction-scene";
import { MonolithPage } from "@/components/monolith/monolith-page";
export async function generateMetadata({params}:{params:Promise<{direction:string}>}) {const item=getDirection((await params).direction);return {title:item?`${item.name} — retning ${item.number}`:"Retning",robots:{index:false,follow:false}};}
export default async function DirectionPage({params,searchParams}:{params:Promise<{direction:string}>;searchParams:Promise<{showcase?:string;concept?:string}>}) {
  const item=getDirection((await params).direction);if(!item)notFound();
  if(item.id === "monolith") {const {showcase:variant,concept}=await searchParams;return <MonolithPage preview concept={concept === "billboard" || concept === "wordmark" ? concept : "spread"} variant={variant === "editorial" || variant === "diptych" ? variant : "sequence"} />;}
  return <main id="main" className={`direction-preview preview-${item.id}`}><DirectionScene direction={item.id} />
    <nav className="direction-preview-bar" aria-label="Velg en hero-retning"><Link href="/retninger" className="direction-back">Alle fem</Link><div>{directions.map(direction=><Link key={direction.id} aria-label={`${direction.number} ${direction.name}`} href={`/retninger/${direction.id}`} aria-current={direction.id===item.id?"page":undefined}><span>{direction.number}</span><strong>{direction.name}</strong></Link>)}</div><span className="direction-preview-note">Konseptvisning</span></nav>
  </main>;
}
