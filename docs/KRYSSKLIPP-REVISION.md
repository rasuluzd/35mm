# Kryssklipp — valgt retning, 21. september 2026

Brukeren valgte Kryssklipp fra de tre seksjonsstudiene og ba om en mer personlig, kreativ 35mm-identitet, færre klikk og en gjennomført mobilversjon. Dette viderefører Dybde og Splitt. Nyfane er en referanse for konsekvent egenart, ikke en ny farge- eller typografimal. Somesuch er fortsatt en tidligere strukturell referanse, ikke visuell autoritet.

## Implementert

- Forsiden `/` bruker nå `KryssklippHome`. Den eksisterende visningen `/utforsk/etter-hero?variant=kryssklipp#work` viser samme retning med sammenligningskontroll. Lysbord og Utsnitt er bevart som studier.
- Tre forskjøvede filmfelt følger heroen direkte. Hele bildet spiller filmen med ett klikk. Desktop gir et felt mer plass ved peker/fokus; ingen utvidelsesknapp er nødvendig. Prosjektinformasjon har egne, synlige lenker.
- Mobil har tre åpne komposisjoner med vekslende sidekanter og horisontale tittelbånd. Ingen sammenfelte filmer eller informasjon bak hover.
- Tjenester presenteres med egne filmeksempler, forskjellige naturlige formater og korte beskrivelser. Alle tre tilbud er synlige uten valg eller faner. Filmeksemplene åpner spilleren direkte; tjenestetitlene leder til de eksisterende undersidene.
- Forskjøvne kutt går igjen i filmfelt, bildemasker og overgangen til studio. Eksisterende logo, fonter og karbon/sølv/petrol/varmt lys-palett er videreført. Materialet er ikke fargefiltrert.
- Den tidligere flervalgs-/brief-presentasjonen på forsiden er erstattet av én kort, synlig invitasjon ved kontakt. E-post, kontaktside og integrasjoner er bevart.
- Bare det relevante filmfeltet kan forhåndsspille. Pauseknappen er lokal for Kryssklipp; den endrer ikke heroens høyde. Globale innstillinger for redusert bevegelse gjelder fortsatt.

`Opening` i `bildefelt.tsx`, heroens stiler, video og Splitt-navigasjonen er ikke endret i denne revisjonen. Alle nye layoutregler er avgrenset til `kc-*`. Den separate hero-CTA-en «Se video» er fortsatt borte; spillerkontrollene består.

## Observert referanse og tilpasning

| Observert mønster | Sett hvor | 35mm-tilpasning | Verifisering |
| --- | --- | --- | --- |
| Nyfanes former går igjen i navigasjonsfaner, lagdelt illustrasjon og handlingsflater | Lokal Nyfane-forside, eksisterende produksjonsbygg; desktop og mobil i integrert nettleser | Ett forskjøvet kutt går igjen gjennom 35mms egne filmflater og seksjonsskifter | Representative skjermbilder av arbeid, tjenester, studio og kontakt |
| Opprinnelig Kryssklipp viste tre vertikale filmverdener, men krevde utvidelse før avspilling | Eksisterende Kryssklipp-studie før endringen | Bevar kontrasten mellom feltene, erstatt utvidelseshandlingen med direkte avspilling | Alle tre hovedfilmer åpnet fra bildet; Enter også kontrollert |
| Den tidligere mobilstudien brukte sammenfelte rader | Tidligere implementasjon og arkiverte 390px-bilder | Tre åpne, forskjøvede bilder med synlige titler, metadata og avspillingshandling | 360, 390, 430 og 700px |

Bildemaskene, den nye tjenestekomposisjonen og den forkortede kontaktinngangen er egne forslag gjennomført i denne revisjonen. Det hevdes ikke at disse er kopiert fra Nyfane eller Somesuch.

## Kontroller som faktisk er utført

