# Hvordan GPS virker: én prompt, femten KI-modeller

Live: **https://www.bredland.no/gps/**

Den samme samlede oppgaven gitt til femten språkmodeller høsten 2026. Hver av dem bygde en hel, animert nettside fra bunnen som forklarer hvordan GPS-satellitter gir en bil både posisjon og fart: sirkler og kuler som skjærer hverandre, klokker som lyver, dopplereffekt, ekko mellom glassbygg og jamming. Repoet inneholder svarene, prompten, avgrensede opphavsøkter og kilden til sammenligningssiden. Loggene viser også presiseringer, avbrutte forsøk og senere oppfølging; se [sesjonsoversikten](docs/SESSION_EVIDENCE.md).

*Fifteen models answered the same GPS task. This repo holds the applications, prompt, bounded session excerpts and comparison page. The session evidence documents retries, clarifications and later changes. Everything is in Norwegian.*

| Mappe | Modell | Kjørt i | Aktiv arbeidstid¹ | Lengde | API-listepris² | Live |
|---|---|---|---|---|---|---|
| `Fable-5.1-xhigh/` | Claude Fable 5.1 | Claude Code, reasoning effort xhigh | 33:05 | 14 kapitler, 10:33 | $17,80 | https://www.bredland.no/gps/fable-51-xhigh/ |
| `Gemini-3.8-Flash/` | Gemini 3.8 Flash | Antigravity, tenkenivå High | 5:17 | 7 kapitler, 3:23 | ukjent | https://www.bredland.no/gps/gemini-38-flash/ |
| `GPT6-Astra-xhigh/` | GPT-6 Astra | Codex, reasoning effort xhigh, to underagenter | 38:11 | 17 kapitler, 5:45 | $13,83 | https://www.bredland.no/gps/gpt-6-astra/ |
| `Agy-Argon4/` | Gemini 4 Argon | Antigravity, tenkenivå Medium | 5:54 | 12 kapitler, 3:18 | $0,48 | https://www.bredland.no/gps/agy-argon4/ |
| `GPT-6.1-Sol-high/` | GPT-6.1 Sol | Codex, reasoning effort high | 24:17 | 18 kapitler, 6:07 | $1,06 | https://www.bredland.no/gps/gpt-61-sol-high/ |
| `Opus-5.5-medium/` | Claude Opus 5.5 | Claude Code, reasoning effort medium | 34:01 | 21 kapitler, 17:40 | $8,20 | https://www.bredland.no/gps/opus-55-medium/ |
| `Gemini-4-Neon-medium/` | Gemini 4 Neon | Antigravity, tenkenivå Medium | 9:17 | 9 kapitler, 3:05 | $1,60 | https://www.bredland.no/gps/gemini-4-neon-medium/ |
| `GPT-6.2-Astra-medium/` | GPT-6.2 Astra | Codex, reasoning effort medium | 3:03 | 12 kapitler, 3:24 | $0,69 | https://www.bredland.no/gps/gpt-62-astra-medium/ |
| `GPT-6.2-Sol-medium/` | GPT-6.2 Sol | Codex, reasoning effort medium | 9:57 | 12 scener, 2:54 | $0,47 | https://www.bredland.no/gps/gpt-62-sol-medium/ |
| `Fable-5.2-medium/` | Claude Fable 5.2 | Claude Code, reasoning effort medium | 26:06 | 19 kapitler, 9:34 | $12,83 | https://www.bredland.no/gps/fable-52-medium/ |
| `Haiku-5.5-high/` | Claude Haiku 5.5 | Claude Code, reasoning effort high | 8:52 | 8 kapitler, 7:55 | $0,25 | https://www.bredland.no/gps/haiku-55-high/ |
| `GPT-6.3-Astra-medium/` | GPT-6.3 Astra | Codex, reasoning effort medium | 7:03 | 19 kapitler, 5:04 | $1,18 | https://www.bredland.no/gps/gpt-63-astra-medium/ |
| `DeepSeek-v4.1-flash-1214/` | DeepSeek V4.1 Flash | DeepSeek Harness, effort High | 35:36 | 9 kapitler, 6:14 | $0,44 | https://www.bredland.no/gps/deepseek-41-flash-high/ |
| `Opus-5.6-medium/` | Claude Opus 5.6 | Claude Code, reasoning effort medium | 13:21 | 16 kapitler, 9:16 | $3,47 | https://www.bredland.no/gps/opus-56-medium/ |
| `Sonnet-5.6-medium/` | Claude Sonnet 5.6 | Claude Code, reasoning effort medium | 7:38 | 20 kapitler, 14:00 | $1,34 | https://www.bredland.no/gps/sonnet-56-medium-solo/ |
| `Sonnet-5.6-medium-with-codex-review/` | Claude Sonnet 5.6, med Codex-gjennomgang | Claude Code, reasoning effort medium | 15:57 | 20 kapitler, 10:38 | $2,23 | https://www.bredland.no/gps/sonnet-56-medium-with-codex-review/ |
| `Gemini-3.8-Flash-interactive/` | Gemini 3.7 → 3.8 Flash | Antigravity, delvis interaktivt, 20. september | 25:26 | 12 scener, 2:00 | ukjent | https://www.bredland.no/gps/gemini-38-flash-interactive/ |

