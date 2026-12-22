# Hvordan GPS virker

En animert, norsk forklaring (ca. 10,5 min, 20 kapitler) tegnet med «blyant og fargestift» på canvas. Ingen bygging og ingen avhengigheter: åpne `index.html` i en nettleser (3D-kapitlene krever WebGL2).

Kapitler: signal og tid → 2D med 1–4 satellitter (klokkefeil og feiltrekant) → 3D-kuler med 1–4 satellitter → fart fra doppler → satellittenes egen posisjon, bakkekontroll og relativitet → ekko, signalforhold, jamming/spoofing.

**Styring:** mellomrom = spill/pause, ←/→ = kapittel, F = fullskjerm, kapittelvelger og tidslinje nederst.
`index.html?scene=17&at=30` åpner et bestemt øyeblikk på pause.

| Fil | Innhold |
|---|---|
| `js/draw.js` | håndtegnede streker, figurer og geometri |
| `js/spheres.js` | strålesporede, gjennomsiktige kuler (WebGL2) |
| `js/scenes-*.js` | kapitlene med fortellertekst |
| `js/player.js` | tidslinje, overganger, avspiller |
| `tools/shots.mjs` | skjermbilder i headless Chrome + feilsjekk: `node tools/shots.mjs shots` |

Tegningene er ikke i målestokk, og avvik/ekko er overdrevet for å være synlige.

Referanse: [Universitetet i Oslo, AST2000 – «GPS»](https://www.uio.no/studier/emner/matnat/astro/AST2000/h24/blogger/bloggen-til-ellen-og-erica/9-generell-relativitet/gps(1).html)
