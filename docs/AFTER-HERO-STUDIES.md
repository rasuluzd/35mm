# Tre seksjonsstudier — 19. september 2026

## Valgt videreføring — Kryssklipp, 21. september 2026

Brukeren valgte Kryssklipp. Den offentlige forsiden og `/utforsk/etter-hero?variant=kryssklipp` bruker nå samme videreutviklede innhold under den uendrede Bildefelt-heroen og Splitt-navigasjonen. Identiteten bygger på 35mms eksisterende fonter, farger og forskjøvede kutt; Nyfane er referanse for helhet, ikke en kilde til kopierte fonter eller farger. Modus er fortsatt Experience, med direkte tilgang til filmene og en enklere mobilreise.

Ilden puster liv, The team og Pauserommet er direkte avspillingslenker. Peker eller tastaturfokus gir et felt mer plass på desktop, uten et ekstra valgklikk. På mobil står alle tre filmene åpne i vanlig dokumentflyt; titler, metadata og lenker til prosjektet er tilgjengelige uten hover. En lokal pause styrer forhåndsvisningen. Hoang, Overhand og Helt texyy gir tre ulike tjenestekomposisjoner, etterfulgt av en kort studiopassasje med Grillz og en enkel inngang til kontakt. Lysbord og Utsnitt beholdes som studier.

Gjeldende kilde er `src/components/directors-cut/kryssklipp.tsx` og `kryssklipp.css`; [Kryssklipp-revisjonen](KRYSSKLIPP-REVISION.md) fører kontroll og begrensninger. Skjermbildene i `kryssklipp-evidence/` gjelder denne runden. Den historiske tabellen, kontrollen og bildene nedenfor beskriver den første studien, inkludert det tidligere ekstra valgsteget på mobil.

## Historisk studie og kontroll — 19. september 2026

Brukeren ønsker en dristigere, kunstnerisk seksjon rett under heroen, der selve arbeidet bærer mer enn teksten. Tre fungerende forslag er implementert i den eksisterende siden. Dette er en lokal komposisjonsstudie, ikke et bytte av identitet. Dybde, eksisterende fonter og ressurser, den faktiske Splitt-komposisjonen og heroen er felles. Ingen variant er valgt som ny offentlig standard; `DESIGN.md` og `PRODUCT.md` er ikke endret av denne dokumentasjonspasseringen.

Modus: Experience. Filmene leder; handlingen er å utforske eller spille et reelt arbeid. Lite tekst, ekte navn, tydelige kontroller og normal scrolling. Ingen ekstra avhengigheter, filmklisjeer, nye kundepåstander eller ekstern media.

| Variant | Komposisjon i første skjerm etter hero | Signaturinteraksjon | Mobil |
|---|---|---|---|
| Lysbord | Et asymmetrisk bildeessay på eksisterende sølvflate. Fem store, delvis overlappende stillbilder med synlige titler. | Bildet løftes og retter seg ved peker/fokus. Et klikk spiller den faktiske filmen. | Egen vekslende komposisjon med store motiv og direkte trykkflater. |
| Kryssklipp | Tre filmer fyller hele bredden; ett aktivt bildefelt har størst plass. | Velg et felt; filmen får rom og én lydløs forhåndsvisning spiller. Egen kontroll åpner full film. | Tre vannrette felt hvor valgt film får høyden. Samme handling med trykk og tastatur. |
| Utsnitt | Ett ekte filmbilde fordelt på fem forskjøvede deler. | «Samle bildet» registrerer delene til en bevegelig flate. Tre reelle filmer kan velges. Ikke presentert som en VFX-breakdown. | Delene deles horisontalt for å bevare gjenkjennelig motiv på smal skjerm. |

Kvalitetsmål: gjenkjennelige bilder ved første visning, kontrollert fremfor tilfeldig overlapp, tydelig forskjell mellom de tre komposisjonene, tilgjengelig avspilling uten hover, ingen tekstbåren salgspresentasjon. Typografi rundt bildene er liten og funksjonell; store ord brukes bare der de er faktiske filmtitler.

Lokale visninger: [Lysbord](http://localhost:3005/utforsk/etter-hero?variant=lysbord#work), [Kryssklipp](http://localhost:3005/utforsk/etter-hero?variant=kryssklipp#work) og [Utsnitt](http://localhost:3005/utforsk/etter-hero?variant=utsnitt#work). En felles sammenligningsrad bytter seksjon; «Til hero» viser sammenhengen. Ruten er noindex. Den normale forsiden er uendret. Resten av tjeneste- og kontaktinnholdet vises i samme side. Studien er ikke publisert.

Implementasjon: [work-studies.tsx](../src/components/directors-cut/work-studies.tsx) og [work-studies.css](../src/components/directors-cut/work-studies.css); én valgfri `workSection` i den eksisterende Bildefelt-komposisjonen. Hero-funksjonen og dens CSS er urørt.

## Kontroll og bilder

Bygg og TypeScript bestått etter siste CSS-endringer. Lint: null feil, 12 eksisterende advarsler. Prosjektets syv eksisterende tester bestått. Alle tre variant-URL-er returnerer HTTP 200 og har noindex.

Integrert nettleser, før de siste tre CSS-justeringene: alle tre komposisjoner sett ved 1440 × 1000 og 390 × 844. Utsnitt åpnet med «Samle bildet» og én aktiv video bekreftet. Kryssklipp skiftet til første film ved mobilbredde; én aktiv video bekreftet. De inspiserte visningene hadde ingen horisontal overflow. Første kontroll avdekket for stor ankermarg og mulig utflytende fragmenter; begge rettet, og Utsnitt kontrollert på nytt ved 390 × 844 uten overflow. Ingen fysisk mobiltest. Det er ikke gjennomført en ny full kontroll av tastaturbruk og fullskjerm i denne runden; den eksisterende filmavspilleren gjenbrukes.

Siste kildekodejusteringer flytter Lysbord-titlene over bildene og avspillingsmerkene øverst til venstre, gir Lysbord mørk fokusmarkering og beholder full tekstdekkevne i Utsnitts filmvelger mens bare miniatyrbildene dempes. Kodegjennomgangen bekreftet kontrastrettingene. Overlapprettingen i Lysbord er bare delvis verifisert: koden adresserer mekanismen, men en ny nettleservisning er ikke kontrollert.

Alle skjermbildene nedenfor er fra før disse tre siste CSS-justeringene og er derfor ikke en visuell godkjenning av sluttversjonen. Lysbord og Kryssklipp mobil er også fra før ankermargrettingen og viser en tidligere mellomlagret logo; logofilen er ikke endret. Nytt opptak lot seg ikke gjennomføre etter `ERR_NETWORK_IO_SUSPENDED` og deretter blokkert tilgang til nettleserens data-feilside.

| Lysbord | Kryssklipp | Utsnitt |
|---|---|---|
| ![Lysbord desktop](after-hero-evidence/lysbord-desktop.png) | ![Kryssklipp desktop](after-hero-evidence/kryssklipp-desktop.png) | ![Utsnitt desktop](after-hero-evidence/utsnitt-desktop.png) |
| ![Lysbord mobil](after-hero-evidence/lysbord-mobile.png) | ![Kryssklipp mobil](after-hero-evidence/kryssklipp-mobile.png) | ![Utsnitt mobil](after-hero-evidence/utsnitt-mobile.png) |

Impeccable-detektoren kunne ikke kjøres: Windows-launcheren svarte «The system cannot execute the specified program.» Kodekontroller og manuell visuell vurdering er derfor ført separat.