¹ Summen av implementeringsøktene med verktøy og egenkontroll, uten venting mellom ferdigmelding og neste brukerbestilling eller egne publiseringsøkter. Fable og Astra inkluderer publisering blandet inn i samme tur. Den interaktive referansen har 25:38 brukerpauser og 0:25 separat publisering trukket fra. Argon har et separat blokkert forsøk, Flash en presisering. Opus ble stoppet av ukegrensen etter 16:54 og fortsatte tre dager senere; ventetiden er trukket fra. Neon, GPT-6.2 Astra, GPT-6.2 Sol, Fable 5.2, Haiku 5.5 og GPT-6.3 Astra er én tur hver uten pauser. GPT-6.3 Astra ble startet i sin egen mappe i repoet, ikke i en tom mappe. DeepSeek-kjøringen er sendt inn av Ullerik; tiden er oppgitt, og det finnes ikke noe sesjonsutdrag. Opus 5.6 og den første Sonnet 5.6-kjøringen ble også startet i hver sin mappe i repoet. Tiden til den første Sonnet-kjøringen inkluderer 2:44 venting på en Codex-gjennomgang den selv startet. Den andre ble startet i en mappe med bare prompten utenfor repoet. [Eksakte målepunkter, tokens og forbehold](docs/SESSION_EVIDENCE.md).