- `npm run build`: bestått, inkludert TypeScript. Separat `npm run typecheck` bestått før sluttendringene.
- `npm run lint`: ingen feil; 12 eksisterende `no-img-element`-advarsler. Målrettet ESLint på endrede TSX-filer etter sluttendringer: ingen funn. `git diff --check`: ingen whitespace-feil.
- `node --test tests/*.test.mjs`: 7 av 7 bestått. Oppdatert innholdsregister/test med forsidens syv ulike arbeidseksempler.
- `node scripts/site-content-audit.mjs`: 39 ruter, ingen feil, alle 15 filmer funnet. HTTP-/innholdskontroll er ikke en visuell kontroll av alle undersider.
- Forsiden kontrollert i integrert nettleser ved 360×800, 390×844, 430×932, 700×900, 768×1024, 1024×768, 1440×900 og 1920×1080. Ingen horisontal dokument-overflow i målingene. Tidlig desktopkontroll også ved 1440×1000.
- Til slutt ble viewport-overstyringen fjernet. Det vanlige nettleserpanelet var da 1019×792; forsiden ble kontrollert også der, uten horisontal overflow (`user-1019.png`). Den gamle Kryssklipp-studieruten ble åpnet og bekreftet å vise samme `KryssklippHome` med tre filmer. Hovedforsiden har ingen sammenligningskontroll.
- Hero før/etter på desktop og mobil, arbeid, tjenester, studio og kontakt kontrollert visuelt. Åtte arbeidsskjermbilder dekker responsiv rytme. Heroens overskrift beholder x=72, y=120 og høyde ca.345.16 ved desktopmålingen; filmens aktuelle videoframe varierer naturlig.
- Direkte åpning av Ilden puster liv, The team og Pauserommet. Enter-aktivering, pause/start, lyd, søking, lukking, Escape og nettleserens tilbakeknapp. Fokus returnerer til utløser, og lukket avspiller frigjør kilden. Automatiseringen kan rulle et element inn i visningen før klikk; retur sammenlignes med posisjonen ved spilleråpning.
- Ekte fullskjerm i den integrerte nettleseren: `:fullscreen` traff `.dc-player-view`. Nettsidens header var ikke over filmen. Fullskjerm inn/ut, originale proporsjoner og én avspilling om gangen kontrollert.
- Spilleren kontrollert ved 844×390 i liggende visning, med tilgjengelige spillerkontroller.
- Splitt-meny åpnet/lukket på mobil, Escape og fokusretur. Menyens «Reduser bevegelse» kontrollert: ingen videoer fortsatte å spille. Den lokale pauseknappen ble også kontrollert; en stabil tastaturtest beholdt arbeidsseksjonens plassering innen én piksel.
- Norsk og engelsk ved 360px; ingen dokument-overflow. Tastaturfokus på Film/Hoang og Sosialt/Helt texyy visuelt kontrollert etter retting.

Dette er nettleserens størrelsesemulering, ikke testing på fysiske telefoner eller nettbrett. OS-innstillingen `prefers-reduced-motion` er støttet i kode, men selve OS-bryteren er ikke endret/testet. Ingen henvendelser er sendt og ingenting er publisert.

## Sluttgjennomgang

En separat gjennomgang vurderte retningen som sammenhengende og krevde to rettinger: fokusrammer klippet av bildeankrenes `clip-path`, og en overflødig studiolabel. Klipping ligger nå i et indre bildefelt, så ankerets fokusramme er hel. Studiolabelen er fjernet. Begge rettinger ble vurdert som løst i en avgrenset sluttkontroll (`ship`).

Impeccable-detektoren kunne ikke kjøres i dette miljøet; den tidligere oppstarten i sesjonen feilet med «The system cannot execute the specified program». Kode-, bilde- og sluttgjennomgang er utført separat.

## Bilder og lokal visning

Lokal visning: <http://localhost:3005/#work>. Port 3000 ble under arbeidet overtatt av et annet lokalt prosjekt. 35mm kjører derfor sitt eget produksjonsbygg på 3005; dette er ikke en deploy.

Før, desktop:

![Kryssklipp før revisjon](kryssklipp-evidence/before-desktop.png)

Etter, desktop:

![Kryssklipp etter revisjon](kryssklipp-evidence/after-desktop-work.png)

Etter, mobil:

![Åpne filmfelt på mobil](kryssklipp-evidence/after-mobile-work.png)

Andre representative opptak ligger i `kryssklipp-evidence/`: `hero-before-*`, `hero-after-*`, `desktop-services-1.png`, `desktop-services-2.png`, `desktop-studio.png`, `desktop-footer.png`, `mobile-services-1.png`, `mobile-services-2.png`, `mobile-studio-1.png`, `mobile-studio-contact.png`, `mobile-focus-film.png`, `mobile-focus-social.png` og `player-landscape.png`.

Nettleserverktøyets helsideopptak ga gjentatte bånd og feil skalering. Disse ugyldige filene er fjernet og erstattet med vanlige viewport-opptak. `width-checks.json` inneholder de første breddemålingene; ankerposisjonene ved 1440/1920 ble senere kontrollert på nytt etter at vindusendringen var ferdig, og tilsvarende bilder ble erstattet. Mobilens tidligere før-bilde finnes i `after-hero-evidence/kryssklipp-mobile.png`.
