import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/icons";
import { Reel } from "./reel";
import type { DirectionId } from "@/lib/hero-directions";

function Mark({className=""}:{className?:string}){return <Image className={`concept-mark ${className}`} src="/brand/35mm.svg" alt="35MM" width={955} height={308} unoptimized />;}
function SceneHeader({compact}:{compact:boolean}){
  if(compact)return <div className="concept-header compact-header" aria-hidden="true"><Mark/><span>Ideer fortjener å bli sett.</span></div>;
  return <header className="concept-header"><Link href="/" aria-label="35MM – hjem"><Mark/></Link><span>Ideer fortjener å bli sett.</span><nav aria-label="Hovedmeny"><Link href="/work">Arbeider</Link><Link href="/studio">Om oss</Link><Link href="/contact">La oss snakke <Arrow diagonal/></Link></nav></header>;
}
function Cta({compact,children}:{compact:boolean;children:React.ReactNode}){return compact?<span className="concept-cta">{children}<Arrow diagonal/></span>:<Link href="/contact" className="concept-cta">{children}<Arrow diagonal/></Link>;}
function Still({src,className=""}:{src:string;className?:string}){return <Image src={src} alt="" fill sizes="(max-width: 700px) 80vw, 50vw" className={className} />;}

export function DirectionScene({direction,compact=false}:{direction:DirectionId;compact?:boolean}){
  const Title=compact?"h3":"h1";
  return <section className={`direction-scene scene-${direction}${compact?" scene-compact":""}`} aria-label={compact?undefined:"35MM — et nytt førsteinntrykk"}>
    <SceneHeader compact={compact}/>
    {direction==="hard-cut"&&<>
      <div className="hard-film"><Reel poster="/media/court-opening.webp" compact={compact}/></div>
      <div className="hard-shade"/>
      <div className="hard-ribbon" aria-hidden="true"><span>Gjør et inntrykk.</span><span>Gjør et inntrykk.</span></div>
      <Title className="hard-title"><span>Umulig</span><span>å overse<span className="hard-dot">.</span></span></Title>
      <div className="hard-footer"><p>Ideer som tar plass.<br/>Uttrykk som setter spor.</p><Cta compact={compact}>Skap noe med oss</Cta><Mark/></div>
      <div className="hard-cut-line" aria-hidden="true"/>
    </>}
    {direction==="portal"&&<>
      <div className="portal-ghost" aria-hidden="true"><Mark/></div>
      <div className="portal-orbit" aria-hidden="true"/>
      <div className="portal-lens"><Reel poster="/media/night-opening.webp" compact={compact} refract rate={.85} offset={2.5}/><div className="portal-glass"/></div>
      <Title className="portal-title"><span>Ut av</span><em>det vanlige.</em></Title>
      <div className="portal-footer"><p>Der ideene dine får<br/>nye dimensjoner.</p><Cta compact={compact}>Ta spranget</Cta><span>Se for deg mer.</span></div>
    </>}
    {direction==="street-press"&&<>
      <div className="press-wall" aria-hidden="true">
        <div className="press-print print-left"><Still src="/media/boxer-opening.webp"/><span>Følg følelsen.</span></div>
        <div className="press-print print-right"><Still src="/media/court-opening.webp"/><span>TA PLASS.</span></div>
        <div className="press-print print-main"><Reel poster="/media/street-opening.webp" compact={compact} offset={5.1}/><span className="press-imprint">35MM / En annen energi</span></div>
        <div className="press-sticker"><span>Mer mage.<br/>Mindre mal.</span></div>
        <div className="press-label">INGEN<br/>BAKGRUNNSSTØY.</div>
      </div>
      <Title className="press-title"><span>Lag litt</span><em>støy.</em></Title>
      <div className="press-footer"><p>For ideer som vil<br/>ut i verden.</p><Cta compact={compact}>Sett noe i gang</Cta><Mark/></div>
    </>}
    {direction==="monolith"&&<>
      <div className="mono-floor" aria-hidden="true"/>
      <div className="mono-stage" aria-hidden="true">
        <div className="mono-screen screen-left"><Reel poster="/media/boxer-opening.webp" compact={compact} offset={3.7}/><span>Se det for deg.</span></div>
        <div className="mono-screen screen-center"><Reel poster="/media/court-opening.webp" compact={compact}/><Mark/></div>
        <div className="mono-screen screen-right"><Reel poster="/media/street-opening.webp" compact={compact} offset={6.8}/><span>Gjør det virkelig.</span></div>
      </div>
      <Title className="mono-title"><span>Tenk</span><span>større.</span></Title>
      <div className="mono-footer"><p>For ideene som fortjener<br/>et større liv.</p><Cta compact={compact}>La oss løfte blikket</Cta><span>Fra første tanke.<br/>Til siste inntrykk.</span></div>
    </>}
    {direction==="obsession"&&<>
      <div className="obsession-frame"><Reel poster="/media/boxer-opening.webp" compact={compact} rate={.65} offset={3.7}/></div>
      <div className="obsession-line" aria-hidden="true"/>
      <div className="obsession-kicker">Et øyeblikk. Et helt annet etterpå.</div>
      <Title className="obsession-title"><span>Noe blir</span><em>værende.</em></Title>
      <div className="obsession-footer"><p>Vi skaper det du<br/>tar med deg videre.</p><Cta compact={compact}>Begynn med en følelse</Cta><Mark/></div>
    </>}
  </section>;
}
