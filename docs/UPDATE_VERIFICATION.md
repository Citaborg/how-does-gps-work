# Kontroll av GPS- og bredland-oppdateringen

Arbeidsgrunnlag: `main` / `1512057ab2002172b41928a3f060073f245ccf5a`.
Isolert gren: `codex/gps-sol-evidence`. Arbeidsreferanse: GitHub #2.
Den opprinnelige utsjekkingen ble ikke endret. Ingen andre modellers runtimekode
er endret; Argons notat har fått dokumentert tid og alle appene sesjonsutdrag.

## Resultater 29. oktober 2026

- `npm --prefix GPT-6.1-Sol-high run check`: bestått, syntaks og **8/8** geometritester.
- `node GPT-6.1-Sol-high/tests/browser.mjs` med lokalt Playwright/Chromium:
  bestått, **18 kapitler / 17 automatiske grenser**, spiller, spoling, dialoger,
  tastatur, 2×, mobil, redusert bevegelse, WebGL og reservevisning. Ingen
  kjøringsfeil eller eksterne avspillingskall. Samme fem runtimefiler som første
  levering, kontrollert byte for byte mot originalen.
- `python scripts/test_archive_sessions.py`: **4/4** regresjonstester for offentlige
  nettlenker, private stier, credential-stopp og modellvalg innenfor utdraget.
- `python scripts/test_publish.py`: **4/4** tester mot midlertidig lokal nettrot;
  forhåndsvisning uten nettskriving, verifisert backup, avvikende utgangspunkt
  og vern mot overskriving av eksisterende backup. Ingen produksjonsskriving.
- **11 sesjonsutdrag**: JSONL og manifest lest, rekordtall og SHA-256 kontrollert;
  ingen absolutte stier i de parsede dialogtekstene. Originaler er sikkerhetskopiert
  privat og hashkontrollert. Modellvalg, grenser, varighet og tokentellere er
  sammenholdt med de aktuelle native loggene. Eksportøren stopper på sannsynlige
  credential-mønstre; ingen slik match oppstod i den eksporterte teksten.
- Sammenligning og forside/prosjekter kontrollert i lokal forhåndsvisning ved
  **1440×900** og **390×900**: fem appkort, 15 bilder som lastes, begge tabeller
  med seks kolonner, nye tidsverdier, Sensio-/Club-tekst og produktsidelenker.
  Ingen sidebredde-overflyt eller JavaScript-feil. Sol-lenken ble fulgt under
  `/gps/gpt-61-sol-high/` og kapittelvelger brukt der, slik at relativ lasting
  er kontrollert under den planlagte URL-stien. Skjermbilder inspisert i tillegg.
- `python scripts/publish.py --web-root <nettstedets lokale rot>` uten `--apply`:
  **11 filer** forberedt lokalt og hashkontrollert. Det skriver ikke til nettstedet.
- Første forhåndsvisningstest hadde en for streng tekstsjekk: CSS viser datoen i
  versaler, mens testen forventet små bokstaver. DOM-teksten ble undersøkt og
  sjekken gjort uavhengig av bokstavstørrelse; ingen innholdsendring var nødvendig.
- Første eksportørkontroll antok at Antigravity-stegnummer var en tett indeks i
  JSONL-filen. Den stoppet ved et hopp i stegene. Sluttgrensen tas nå fra native
  stegnummer og siste medfølgende tidsstempel. En annen kontroll av rå JSON
  forvekslet en kolon etterfulgt av escaped linjeskift med en disksti; kontrollen
  bruker nå den parsede tekstverdien. Ingen funn ble ignorert ved uendret omkjøring.

## Gjennomgang og publisering

Lead har gjennomgått Sol-kode, avgrensningene, de konkrete tekstendringene,
sesjonsutdragene og kontrollresultatene. En liten visuell mismatch mellom
jamming-sonens ytterkant og mottakstapet er dokumentert og bevart som del av
originalsvaret. «Neste» i siste kapittel går tilbake til 5:49, også etter
slutt ved 6:07; dette er også dokumentert uten å endre originalen.
Det er ingen identifisert blokkerende appfeil i lead-gjennomgangen.

