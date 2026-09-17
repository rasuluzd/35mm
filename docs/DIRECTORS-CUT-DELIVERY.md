# 35MM — leveranse 17. september 2026

Åpne [variantoversikten](http://127.0.0.1:3000/utforsk). Den samler seks fungerende retninger og den bevarte Monolith-referansen. Dette er en lokal sammenligningsrunde; ingenting er publisert.

## Opplevelsen

| Retning | Hovedidé | Åpne |
|---|---|---|
| **Ramme — anbefalt** | Den originale logoen møter en filmramme som skifter størrelse og rolle gjennom reisen. | [/utforsk/ramme](http://127.0.0.1:3000/utforsk/ramme) |
| Lysrom | Varmt projeksjonslys, optisk dybde og seriftypografi. | [/utforsk/lysrom](http://127.0.0.1:3000/utforsk/lysrom) |
| Kontaktark | Et visuelt arbeidsbord der kundebehov omorganiserer faktiske arbeider. | [/utforsk/kontaktark](http://127.0.0.1:3000/utforsk/kontaktark) |
| Fortekst | Store filmtitler, klipp og tydelige kapitler for tilbudet. | [/utforsk/fortekst](http://127.0.0.1:3000/utforsk/fortekst) |
| Projeksjon | Perspektiviske filmflater som samler seg til et visningsrom. | [/utforsk/projeksjon](http://127.0.0.1:3000/utforsk/projeksjon) |
| Flater | Bredden mellom produksjon, kampanjefilm og ekte vertikalt innhold organiserer siden. | [/utforsk/flater](http://127.0.0.1:3000/utforsk/flater) |

Ramme er videreført på forsiden, alle 15 prosjektsider for det leverte materialet, arbeidsarkivet, Studio, Hva vi gjør og kontakt. Den gjør 35MM-navnet til en romlig idé og beholder en konkret forklaring av film, kampanje og løpende innhold. Dette er en anbefaling, ikke en påstått endelig godkjenning fra brukeren.

[Monolith](http://127.0.0.1:3000/retninger/monolith) og tidligere header-/hero-kombinasjoner er bevart. `/utforsk` og konseptrutene er merket noindex og er ikke lenket inn i den offentlige navigasjonen.

## Materiale og vedlikehold

- 18 leverte kildefiler er kartlagt til 15 redaksjonelle arbeider. Alle har en plass i registeret, arkivet, full avspilling og en egen prosjektrute.
- Tre nye, lydløse montasjer: 25 sekunder, 15 sekunder og en egen mobilkomposisjon på 19,75 sekunder. Bredt materiale beholdes helt innenfor den stående komposisjonen.
- Originalfiler og eksisterende fullfilmer er bevart. Hashkontroll, tidslinjer, kontaktark og dekodingskontroll finnes i `assets/directors-cut/`.
- `src/lib/original-films.ts` er registeret. En ny post gir automatisk prosjekt, arkivoppføring, spiller og plass i den utvidede oversikten. `silent: true` brukes for arbeid uten lydspor.

Se [medieoversikten og instruksene](DIRECTORS-CUT-MEDIA.md) for filkart, bruk, klippebeslutninger og hvordan nye arbeider legges til.

## Teknikken og valgene

Next.js og React beholdes. GSAP ScrollTrigger styrer Rammes ramme/typografi; Web Animations brukes til Kontaktarks omorganisering; CSS-perspektiv bygger Projeksjons faktiske flater. HTML-video og native dialog gir kontrollert avspilling og meny. FFmpeg bygger de dokumenterte klippene fra reelle kilder. Fontene er lokale ressurser med OFL-lisens. Ingen ny abonnementstjeneste er innført.

Feelm ble undersøkt i den integrerte nettleseren på desktop og mobil, med meny, arbeid og prosjektvisning. Somesuch og Division ga henholdsvis redaksjonell og spillerrelatert innsikt. [Researchnotatet](DIRECTORS-CUT-RESEARCH.md) skiller observasjonene fra teknologivurderingene. [Retningsnotatet](DIRECTORS-CUT-DIRECTION.md) beskriver konseptene og Rammes sammenheng.

## Kontroller som faktisk er utført

- Alle seks åpninger visuelt kontrollert på desktop og mobil. Gjennomganger av videre innhold, tilbud, arbeid og kontakt, med ekstra iterasjon på Ramme. Siste mobile meny → arbeid/tilbud → film → retur kontrollert for alle seks.
- Viewporter omfattet 1440 × 900, omtrent 1000 × 780, 390 × 844 og en spillerkontroll ved 844 × 390. Dette er nettleservisninger, ikke tester på fysiske telefoner.
- Faktisk filmavspilling, pause, søking, mute, volumkontroll, slutt-/replay-visning og stille film kontrollert gjennom spillerens synlige tilstand. Fullskjerm på vanlig vindusstørrelse og Tilbake fra fullskjerm kontrollert. Fremover åpner filmen pauset. Prosjektlenker og direkte film-URL kontrollert.
- Meny åpnet/lukket gjentatte ganger. Escape og fokusretur fra film til utløser/menyknapp kontrollert. Tastaturnavigasjon mellom tilbudsfaner og norsk/engelsk språkbytte kontrollert. Native dialog holder bakgrunnsinnhold utenfor den aktive dialogen.
- Samlet bevegelsespause kontrollert, inkludert bytte fra mobil til desktop mens pause er aktiv. Rettet både ny ScrollTrigger som overså pausen, og et gammelt videobilde som ikke fulgte det nye formatet.
- Arkivets kategorifilter kontrollert. Kontakt med `Ongoing content` forhåndsvalgt lager et korrekt lokalt utkast og sier tydelig at ingenting er sendt. Ingen e-post ble sendt under testen.
- 28 av 28 kontrollerte ruter svarte HTTP 200 med forventet innhold; alle 15 originale prosjektvisninger finnes. 105 registrerte mediefiler og seks montage-/posterfiler finnes og er ikke tomme. Se [rutekontrollen](DIRECTORS-CUT-ROUTE-CHECKS.json).
- `npm run build` bestått, inkludert TypeScript og generering av 28 sider. `npm run typecheck` bestått under arbeidet. `npm run lint`: null feil, fem råd om ordinære `img`-elementer. Ingen ytelsesrunde er utført.
- `git diff --check` bestått; Git varsler kun om normalisering av linjeskift. Nettleserens innsamlede JavaScript-feillogg var tom ved siste kontroll.

## Presise begrensninger

Mediene er visuelt vurdert via kontaktark og utvalgte start-/midt-/sluttbilder, samt faktisk avspilling av et utvalg i nettleseren. Alle 18 kildefiler er ikke sett uavbrutt med lyd. Lydspor er teknisk registrert; det er ikke gjort en lytte- eller miksbedømming.

OS-styrt redusert bevegelse og databruk har en implementert alternativ presentasjon. Koden er gjennomgått; selve OS-preferansen er ikke emulert i nettleserverktøyet. Bevegelsespause er testet separat. Safari/iOS og Android-fullskjerm er ikke verifisert på fysiske enheter. Ingen full skjermleserrevisjon er utført.

Produksjonskreditering, dokumenterte kundeoppdrag/resultater og tekstefiler er ikke levert og er derfor ikke oppfunnet. Kontakt bruker fortsatt et lokalt e-postutkast; direkte innsending krever en valgt backend. Det lokale resultatet kan vurderes nå uten disse opplysningene. Publisering krever separat godkjenning.
