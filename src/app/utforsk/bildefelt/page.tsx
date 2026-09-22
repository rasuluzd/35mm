import Link from "next/link";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { BildefeltExperience } from "@/components/directors-cut/bildefelt";
import "../review.css";
export const metadata = { title: "Dybde / ny designrunde", robots: { index: false, follow: false } };
export default async function BildefeltReview({ searchParams }: { searchParams: Promise<{ hero?: string; surface?: string }> }) {
  const { hero, surface } = await searchParams;
  if (hero || surface) return <DirectorsSurface><BildefeltExperience opening={hero === "aperture" ? "aperture" : "depth"} production={surface === "silver" || surface === "warm" ? surface : "carbon"} review /></DirectorsSurface>;
  return <main id="main" className="dc-review">
    <header><img src="/brand/35mm.svg" alt="35MM" /><span>Designrunde / Dybde videreført</span><Link href="/">Åpne anbefalt helhet</Link></header>
    <section className="dc-review-intro"><h1>Dybde.<br />Med et tydeligere fokus.</h1><div><p>Utgangspunktet er Dybde på port 3000. Rommet samler seg nå til et bildefelt med arbeid fra flere produksjoner. Kortere koreografi på mobil, samme optiske idé på stor skjerm.</p><p>Alternativene nedenfor viser samme innhold og samme sider. Bare heroens bevegelse eller behandlingen av «Kreativ produksjon» endres.</p></div></section>
    <section className="dc-review-grid" aria-label="Sammenlign hero"><article><h2>Dybde → bildefelt</h2><p>Anbefalt. Fotografiske plan kommer på plass og fargen trer frem. Budskap og handling står i ro mens bildet beveger seg.</p><Link href="/utforsk/bildefelt?hero=depth">Opplev dybdeovergangen</Link></article><article><h2>Åpnende utsnitt</h2><p>Alternativ. En smal, gråtonet bildeflate åpnes til full bredde og farge. Roligere, men med mindre av Dybdes romlige karakter.</p><Link href="/utforsk/bildefelt?hero=aperture">Opplev utsnittet</Link></article><article><h2>Forrige Dybde</h2><p>Bevart for sammenligning: det tidligere visningsrommet og Ilden puster liv som fast hovedfilm.</p><Link href="/utforsk/dybde">Åpne forrige versjon</Link></article></section>
    <section className="dc-review-previous"><h2>Kreativ produksjon</h2><p>Det samme valgte bildet fra Hoang, satt inn i hele forsiden med tre ulike lys- og fargebehandlinger.</p></section>
    <section className="dc-review-grid" aria-label="Sammenlign overflater">{[{id:"carbon",title:"Kull og sølv",text:"Anbefalt. Gråtonet arkitektur bærer typografien; mørke flater holder forbindelsen til filmene."},{id:"silver",title:"Lys sølv",text:"En lysere fotografisk flate gir et tydeligere skifte, men mindre dybde i overgangen fra hero."},{id:"warm",title:"Varmt lys",text:"Varm gråtone og dempet rav. Mer taktilt, men med større avstand til det kjølige bildefeltet."}].map(item=><article key={item.id}><h2>{item.title}</h2><p>{item.text}</p><Link href={`/utforsk/bildefelt?surface=${item.id}#approach`}>Se i sammenheng</Link></article>)}</section>
    <footer><p>Lokale forhåndsvisninger. Ingen publisering er utført.</p><Link href="/">Til anbefalt forside</Link></footer>
  </main>;
}