Pålagt uavhengig Opus/high-review er **ikke fullført**. Ett forsøk identifiserte
`claude-opus-5-5`, men ble avvist av ukekvoten med reset 31. oktober kl. 05:00
Europe/Oslo. Ingen review ble utført, og kontogrensen er ikke forsøkt omgått.
Astra/high gjennomgikk `ba9fc8e75aedc2f42ebafba3b9dc05742a5ad91b` mot
arbeidsgrunnlaget. To eksportørfeil ble funnet: Windows-stimaskering kunne
ødelegge HTTP(S)-lenker, og Codex-modellvalg kunne hentes utenfor tidsgrensen.
Begge er rettet med regresjonstester, og alle utdrag er regenerert. En liten
appfeil i «Neste» er beholdt og opplyst om, siden runtime skal være original.
Astra/high har også godkjent rettingsdeltaet `ba9fc8e..29a4ac37e2b306b50358eed780d0cae176f22e2b`
uten gjenstående blokkerende funn. Reviewer leste diff og registrerte kontrollresultater;
originalenes private kildefiler ble ikke lest av reviewer.
Astra-gjennomgangen erstatter ikke det uavhengige review-kravet. Grenen kan derfor forberedes
som PR, men ikke merkes ferdig, merges eller publiseres uten pålagt review eller
et uttrykkelig unntak fra eieren.

Publiseringsskriptet har en eksplisitt liste over fem Sol-runtimefiler, tre nye
bilder, sammenlignings-HTML og de to eksisterende bredland-sidene. Før-utdrag må
matche nøyaktig én gang. Ved `--apply` kreves et nytt privat backupsted utenfor
Git og nettroten; alle gamle filer og en hashmanifest lagres og kontrolleres før
noe overskrives. Nye filer fremgår av manifestet med `before: null`. Det gjøres
ingen sletting eller speiling av de tidligere modellappene. Filer publiseres med
midlertidig fil og navnebytte, og hashkontrolleres etterpå. En feil midt i
publisering kan gi delvis oppdatering; backupmanifestet angir hva som må gjenopprettes.
En HTTP- og nettleserkontroll av det offentlige nettstedet gjenstår til faktisk
publisering. Lokal filkontroll alene er ikke publiseringsbevis.

## Uttrykkelig eierunntak

29. oktober 2026 ga eieren uttrykkelig unntak for PR #3 etter at det konkrete
review-gapet, kvoteavvisningen og Astra-resultatet var presentert: «Ja, gi unntak
og merge/publiser nå». Merge og publisering er derfor autorisert for dette
omfanget. Dette er et eierunntak; Opus-review er fortsatt ikke utført.

## Forberedelse 19. november 2026: ni svar

