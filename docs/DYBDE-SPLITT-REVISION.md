# 35mm — Dybde med Splitt, 19. september 2026

## Retningen etter korrigeringen

Brukerens siste føring er styrende: Somesuch skal bidra med oppbygging og presentasjon av film, mens farger, fonter og stil bygger på den tidligere Dybde-versjonen med Splitt-header og -meny. Den tidligere bokstavelige stiloverføringen er erstattet.

Den eksisterende Splitt-komponenten er hentet ut fra navigasjonsstudien og brukes nå på forsiden, i arkivet, på tjeneste-, studio-, prosjekt- og kontaktsidene. Sammenligningskontrollene vises bare i studien. Den asymmetriske headeren, de fire bildebåndene og menyens opprinnelige typografi er beholdt.

Dybdes kull/petrol, sølv, varme aksent og eksisterende Barlow Condensed / Instrument Sans utgjør det visuelle systemet. Unbounded beholdes i Splitt og den lettere studioformuleringen. Filmene beholder egne farger. Temaet i `dybde-system.css` er avgrenset fra heroen; `somesuch-*`-filene inneholder fortsatt strukturen, men er ikke lenger visuell fasit.

## Hva som er bygget videre

| Strukturelt mønster | 35mm-løsning | Kontroll |
|---|---|---|
| Arbeid tidlig; tittel tett på filmen | Pauserommet etter heroen, deretter The team / Overhand i ulike størrelser | Forside desktop og mobil |
| Mediedrevet arkiv med små metadata | Ekte arkivdata, opprinnelige formater, søk, relevante filtre, liste og paginering | Filtrering, tomt søkeresultat, prosjekt og retur |
| Film foran støtteinnhold | Kort prosjektinformasjon, faktisk rolle der den er dokumentert, direkte avspilling | Liggende og stående film, ekte fullskjerm |
| Forside introduserer; undersider utdyper | Tre faktiske fagområder med fungerende detaljsider | Direkte besøk på alle tjenestesidene |
| Kort vei til kontakt | Synlig e-post og tre lesbare utgangspunkt med kontaktkontekst | Skjemavalidering og ærlig lokal kladd |

«Hva har dere å starte med?» er erstattet av tre stabile og lesbare situasjoner: idé, brief og eksisterende opptak. Hver forklarer hjelpen og leder til riktig utgangspunkt i kontaktskjemaet. Skjemaet gjør klart en e-post; det påstår ikke at noe er sendt.

## Hero og medier

Den godkjente heroens komposisjon, typografi, video og dybdebevegelse er beholdt. Måling av de registrerte hero-elementenes geometri, tekststørrelse, linjehøyde og farge ved 1440 × 900 er identisk med førmålingen: se `somesuch-evidence/hero-baseline-1440.json` og `dybde-hero-geometry-1440.json`. Dette er en måling av de registrerte elementene, ikke en påstand om identiske videopiksler.

En målrettet responsiv retting flytter den lille filmteksten unna lenken til arbeid på ekstra brede og lave skjermer. Den separate «Se video»-CTA-en er ikke gjeninnført. Nødvendige pause- og fullskjermkontroller finnes i filmen.

Spilleren bruker faktisk nettleserfullskjerm. Nettstedets felter skjules mens filmen er i fullskjerm; naturlige felt fra sideforhold beholdes. Lukking stopper avspilling, fjerner kilden og gjenoppretter fokus og scroll. Arkivoppføringer laster ingen videokilder. Manglende posterbilder har en tydelig fallback som beholder plassen.

## Før og etter

Bildene er tatt med den integrerte nettleseren. Tidligere `after-*`-bilder dokumenterer den nå forkastede bokstavelige Somesuch-retningen. De er ikke den leverte versjonen. `dybde-final-*` kommer fra den ferdige lokale produksjonsbyggen på port 3005.

Før: godkjent hero, 1440 × 900.

![Hero før](somesuch-evidence/before-hero-1440.png)

Etter: samme hero med Splitt-header, 1440 × 900.

![Hero etter](somesuch-evidence/dybde-final-hero-1440.png)

Før: tjenestepresentasjonen i den tidligere Montasje-versjonen.

![Tjenester før](somesuch-evidence/before-home-services-1440.png)

Etter: Dybde-typografi og flater rundt den nye tjenestestrukturen.

![Tjenester etter](somesuch-evidence/dybde-final-services-home-1440.png)

Splitt er tilbake som faktisk felles navigasjon.

![Splitt etter](somesuch-evidence/dybde-final-menu-1440.png)

