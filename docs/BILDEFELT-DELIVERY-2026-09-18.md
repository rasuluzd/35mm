# Dybde videreført — gjennomføring og kontroll

Den anbefalte helheten ligger på `/` på vanlig port 3000. Utgangspunktet var den eksisterende Dybde-versjonen der, ikke Ramme. Arbeidet er lokalt; ingen publisering er utført. Ingen andre prosjekter er endret.

## Beslutninger

- Behold Dybdes romlige idé, men la faktiske bildeplan samles til ett lesbart bildefelt. Selskapets budskap og handling står i ro. Mobil har en egen vertikal komposisjon og kortere scrollstrekning. Svært lave skjermer bruker vanlig dokumentflyt. Ingen scroll-låsing.
- «Se video» i åpningen viser en faktisk 15,25 sekunders, lydløs montasje fra fire produksjoner. Den beskrives som et utvalg, ikke en full selskapsfilm. Det er et eksplisitt skille mellom ambient bevegelse og valgt avspilling.
- Velg kull/sølv-behandlingen av det utvalgte Hoang-bildet. Den beholder den fotografiske dybden fra åpningen og lar farge i arbeidene få plass. Lys sølv og varmt lys er bevart i samme faktiske sidesammenheng.
- Typografi, bildekanter, varierende kildeformater, meny og spiller deler samme system. Tre utvalgte arbeider på forsiden; egen kuratert oversikt med søk og filtre. Cases åpner med valgt still og tydelig videohandling, deretter faktisk kontekst, relevant tjeneste og andre arbeider.
- Samarbeidsdelen tar imot et behov/en idé, en klar brief eller eksisterende materiale. Den viser ulike veier gjennom samme komposisjon. Bildet er eksplisitt merket ferdig arbeid; ingen prosessdokumenter eller BTS er fabrikert.
- Nye prosjekter er uavhengige av heroens komposisjon. Arkivet bruker redaksjonell rekkefølge med automatisk inkludering av nye publiserte prosjekter.

## Sammenligninger

`/utforsk/bildefelt` samler dybdeovergangen, alternativet med åpnende utsnitt og tre produksjonsflater. `/utforsk/dybde` beholder den tidligere heroen og forsiden, inkludert gammel prosessillustrasjon og footer. De øvrige gamle retningene er også beholdt.

## Faktisk browserkontroll

Gjennomført i integrert Chromium med viewport-tilpasning, ikke fysisk telefon:

- Dybde før endring: vanlig scrolling på mobil, inklusive start, mellomposisjon og avslutning.
- Ny åpning: native scrolling på desktop og mobil; start, mellomposisjon, oppløst bilde, returen oppover og overgangen til tilbudet. Størrelser omfattet 1440×900, 1366×650, 390×844, 375×667 og 320×568. Kompakte høyder fikk særskilt CSS etter at kontrollene først lå for langt ned.
- Mobil produksjonsflate, arbeid og samarbeidsdel. Tabvalg endrer faktisk forklaring og komposisjon; pil/Home/End-kontroll kontrollert. Bildehøyde rettet så kildeforholdet 64:27 bevares.
- Meny, norsk/engelsk, redusert bevegelse, prosjektinngang fra oversikt, portrettcase, case til tjeneste, kontakt fra tjeneste, studio og tilbake til oversikt.
- Montasje og Helt texyy: faktisk tidsfremdrift bekreftet, pause, seek, lydkontroll og lukking med Escape. Fokus returnerer til filmhandlingen. Liggende 844×390 spiller viser kontrollene uten å skjule lydknappen. Fullskjermknapp finnes, men operativsystemets fullskjermmodus er ikke sertifisert.
- Arkivets kategorifilter, tomt søkeresultat og nullstilling. Kuratert rekkefølge og formatfilter i renderkontroll. Avanserte filtre kollapset; tittelbrytning korrigert.
- Film- og kampanjetjeneste, studio og kontakt kontrollert ved 320 px: ingen horisontal dokument- eller tekstoverflyt og ingen ødelagte ferdiglastede bilder. Enslige punktum i studio-/kontakttitler er fjernet.
- Kontakt laget et lokalt utkast med syntetiske testdata og riktig forhåndsvalgt tjeneste. Resultatet sier eksplisitt at ingenting er sendt. Ingen e-post ble sendt.
- Ren sluttfane på forsiden ga ingen console errors/warnings. HMR under utviklingen hadde tidligere meldt manglende CSS-link ved flere varme stilbytter; ikke observert i ren sluttfane.

Én mellomtilstand ved footer-navigasjon viste en bevart scrollposisjon. Ny kontroll med fullført navigasjon ga korrekt topposisjon; ingen generell scroll-overstyring ble lagt inn basert på den tvetydige observasjonen. Fysisk touch-inerti, Safari og mobil nettleserchrome er ikke testet.

## Tekniske kontroller

- `npm run build`: bestått etter siste kodeendringer, 34 genererte sider.
- `npm run check`: TypeScript og ESLint uten feil; 12 varsler om vanlige `img`-elementer i nye og historiske flater.
- `node --test tests/*.test.mjs`: 7 av 7 bestått. Dette inkluderer eksisterende sekvens- og innholdsregler; det er ikke automatisk visuell testing av den nye heroen.
- `node scripts/site-content-audit.mjs`: 31 ruter uten feil, alle 15 arbeider tilgjengelige, ingen manglende eller gjentatte registrerte hovedplasseringer.
- `git diff --check`: bestått.
- Ny generell delingsgrafikk fra `/opengraph-image`: HTTP 200 og visuelt kontrollert. Et tilfeldig kundearbeid definerer ikke lenger forsidedelingen.

Feelm-observasjoner og avspillingsbegrensningen er dokumentert i [researchnotatet](BILDEFELT-RESEARCH-2026-09-18.md). Stillvalg, forkastede kandidater og kildeproveniens ligger i [materialnotatet](BILDEFELT-MEDIA-2026-09-18.md). Gjeldende system er beskrevet i [designkontrakten](BILDEFELT-DIRECTION-2026-09-18.md).
