# Designundersøkelse — 18. september 2026

Dette notatet samler faktiske observasjoner fra hovedagentens undersøkelse i den integrerte nettleseren. Mobil ble undersøkt ved 390 × 844; desktop ved omtrent 1280–1440 px bredde. Observasjoner, designbeslutninger og begrensninger holdes atskilt nedenfor.

## Utgangspunkt: Dybde på localhost:3000

Den aktive Dybde-forsiden på `http://localhost:3000/` var utgangspunktet. Den historiske Ramme-varianten ble kort undersøkt, men brukeren presiserte at denne ikke var referansen for revisjonen.

Ved vanlig mobilscroll forsvant den første introduksjonsteksten før komposisjonen hadde funnet en tydelig sluttform. Et lite sentralt Ilden-bilde var omgitt av tomme rammeomriss. Etter omtrent 1,25 skjermhøyder med scrolling ble prosjektnavnet Ilden dominerende, mens lite informasjon om selskapet var igjen. Problemet gjaldt dermed både koreografi, ubrukt plass og hvem åpningen presenterte.

Designbeslutningen er å la 35MM og tilbudet forbli forståelig gjennom åpningen, bruke flere kilder i et faktisk kuratert utvalg og gi mobil en egen, kortere rammebevegelse. Bildet skal finne plassen sin uten scroll-låsing eller et langt mellomrom før neste innhold. Tomme omriss skal ikke bære komposisjonen alene.

## Feelm: struktur og reise

På [forsiden](https://feelm.no/) følger selskapets posisjonering etter en montasje i åpningen. Prosjektseksjonen viser GOLF, Accelerex, BOB, Salomon og Vince. Prosjektflatene lenker til egne casesider. Kategorimerking er tydeligere på desktop og forenkles på mobil. Identiteten til selskapet og presentasjonen av enkeltarbeider har dermed ulike oppgaver i reisen.

Menyen har Frontpage, Projects, Expertises, About og Contact. Projects åpner seks prosjektnavn, inkludert Wearngo. På desktop vises disse i en andre kolonne; på mobil erstatter prosjektlisten hovedlisten. Ingen selvstendig arbeidsoversikt ble funnet gjennom den undersøkte navigasjonen. Dette er en avgrenset observasjon, ikke dokumentasjon på at en slik side ikke finnes. Menyutløseren fremstod i den tilgjengelige nettleserstrukturen som et tilpasset element fremfor en semantisk knapp.

[Salomon](https://feelm.no/projects/salomon) og [GOLF](https://feelm.no/projects/golf) ble åpnet på både desktop og mobil. Sidene kombinerer tittel, tjenestemerking, en eksplisitt hovedfilm, ABOUT-tekst med oppdragets omfang og kontekst, metadata som bransje/år/sted og en tydelig kontaktvei. GOLF har i tillegg en egen innebygd BTS-film. Det gir prosjektet innhold utover et stort videobilde, uten å legge hele prosjektforklaringen på forsiden.

På [About](https://feelm.no/about) ble faktiske lagbilder, navn og roller undersøkt på desktop og mobil. [Commercials](https://feelm.no/expertises/commercials) gir et tydelig tjenesteløfte og et bilde før relevante prosjektlenker og kontakt. [Contact](https://feelm.no/contact) har et kort skjema. Skjemaet ble undersøkt på begge skjermstørrelser; ingenting ble sendt.

## Hva 35MM tar videre

- Selskapets åpning introduserer selskapet. Arbeidene gir konkrete bevis og får egne sider.
- Forsiden kuraterer noen få arbeider med en tydelig vei til en egen arbeidsoversikt. Nye arbeider skal kunne legges til uten å endre heroens konsept.
- Prosjektreisen går fra oversikt til case og videre til eksplisitt filmavspilling. Oppdragets faktiske innhold og en relevant neste handling skal være forståelig også uten avspilling.
- Tjenestesider forklarer kundens behov og mulige leveranser, med utvalgte relevante arbeider som bevis. De skal ikke være kopier av arbeidsoversikten.
- 35MM beholder direkte, forståelige hovedlenker til Arbeid, Tjenester, Studio og Kontakt. Feelms mekanisme der prosjektlisten erstatter hovedmenyen på mobil kopieres ikke.
- Meny, arbeid og tjenester bruker samme idé om bilde, innramming og avstand. Feelms formuleringer, rosa håndskrift, retrostruktur og kameraavlesninger brukes ikke som visuell oppskrift.

35MM har ikke tilsvarende godkjente lagbilder, biografier eller BTS-materiale i det leverte innholdet. Slike elementer skal ikke fabrikkeres for å etterligne mengden innhold hos Feelm. Se [materialgjennomgangen](BILDEFELT-MEDIA-2026-09-18.md) for kildegrunnlag og redaksjonell fordeling.

## Hva som ikke ble verifisert

Salomons Vimeo-spiller og GOLFs YouTube-spiller lastet inn med synlige kontroller. Forsøk på å starte avspilling via tilgjengelighetsstruktur, direkte koordinater og iframe-lokator ble blokkert av verktøyfeilen `Cannot safely inspect fractional iframe input coordinates`. Vellykket filmavspilling hos Feelm ble derfor ikke bekreftet. Synlige spillerkontroller er ikke det samme som testet avspilling.

Bakgrunnsvideo på forsiden ble visuelt vist på desktop. Enkelte bevegelige prosjektflater var tomme under mobilundersøkelsen. Det kan ikke ut fra denne økten fastslås at Feelms faktiske mobilopplevelse alltid har dette problemet.

Nyfane ble verken åpnet eller endret i denne runden. Arbeidet med å skille 35MM fra Nyfane bygger på brukerens beskrivelse av likheter og på grep i den eksisterende 35MM-løsningen, blant annet avrundede flater, typografisk rytme og blå seksjonsflater. Det skal ikke omtales som en verifisert sammenligning av nettstedene side om side.