Filmproduksjon ved 430 px og arkiv ved 1024 px.

![Filmproduksjon mobil](somesuch-evidence/dybde-final-service-430.png)

![Arkiv mellomstor skjerm](somesuch-evidence/dybde-final-work-1024.png)

En gammel logo var mellomlagret i utviklingsnettleseren på port 3000. Produksjonsbildene på port 3005 bruker den eksisterende filen `public/brand/35mm.svg`. Logofilen er ikke endret av denne korrigeringen.

## Utført kontroll

| Område | Faktisk gjennomført |
|---|---|
| Automatiserte kodekontroller | `npm run build`, `npm run typecheck`, `npm run lint`, `node --test tests/*.test.mjs`: bestått. 7 tester. Lint: 0 feil, 12 eksisterende advarsler om bildeelementer. |
| Ruter | Innholdsrevisjon mot produksjonsbyggen: 39 ruter uten feil; 15 ekte arkivarbeider; ingen manglende forventede arbeider. Detaljer i `SITE-ROUTE-AUDIT.json`. |
| Responsiv DOM-kontroll | Forside, arkiv, tjenester, film, kampanje, sosialt, studio, Pauserommet, Texyy og kontakt ved 360, 390, 430, 700, 701, 768, 959, 960, 1024, 1440 og 1920 px: 110 målinger. Ingen horisontal dokumentoverflow. |
| Retting etter kontroll | Kampanjesidens «publiseringsklart» kunne overskride sin interne kolonne ved 360 px. Diskret orddeling lagt til og kontrollert på nytt i produksjonsbyggen ved 360 × 800 uten overskridelse. Rå målefil beholder det opprinnelige funnet. |
| Visuell kontroll | Hero, utvalgte arbeider, tjenester på forsiden og Splitt på desktop; mobilmeny, tjenester, arkiv og kontakt ved 390; studio ved 768; tjenester og kontakt ved 1440; hero ved 1920; arkiv ved 1024 × 768; filmproduksjon ved 430 × 900. Ytterligere skjermbilder ved 360/768/1440/1920 er lagret, men ikke alle 110 DOM-målingene er separate visuelle vurderinger. |
| Navigasjon | Meny åpne/lukke, Escape, mobil fokusloop med 11 Tab-trykk, scroll-lås og frigjøring, aktiv rute, lenke til arbeid og nettleserens Tilbake. Kun aktiv menyfilm spiller; bakgrunnen stopper. |
| Redusert bevegelse | Nettstedets bryter brukt i mobilmenyen: rolig tilstand aktiv, ingen automatisk videoavspilling. CSS-regler for OS-preferansen er kontrollert i kode. OS-preferansen er ikke emulert i nettleseren. |
| Arkiv | Kategorifilter, søk uten treff, listevisning, prosjektåpning og retur til riktig URL/scroll. Målt retur fra prosjekt til samme scrollposisjon: 725,333 px. |
| Film | Start, pause, lyd, søking og volum med tastatur; fullskjerm inn/ut og én aktiv videoinstans; lukking og nettleserens Tilbake; kilden fjernet og video stoppet etter lukking. Heroens fullskjerm gjenoppretter scroll til 0. |
| Film på små skjermer | Pauserommet ved 360: faktisk `:fullscreen` på spillerflaten, nettsidens spillerfelt har høyde 0 i fullskjerm. Texyy kontrollert ved 390 × 844 og 844 × 390 med bevart sideforhold. |
| Kontakt | Native obligatoriske felt, klargjøring med testdata og «Briefen er klar. Ingenting er sendt.» Ingen e-post sendt. |

Alle visuelle kontroller er gjort i integrert Chromium med endret viewport. Ingen fysisk telefon eller nettbrett er testet. iOS sin native video-fullskjerm og nettleseravslag på Fullscreen API er håndtert i kode, men ikke fysisk verifisert. Kontakt har den eksisterende e-postkladdløsningen; det er ingen skjult leveringsintegrasjon.

Somesuch-researchen er dokumentert i [referansenotatet](SOMESUCH-REFERENCE.md). Den omfatter reelle undersider og to filmer, desktop og mobil viewport. Observasjonene står ved lag; de tidligere forslagene om farge, font og navigasjon er uttrykkelig overstyrt av brukerens korrigering.

Eksisterende arbeidsendringer og studier er bevart. Løsningen er implementert i prosjektet og tilgjengelig lokalt på `http://localhost:3005/`. Ingen publisering eller deploy er utført.
