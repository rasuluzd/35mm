import Link from "next/link";
import Image from "next/image";
import { directions } from "@/lib/hero-directions";
import { DirectionScene } from "@/components/directions/direction-scene";
import { Arrow } from "@/components/icons";
export const metadata = {title:"Fem nye retninger",robots:{index:false,follow:false}};
export default function DirectionGallery() {
  return <main id="main" className="direction-gallery"><header className="gallery-top"><Link href="/" aria-label="Til 35MM"><Image src="/brand/35mm.svg" alt="35MM" width={955} height={308} unoptimized /></Link><span>Et nytt førsteinntrykk</span><span>5 retninger / 2026</span></header>
    <div className="gallery-heading"><h1>Fem måter å<br /><em>bli husket på.</em></h1><div><p>Se dem i bevegelse.<br />Velg den du kjenner i magen.</p><span>Hver retning er en fungerende hero med et automatisk reel.</span></div></div>
    <div className="direction-options">{directions.map(direction=><article key={direction.id} className={`direction-option option-${direction.id}`}><Link href={`/retninger/${direction.id}`} className="direction-art" aria-label={`Opplev ${direction.name}`}><DirectionScene direction={direction.id} compact /></Link><div className="direction-option-caption"><span>{direction.number}</span><div><h2><Link href={`/retninger/${direction.id}`}>{direction.name}</Link></h2><p>{direction.description}</p><small>{direction.character}</small></div><Link href={`/retninger/${direction.id}`} className="direction-open" aria-label={`Opplev ${direction.name}`}><Arrow diagonal /></Link></div></article>)}</div>
    <footer className="gallery-bottom"><p>Hvilken retning skal bli 35MM?</p><span>Svar med navnet eller nummeret i chatten.</span><small>Konseptvisninger med lisensiert referansemateriale. Ingen kundeproduksjoner er lagt til eller påstått.</small></footer>
  </main>;
}
