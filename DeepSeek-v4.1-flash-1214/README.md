# Prikken der alt møtes

En håndtegnet, sammenhengende GPS-forklaring på lerret – fra én sirkel i 2D til fire kuler i 3D, videre gjennom Doppler, efemerider, ekko og jamming, og tilbake til bilen på veien.

Filmen er laget som en enkelt selvstendig nettside med HTML, CSS og JavaScript. Den bruker ingen eksterne biblioteker, ingen server og ingen eksterne fonter eller bilder. Alt av illustrasjoner, formler og animasjoner tegnes på et HTML-canvas.

## Åpne filmen

Åpne `index.html` i en moderne nettleser (Chrome, Edge, Firefox eller Safari). Filmen er komponert for 1920 × 1080 og skalerer hele oppsettet til vinduet. Bruk fullskjermknappen nederst til høyre i avspilleren for best opplevelse.

## Slik virker avspilleren

- **Play / pause:** knappen nederst til venstre, eller mellomrom.
- **Kapittelvelger:** klikk på kapitletiketten i avspilleren. Velg et kapittel for å hoppe dit og starte derfra.
- **Forrige / neste:** knappene ved siden av play. «Forrige» starter kapitlet på nytt hvis du er mer enn ett sekund ut i det.
- **Tidslinje:** dra i linjen for å skrubbe. Hold musen over for å se tidspunktet.
- **Hurtigtaster:** `←` / `→` hopper fem sekunder, `F` veksler fullskjerm, `Esc` lukker kapittelmenyen.
- **3D-kapitlet:** dra med musen (eller fingeren) for å vri på kulene. Dobbeltklikk nullstiller kameraet.

I adressefeltet kan du også åpne filmen på et bestemt sted:

- `index.html?t=153` – start på 153 sekunder, i pausemodus.
- `index.html?kapittel=ekko` – start ved et kapittel (`intro`, `flat`, `clock`, `space`, `orbit`, `doppler`, `echo`, `jam`, `finale`).
- `index.html?autoplay=1` – start avspillingen automatisk.

## Kapitler

| # | Kapittel | Tid | Innhold |
|---|---|---|---|
| 00 | Åpning | 00:00–00:12 | Tittel, bil, fire satellitter og en prikk der alt møtes |
| 01 | Flaten | 00:12–01:12 | 2D: én, to og tre satellitter; sirkler, skjæringspunkter og radikalakse |
| 02 | Feiltrekanten | 01:12–01:50 | Klokkeavvik, feiltrekanten og den fjerde satellitten |
| 03 | Rommet | 01:50–03:14 | 3D: kuler, skjæringssirkler, to kandidatpunkter og innzooming til jorden og bilen |
| 04 | Banen | 03:14–04:02 | Keplers lover, kontrollsegmentet, efemerider og relativitet |
| 05 | Farten | 04:02–04:42 | Doppler: frekvens, fartsprojeksjoner og fire målinger |
| 06 | Ekkoet | 04:42–05:24 | Glassfasade, ekko, spøkelsesposisjon og fjerde satellitt |
| 07 | Støyen | 05:24–05:58 | Jamming, tapt lås og spoofing |
| 08 | Tilbake | 05:58–06:14 | Avslutning og sluttplakat |

Total lengde er 6 minutter og 14 sekunder.

## Tekniske valg

- **Fast tegneflate:** All canvas-tegning skjer i et logisk 1920 × 1080-rom. HTML-overlegget (fortelling, avspiller, footer) ligger i et tilsvarende 1920 × 1080-rom og skaleres som én enhet, slik at komposisjonen ikke endrer seg mellom skjermstørrelser.
- **Høy DPI:** Lerretet skaleres etter vindusbredde og `devicePixelRatio`, begrenset til 2× for ytelsens skyld.
- **Håndtegnefølelse:** Linjer, sirkler og buer bygges som polylinjer med deterministisk, seedet jitter i to eller flere strøk. Glød lages med brede, halvgjennomsiktige strøk i `lighter`-modus i stedet for kostbar skyggeblur.
- **3D:** Rommet projiseres ortografisk med en enkel kameramodell (yaw/pitch). Skjæringssirklene mellom kuler regnes analytisk ut fra kuleligningene; de er ikke tilnærmet med Bézier-kurver. Kulene selv tegnes som myke, gjennomsiktige radialgradienter uten hard ytterkontur, og blandes med `screen` slik at fargene møtes der de overlapper.
- **2D-geometri:** Sirkelskjæringer og feiltrekanten regnes analytisk. Radikalaksen er den rette linjen gjennom to sirkelers skjæringspunkter.
- **Tidslinje og overganger:** Hvert kapittel er en ren funksjon av lokal tid. Ved kapittelgrenser tones forrige kapittels sluttbilde ut over det nye med et lite dytt inn mot midten. Dette gir en sammenhengende film uten harde klipp.
- **Fortellingen:** Teksten ligger i HTML til høyre, ikke på lerretet, slik at den er skarp, tilgjengelig og enkel å tilpasse. Den glir inn og ut fra høyre kant i takt med tidslinjen.
- **Ingen avhengigheter:** Ingen npm-pakker, rammeverk, webfonter eller nettressurser trengs for å vise filmen. Kildelenken går til UiO.

## Filer

- `index.html` – struktur, avspiller, footer og kildelenke.
- `styles.css` – visuell profil, fortellingspanel, kapittelvelger og responsiv skalering.
- `js/core.js` – matematikk, farger, papirtekstur, håndtegnede strekfunksjoner og formelskriving.
- `js/draw.js` – bilen (ovenfra og fra siden), satellitten, kapittelkortet og andre gjenbrukbare figurer.
- `js/scenes.js` – kapitlene, geometrien, animasjonene og fortellingsteksten.
- `js/player.js` – avspilling, skubbing, kapittelvalg, fullskjerm, kamera og overganger.
- `preview/` – sju stillbilder fra filmen (intro, 2D, tre kuler, fire satellitter, Doppler, ekko og finale).

## Kilder og forbehold

Hovedreferansen er Universitetet i Oslo, AST2000 (H24), bloggen til Ellen og Erica: [«GPS»](https://www.uio.no/studier/emner/matnat/astro/AST2000/h24/blogger/bloggen-til-ellen-og-erica/9-generell-relativitet/gps(1).html). Artikkelen bruker en forenklet, to-dimensjonal modell og viser blant annet cosinussetningen, relativistiske klokkeeffekter og hvordan feilen vokser uten korreksjon.

Filmen er en pedagogisk forenkling. Illustrasjonene er ikke i målestokk; satellittbaner, kuleflater, bilen, bygningen og jordkloden er tegnet for at prinsippene skal være lette å se. I den virkelige verden er det flere feilkilder og korreksjoner enn de som er nevnt her (blant annet ionosfære- og troposfæreforsinkelser, relativistiske effekter, mottakerens støy og avanserte integritetssjekker). Tallene som brukes om bord (20 200 km, 11 t 58 min, rundt 38 mikrosekunder per døgn og omtrent 11 kilometer per døgn) er omtrentlige standardverdier for GPS.