² Hva tokentallene i loggen ville kostet til leverandørens offentlige API-pris på kjøredatoen. De eldre kjøringene gikk på abonnement, så beløpene er ikke fakturerte. DeepSeek-kjøringen er regnet med prisen utenom høytrafikk, hentet 15. desember 2026, og tokentall fra DeepSeek Harness; i høytrafikk er prisen dobbel. Prisene for de øvrige var uendret per 19. november 2026; GPT-6.3 Astra er kontrollert 13. desember, Opus 5.6 og Sonnet 5.6 den 22. desember. Codex-gjennomgangen til den første Sonnet-kjøringen ($0,90) er ikke med. Flash-loggene mangler tokentall. Se [kostnadsregnskapet](docs/SESSION_EVIDENCE.md#kostnad-til-listepris).

Den siste raden er opphavet: en delvis interaktiv økt der prompten vokste fram gjennom en håndfull justeringer. Instruksjonene fra den økten ble samlet til `USER_PROMPTS.md`, som de seksten svarene bygger på. Den er med som referanse, ikke som del av sammenligningen.

## Innhold

- [`USER_PROMPTS.md`](USER_PROMPTS.md): den samlede prompten, ordrett. Samme tekst som ligger på nettsiden. Siste linje ble lagt til for Gemini-kjøringen 22. september, siden de andre svarene lå i nabomappene.
- `Fable-5.1-xhigh/`, `Gemini-3.8-Flash/`, `GPT6-Astra-xhigh/`, `Agy-Argon4/`: de første fire svarene. Fable, Gemini og Argon er rene statiske sider (åpne `index.html`). Astra er et Vite-prosjekt med Three.js, tester og publiseringsskript, se `GPT6-Astra-xhigh/README.md`.
- `Gemini-3.8-Flash-interactive/`: det første, delvis interaktive Gemini-svaret. Prompten finnes bare i én versjon, `USER_PROMPTS.md` i roten.
- `GPT-6.1-Sol-high/`: det femte svaret, uten runtime-avhengigheter eller bygging; se mappens README.
- `Opus-5.5-medium/`: det sjette svaret, en statisk side uten bibliotek (åpne `index.html`; 3D-kapitlene krever WebGL2). Se `NOTES.md`. Mappen har ikke noe offentlig sesjonsutdrag.
- `Gemini-4-Neon-medium/`: det sjuende svaret, en statisk side uten bibliotek og uten WebGL (åpne `index.html`). Se `NOTES.md`.
- `GPT-6.2-Astra-medium/` og `GPT-6.2-Sol-medium/`: det åttende og niende svaret, begge tre statiske filer uten bibliotek, bygging eller eksterne kall (åpne `index.html`; Sol starter på pause). Se `NOTES.md` i hver mappe.
- `Fable-5.2-medium/` og `Haiku-5.5-high/`: det tiende og ellevte svaret, statiske sider uten bibliotek eller bygging (åpne `index.html`; Fable 5.2 trenger WebGL for 3D-delen, Haiku er én fil). Se `NOTES.md` i hver mappe.
- `GPT-6.3-Astra-medium/`: det tolvte svaret, 13. desember, tre statiske filer uten bibliotek eller bygging (åpne `index.html`). Se `NOTES.md`.
- `DeepSeek-v4.1-flash-1214/`: det trettende svaret, 15. desember, en statisk side uten bibliotek eller bygging (åpne `index.html`). Kjørt og sendt inn av [Ullerik](https://github.com/Ullerik). Se `NOTES.md` og `README.md` i mappen.
- `Opus-5.6-medium/`, `Sonnet-5.6-medium-with-codex-review/` og `Sonnet-5.6-medium/`: det fjortende, femtende og sekstende svaret, 22. desember. Den første Sonnet-kjøringen bestilte selv en Codex-gjennomgang og rettet 14 funn; den andre er laget uten gjennomgang. Statiske sider uten bibliotek eller bygging (åpne `index.html`; 3D-delen trenger WebGL, for Sonnet WebGL2). Se `NOTES.md` i hver mappe.
- `*/sessions/`: redigerte opphavsutdrag med native sesjons-ID og hasher. Verktøykropper, intern resonnering og miljøinstruksjoner er utelatt; se `docs/SESSION_EVIDENCE.md`.
- `site/`: sammenligningssiden som ligger på bredland.no/gps, med skjermbildene i `site/img/` og små utgaver til bildemosaikken i `site/img/t/`. Siden bruker `/site.css` fra bredland.no og står derfor ikke alene.

## Kjøre lokalt

Fable, Gemini, Argon, Opus, Neon og de to GPT-6.2-svarene: en hvilken som helst statisk filserver i mappen, for eksempel `npx serve Gemini-3.8-Flash`. Gemini bruker ES-moduler og må serveres over HTTP; Fable, Argon, Opus, Neon, GPT-6.2 Astra, GPT-6.2 Sol, Fable 5.2, Haiku 5.5, GPT-6.3 Astra, DeepSeek V4.1 Flash, Opus 5.6 og Sonnet 5.6 kan åpnes rett fra disk.

Astra:

```powershell
cd GPT6-Astra-xhigh
npm ci
npm run dev
```

## Sammenligningen

Tabellene og teksten ligger på https://www.bredland.no/gps/#sammenligning, inkludert tid, tokens og underagenter per kjøring. Kort: Fable tok «papir og fargestift» bokstavelig og skrev en egen WebGL-raytracer for kulene, Gemini laget et mørkt kontrollrom med Three.js, KaTeX og en fri utforskingsmodus på fem minutter, og Astra leverte en rolig fem minutters fortelling på papir med tester, dokumentasjon og to selvvalgte underagenter på andre modeller. Gemini 4 Argon kom til i oktober med varmt skissepapir, fargestift og en egen WebGL-raymarcher for kulene, uten et eneste bibliotek, på 5:54 fra den vellykkede bestillingen. Sol kom til 29. oktober med 18 kapitler på 6:07, egen analytisk WebGL-renderer, lokale systemskrifter, geometri- og nettlesertester; kjøringen tok 24:17. Sammenligningsteksten er skrevet av Claude Fable 5.1, som selv laget ett av svarene; Argon-tilleggene er skrevet av Claude Opus 5.5. Sol-tilleggene og sesjonskontrollen er skrevet av GPT-6.1 Sol. Claude Opus 5.5 kom til 1. november med blyant på rutepapir, en egen WebGL2-raytracer der bare skjæringssirklene lyser, og den lengste filmen, 17:40; Opus-tilleggene er skrevet av Opus selv. Gemini 4 Neon kom til 19. november med ni kapitler på 3:05, akvarellsirkler på lyst papir og en egen CPU-raytracer for kulene, på 9:17 i én tur. Samme dag kom GPT-6.2 Astra og GPT-6.2 Sol i Codex på medium: Astra et magasinoppslag med nattehimmel og tolv kapitler på 3:24, laget på 3:03, den minste leveransen i samlingen; Sol et feltatlas med papirkart, blyantstrek og beregnede skjæringsringer, 2:54 langt, laget på 9:57. Ingen av dem fyller skjermen. Tilleggene for Neon og de to GPT-6.2-svarene er skrevet av Claude Fable 5.1. Senere samme dag kom Claude Fable 5.2 (medium) med 19 kapitler på 9:34, fargestift på kornet papir og egen WebGL-shader, laget på 26:06, og Claude Haiku 5.5 (high) med én HTML-fil på åtte kapitler og 7:55, laget på 8:52 uten å ha sett siden i en nettleser. Disse tilleggene, filteret over sammenligningstabellene og bildemosaikken er laget av Claude Fable 5.2. 13. desember kom GPT-6.3 Astra (Codex, medium) med 19 kapitler på 5:04, et tegnet landskap på rutepapir og gradientkuler med skjæringsringer for alle par, laget på 7:03. Den så selv på alle kapitlene i Chrome før den meldte ferdig. Disse tilleggene er skrevet av Claude Opus 5.5. 15. desember kom DeepSeek V4.1 Flash (DeepSeek Harness, High), det første svaret sendt inn av en annen: ni kapitler på 6:14 med skjelvende fargestiftstrek på mørk bunn og gradientkuler med skjæringsringer, laget på 35:36 for $0,44 til listepris. Også de tilleggene er skrevet av Claude Opus 5.5. 22. desember kom Claude Opus 5.6 og Claude Sonnet 5.6 (Claude Code, medium): Opus med én sammenhengende fargestiftfilm uten klipp, 16 kapitler på 9:16, laget på 13:21; Sonnet med en billedbok på 20 kapitler og 10:38, laget på 15:57 med en Codex-gjennomgang underveis som fant 14 feil. Sonnet ble så kjørt på nytt uten gjennomgang: 20 kapitler på 14:00, laget på 7:38. Fire av de 14 feilene finnes også der, og fire finnes delvis. Disse tilleggene, modellvelgeren øverst på siden og oppdelingen av omtalen per modell er laget av Claude Opus 5.6. Fables innledning og avslutning ble endret etter første levering; se sesjonsoversikten.

## Bidra

Alle er velkomne: fork, pull request, issues og discussions er åpne. Det mest nyttige bidraget er et nytt svar: gi prompten til en annen modell i én omgang og legg resultatet i en ny mappe, urørt. Se [CONTRIBUTING.md](CONTRIBUTING.md).

*Contributions welcome, in Norwegian or English. The most useful one is a new answer from another model, delivered untouched. See [CONTRIBUTING.md](CONTRIBUTING.md).*

## Kilde

Alle seksten bygger på UiO, AST2000: «GPS» (generell relativitet), Ellen og Erica, 2024:
https://www.uio.no/studier/emner/matnat/astro/AST2000/h24/blogger/bloggen-til-ellen-og-erica/9-generell-relativitet/gps(1).html

## Lisens

Kode: MIT, se `LICENSE`. Prompten og teksten på sammenligningssiden: CC BY 4.0. Rough.js, Three.js, KaTeX og skriftene har sine egne lisenser, oppgitt i `LICENSE`.