Grunnlag: `main` / `8933c55` (PR #7 merget). Publiseringen er forberedt, ikke utført.

- `scripts/publish.py` har nå en tabell `APPS` (slug, repomappe, runtimefiler) med
  Gemini 4 Neon, GPT-6.2 Astra og GPT-6.2 Sol, de tolv nye bildene i `IMAGES`,
  og bare forsiden som teksttarget. Sol-filene fra oktober ligger allerede live og
  publiseres ikke på nytt.
- `site/bredland-patches.json` er skrevet om mot forsiden slik den var live
  19. november (fortsatt «fem KI-modeller»): meta-beskrivelse, kortet på forsiden
  og seksjonen `#gps` oppdateres til ni svar. Prosjektsiden nevner ikke GPS og
  endres ikke.
- `python scripts/test_publish.py`: **4/4** mot midlertidig nettrot.
- Preview mot en lokal kopi av den live forsiden og `gps/index.html`
  (hentet med curl): alle fire før-utdrag matchet nøyaktig én gang, **26 filer**
  forberedt og hashkontrollert, `gps/index.html` byte-identisk med repoet, ingen
  «fem» igjen i forsidens GPS-tekst. Ingen skriving til nettstedet.
- Den lokale nettroten som ble brukt 29. oktober er ikke dokumentert i repoet og
  ble ikke funnet; `--apply` må kjøres av eieren med riktig `--web-root` og et nytt
  privat `--backup-dir`. Hvis forsiden er endret siden, stopper skriptet før noe
  skrives.

## Publisert 19. november 2026

Kjørt fra `main` / `5f32e2b` (PR #8 merget):
`python scripts/publish.py --web-root Y:\bredland.no --apply --backup-dir
C:\Users\larst\.agents\private-archives\bredland-publish-20261119-1429Z`.
**26 filer** publisert og hashkontrollert; to eksisterende filer endret
(`index.html`, `gps/index.html`), resten nye. Nettroten er `Y:\bredland.no`,
som kjører live på citaborg. Kontroll mot https://www.bredland.no etterpå:
forsiden sier «ni KI-modeller» tre steder, `/gps/` har ni kort og er
byte-identisk med `site/index.html`, og de tre nye mappene og bildene svarer 200.
Nettstedet er nå også speilet i https://github.com/Citaborg/bredland.no
(privat), med `gps/` som publisert utdata fra dette repoet.

## Publisert 19. november 2026, elleve svar

Kjørt fra `main` / `8d5f37f` (PR #9 merget):
`python scripts/publish.py --web-root Y:\bredland.no --apply --backup-dir
C:\Users\larst\.agents\private-archives\bredland-publish-20261119-1508Z`.
**64 filer** publisert og hashkontrollert: Fable 5.2 og Haiku 5.5, åtte nye
skjermbilder, 43 småbilder i `gps/img/t/`, og to endrede filer (`index.html`,
`gps/index.html`). Kontroll mot https://www.bredland.no etterpå: forsiden sier
«elleve KI-modeller» tre steder, `/gps/` har elleve kort og er byte-identisk med
`site/index.html`, og de nye mappene, bildene og småbildene svarer 200.
Før publisering ble den nye siden kontrollert lokalt ved 1440×900 og 390×844:
standardfilteret viser tre kolonner uten rulling på skrivebord, «Alle» gir
rulling med hint og kantskygge, ingen sideoverflyt, bildedialogen åpner og blar.

## Publisert 13. desember 2026, tolv svar

Kjørt fra `main` / `62e6a01` (pushet):
`python scripts/publish.py --web-root Y:\bredland.no --apply --backup-dir
C:\Users\larst\.agents\private-archives\bredland-publish-20261213-1905Z`.
**13 filer** publisert og hashkontrollert: GPT-6.3 Astra (`gps/gpt-63-astra-medium/`,
tre filer), fire skjermbilder med småbilder, og to endrede filer (`index.html`,
`gps/index.html`). `python scripts/test_publish.py`: 4/4 før publisering. Før
publisering ble en kopi av den live forsiden og `gps/` kontrollert lokalt i
Chrome ved 1440×900 og 390×844: tolv kort, 36 småbilder, 13 kolonner i begge
tabellene, standardfilteret viser Neon, Fable 5.2 og GPT-6.3 Astra, ingen
sideoverflyt eller konsollfeil. Kontroll mot https://www.bredland.no etterpå:
forsiden sier «tolv» seks steder og «elleve» ingen, `/gps/` er byte-identisk med
`site/index.html` og har tolv kort, og den nye mappen og bildene svarer 200 uten
feil i nettleseren. Forsiden er kopiert til speilet `X:\repos\bredland.no`
(lokal commit `2967889`, ikke pushet).

Senere samme dag, fra `cab1ffd`: Opus-gjennomgangen som GPT-6.3 Astra startet
underveis, er tatt ut av sammenligningen etter eierens ønske (kostnaden er nå
$1,18). Bare `gps/index.html` er endret; forsiden ble skrevet med samme innhold.
Backup `bredland-publish-20261213-1930Z`. Live `/gps/` er byte-identisk med
`site/index.html` og nevner ikke gjennomgangen.

## Publisert 15. desember 2026, tretten svar

Kjørt fra `main` / `8c8c593` (PR #11 merget, pushet):
`python scripts/publish.py --web-root Y:\bredland.no --apply --backup-dir
C:\Users\larst\.agents\private-archives\bredland-publish-20261215-1452Z`.
**16 filer** publisert og hashkontrollert: DeepSeek V4.1 Flash
(`gps/deepseek-41-flash-high/`, seks filer), fire skjermbilder med småbilder, og
to endrede filer (`index.html`, `gps/index.html`). Før publisering:
`python scripts/test_publish.py` OK, og lokal kontroll i Chrome ved 1440×900 og
390×844 med tretten kort, 39 småbilder og 14 kolonner i begge tabellene.
Kontroll mot https://www.bredland.no etterpå: `/gps/`, de seks appfilene og de
åtte bildene er byte-identiske med repoet, forsiden sier «tretten» sju steder og
«tolv» ingen, alle 14 svarlenkene gir 200, og forsiden, `/gps/` og appen lastes
uten konsollfeil eller sideoverflyt på `/gps/` i begge breddene. Forsiden er
kopiert til speilet `X:\repos\bredland.no` (lokal commit, ikke pushet).

## Publisert 22. desember 2026, femten svar og modellvelger

Kjørt fra `main` / `92382b6` (pushet):
`python scripts/publish.py --web-root \\citaborg\nginx-www\bredland.no --apply
--backup-dir C:\Users\larst\.agents\private-archives\bredland-publish-20261222-0859Z`.
Nettverksstien er samme mappe som `Y:\bredland.no`; stasjonsbokstaven var frakoblet.
**35 filer** publisert og hashkontrollert: Claude Opus 5.6 (`gps/opus-56-medium/`,
åtte filer), Claude Sonnet 5.6 (`gps/sonnet-56-medium/`, ni filer), åtte skjermbilder
med småbilder, og to endrede filer (`index.html`, `gps/index.html`).
`/gps/` har fått modellvelger og oversikt øverst; velgeren filtrerer kort, bilder,
tabeller og omtale. Før publisering: `python scripts/test_publish.py` og
`python scripts/test_archive_sessions.py` OK, og lokal kontroll i Chrome ved 1440×900
og 390×844 av standardvalg, «Bare Anthropic», «Alle», den faste linjen, husket valg og
bildeblaing. Codex-gjennomgang (GPT-6.3 Astra, medium, skrivebeskyttet) ga seks funn,
tre middels og tre lave; alle er rettet, rettelsene er kontrollert i Chrome, men ikke
gjennomgått på nytt.
Kontroll mot https://www.bredland.no etterpå: 34 filer under `/gps/` er byte-identiske
med repoet, forsiden sier «femten» sju steder og «tretten» ingen, alle 16 svarlenkene
gir 200, og forsiden, `/gps/` og de to appene lastes uten konsollfeil eller
sideoverflyt i begge breddene. Forsiden er kopiert til speilet `X:\repos\bredland.no`
(lokal commit, ikke pushet).

## Publisert 22. desember 2026, Sonnet 5.6 uten gjennomgang

Kjørt fra `main` / `e2e0acf` (pushet) med `python scripts/publish.py --apply`, backup
`C:\Users\larst\.agents\private-archives\bredland-publish-20261222-1139Z`.
**27 filer** publisert og hashkontrollert: Sonnet 5.6 uten gjennomgang
(`gps/sonnet-56-medium-solo/`, ti filer), den første kjøringen under ny adresse
(`gps/sonnet-56-medium-with-codex-review/`, ni filer), tre skjermbilder med småbilder,
`index.html` og `gps/index.html`. `gps/sonnet-56-medium/` er ikke rørt og viser fortsatt
den første kjøringen, fordi skriptene der mellomlagres i nettlesere i timevis.
Før publisering: begge testskriptene OK, og lokal kontroll i Chrome ved 1440×900 og
390×844. Codex-gjennomgang ga fire funn, og en ny kontroll med Claude-agenter ga ett;
alle er rettet, men rettelsene er ikke gjennomgått på nytt.
Etterpå: 26 filer under `/gps/` er byte-identiske med repoet, alle 115 interne lenker og
bilder gir 200, og forsiden, `/gps/` og de tre Sonnet-adressene lastes uten konsollfeil
eller sideoverflyt i begge breddene. Speilet er oppdatert (lokal commit, ikke pushet).
