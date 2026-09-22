# 35MM: en redigert forside

Den siste runden med Emulsjon / Kontakt / Brytning er forkastet. Ny retning erstatter forsøksruten `/utforsk/forside`. Originalen på `/` og de separate menystudiene beholdes som referanse.

## Fem konkrete referanser

- [Feelm](https://feelm.no/): film fyller åpningen, små navigasjonselementer i ytterkantene, deretter en tydelig selskapspresentasjon og store produksjoner. Menyen ble åpnet. Lærdom: arbeidene får bære bildet; informasjonen har sin egen plass.
- [DIVISION](https://www.division.global/): fullskjerms arbeid, liten toppnavigasjon og én stor, rolig tittel/credit. Åpnet Maison Margiela-prosjektets spiller og Explore. Spillerens kontroller ble observert; ekstern fullskjerm ble ikke testet. Explore viste søk, men ingen ferdig lastet arbeidsoversikt under undersøkelsen.
- [ICONOCLAST](https://iconoclast.tv/fr/): film i hele skjermen, tittel i nedre kant og en horisontal 1–10-velger. Åpnet regissøroversikten med roster-filtre. Lærdom: navigasjon, metadata og bilde kan ha faste soner uten bokser overalt.
- [Object & Animal](https://objectanimal.com/): stort bilde, prosjekttekst utenfor bildeflaten og en nedtonet meny. Åpnet Charli XCX / Camera: bevart filmformat, svart spillerflate og en separat linje for prosjekt, regissør og tilbake. Lærdom: bildets format er en del av komposisjonen.
- [Somesuch](https://somesuch.co/): tett, tydelig redaksjonelt oppsett; prosjektoverskrift og kort kontekst over materialet. Menyen åpner raskt øverst. Arkivet har kategorier, flere billedbredder og korte bildetekster. Desktoparkivet ble visuelt undersøkt, mobilruten åpnet. Mobilinnlasting var ufullstendig i første observasjon.

Dette er fem valgte, sterke referanser, ikke en påstand om en objektiv topp fem. Ingen tekster, logoer eller filmfiler er kopiert. Oppsettprinsippene over brukes med 35MMs egne arbeider.

## Plan før implementering

Farge: kinomørke `#07110e`, skog `#183e31`, lys salvie `#d8e0d5`, papir `#f0f2ed`, dempet grønn `#a8baae`. Originalfargene i opptakene er hovedfargene. Ingen oransje dekor eller gradientflater.

Typografi: Barlow Condensed 600 til store, presise titler med karakter av filmplakat. Instrument Sans til innhold, prosjektinformasjon og navigasjon. Ingen konkurrerende displayfonter i samme seksjon.

Desktop:

```
logo      kreativ produksjon                 kontakt / meny
|                                                       |
|             KURATERT FILM FRA FIRE ARBEIDER             |
|                                                       |
| FILM MED                                              |
| EGET UTTRYKK.                 kort selskapspresentasjon |
| aktuelle klipp / identifikasjon            pause / full|
---------------------------------------------------------
Utvalgt arbeid                       alle produksjonene
|               PAUSEROMMET 64:27                       |
tittel / kategori                             case-lenke
|         OVERHAND 391:270         | |  TEXYY 9:16       |
caption                             caption
---------------------------------------------------------
Fra idé til                  Film / konkret forklaring
ferdig innhold.               Kampanje / forklaring
kort inngang                  Innhold / forklaring
---------------------------------------------------------
Hva har dere å starte med?    valg + relevant hjelp
                             gå til utfylt forespørsel
---------------------------------------------------------
Skal vi lage noe sammen?      e-post / kontakt
```

Mobil: samme innhold i bevisst rekkefølge. Heroens tittel og selskapstekst ligger under selve filmen i en sammenhengende grønn flate, slik at vertikal skjerm ikke krever et ekstremt beskåret landskapsbilde. Arbeider beholder format; det vertikale arbeidet får smalere bredde og tekst ved siden av. Meny og spiller bruker eksisterende testede dialogmekanikk.

35MM-prinsippet er redigering: ett valgt utsnitt, et faktisk klipp, deretter neste arbeid. Heroens diskrete klippindikator følger faktisk videoposisjon. Arbeider beholder sine formater; et tydelig snitt åpner spilleren. Ingen perforering, tilfeldige kameradetaljer, flytende former eller konstruert produksjonsdokumentasjon.

Selvkritikk før bygging: en tilfeldig mosaikk, en generisk tre-korts tjenesteseksjon og flere svært ulike effekter ville gjenta problemet. Derfor brukes én rolig billedsekvens, arbeid i ekte proporsjoner og én samlet tilbudsflate. Visuell energi skal komme fra materialet, den store typografien og presise overganger.

## Materialfordeling

- Åpning: eksisterende kuraterte utvalg fra Solstreif, Grillz, Ilden og Japan.
- Forsidens arbeid: Pauserommet, Overhand, Helt Texyy. Ingen av disse gjentas i heroen.
- Meny: eksisterende Spillervinne, Hoang, Brødre og Oslo.
- Tilbud og kontakt: typografiske komposisjoner, ingen tilfeldig gjenbruk av film.

Testresultater føres inn etter implementering. Fysisk iPhone / Safari er ikke tilgjengelig gjennom viewport-emulering.
