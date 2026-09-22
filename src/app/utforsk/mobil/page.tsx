import Link from "next/link";
import { mobileDirections, directionBase } from "@/lib/mobile-directions";

export default function MobileDirectionsIndex() {
  return <main className="md-directory" id="main"><img src="/brand/35mm.svg" alt="35mm" width="100" height="45" /><h1>Fire måter<br />å se på.</h1><p>Mobilstudier. Samme hero, samme arbeider. Fire egne retninger for resten av opplevelsen.</p><div className="md-directions-list">{mobileDirections.map((direction) => <article key={direction.id} style={{ background: direction.color }}><h2>{direction.name}</h2><p>{direction.idea}</p><Link href={`${directionBase(direction.id)}#work`}>Åpne mobilversjonen <span aria-hidden="true">↗</span></Link><Link href={directionBase(direction.id)}>Start med heroen</Link></article>)}</div><p className="md-directory-note">Forhåndsvisninger. Hovedsiden er uendret. 3D-studiene er interne demonstrasjoner, ikke kundeoppdrag.</p><Link href="/utforsk/mobil/dokumentasjon">Se mobilbilder og testoversikt</Link></main>;
}
