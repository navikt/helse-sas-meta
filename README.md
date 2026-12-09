Meta for Team SAS
=====================

## Noen forutsetninger

Du må ha installert:
- jq (`brew install jq`)
- gh (`brew install gh`)
- pnpm (for eksempel `brew install pnpm`)

Du må kunne clone fra GitHub-URL-er på formatet `git@github.com:<repo>.git`
  - en måte er å få git til å bytte til https under panseret:
  - `git config --global url."https://github.com/".insteadOf git@github.com:`

Det kan være flere ting du må ha på plass. Spør en vennlig sjel - og oppdater gjerne denne filen etterpå :D

### En valgfri forutsetning

`brew install just`

.. eller hvordan du ellers har lyst til å installere `just` på akkurat _din_ maskin.


## Komme i gang

For å hente og sette opp alle repoene brukes [meta](https://github.com/gitkb/meta) - altså **ikke** vanlige git-kommandoer.

Først installerer man meta
```
brew install gitkb/tap/meta-cli
```

Har du den gamle versjonen av meta (fra npm/pnpm), må du avinstallere den først. `which -a meta` viser hvilke versjoner du har installert.

`meta exec` kjører kommandoen uten shell, så skriv `meta exec git push`, ikke `meta exec "git push"`. Trenger du pipes eller `$()`, bruk `meta exec -- sh -c '...'`.

Så bruker man meta for å hente alle repoene:
```
meta git clone git@github.com:navikt/helse-sas-meta.git
```

Kommandoen over vil opprette en mappe kalt `helse-sas-meta`, med alle prosjektene våre (det vil si; alle som er listet i `.meta.yaml`) inni seg.

Deretter kan man bruke git som normalt for hvert repo.

Se [meta](https://github.com/gitkb/meta) for flere kommandoer.

### Tickets i sas-issues og cplt-sandkassen

Tickets ligger som issues i [navikt/sas-issues](https://github.com/navikt/sas-issues/issues), og repoet blir sjekket ut i `./sas-issues` sammen med de andre. Kjører du Copilot i [cplt](https://github.com/navikt/cplt)-sandkassen, kan agenten i utgangspunktet bare skrive til `helse-sas-meta`. Da stopper sandkassen for eksempel `gh issue create` og `gh label create` mot `navikt/sas-issues`. Gi agenten tilgang ved å kjøre dette én gang, utenfor sandkassen, fra `helse-sas-meta`:

```shell
cplt config set --local sandbox.repo_dirs sas-issues
```

Innstillingen lagres bare hos deg, i `~/.config/cplt/local/`, og ikke i repoet. Den gjelder fra neste gang du starter cplt.

Du kan også starte Copilot med `just agent`. Da får agenten tilgang til `sas-issues` og `gjenstaende` og laster skillene fra `gjenstaende`. Har du Docker, starter oppskriften også Kafka og Postgres, som testene kan bruke. Standardmodellen er Claude Opus. Du velger en annen modell med `just agent <modell>`, og flere flagg til Copilot legger du til etter modellen, for eksempel `just agent claude-opus-5.5 --resume`.

En kort guide til hvordan teamet bruker Copilot, cplt og nav-pilot står på [whiteboardet](https://sas-whiteboard.ansatt.nav.no/copilot-i-team-sas.html). Den er skrevet for teammedlemmer, ikke for agenter.

Dersom du nå åpner `build.gradle.kts` med `Open` (som Project) i IntelliJ så får du alle komponentene inn i ett IntelliJ-oppsett.

## Legge til nye repos?

Kjør `just oppdater-metaoppsett` eller `./scripts/oppdater-metaoppsett.sh` fra rota av repoet. Skriptet henter alle repoer som Team SAS eier, og skriver dem til `.meta.yaml`. Noen repoer som Team SAS ikke eier, holdes utenfor. Se [scripts/oppdater-metaoppsett.sh](scripts/oppdater-metaoppsett.sh). Skriptet lager også `.gitignore` på nytt, slik at alle app-repoene blir ignorert. Begge filene havner i rota av repoet, uansett hvor du kjører skriptet fra.

Så kjører du `meta git update` for å klone de nye repoene.

## Hvordan .... ?

### Finne ut av hva jeg kan gjøre med `just`

`just --list`

og så besøke https://just.systems/man/en/ om du har lyst til å skjønne `just`

### Oppgradere Gradle, Kotlin og Java

Dette gjøres ikke herfra. Dependabot oppdaterer Gradle-wrapperen i hvert repo. Kotlin- og JVM-versjonen settes i [sykepenger-gradle-plugins](gradle-plugins), som alle Gradle-repoene bruker. Der holder Dependabot Kotlin oppdatert, og en ny JVM-versjon endres ett sted i pluginene.

### Sette opp IntelliJ i alle repoene

> **Eksperimentelt.** IntelliJ-kommandoene under, også `just db`, er nye og ikke prøvd av hele teamet. De ligger i gruppa `beta: Eirik eksperimenterer` i `just --list`. Gi beskjed til Eirik hvis noe ikke virker.

```
just idea
```
Kommandoen kjører `idea-sql`, `idea-navnekonvensjoner` og `idea-ordbok`, som er beskrevet under. Lukk prosjektene i IntelliJ før du kjører den, og åpne dem igjen etterpå. Kjør den på nytt når det har kommet nye migreringer eller nye apper med database.

### Få kodehjelp for SQL og koble til databasene i IntelliJ

```
just idea-sql
```
Kommandoen setter opp to ting i hvert repo:

- **Kodehjelp fra Flyway-migreringene.** For hver `db/migration` og `db/migrations` under `src/main/resources` lages en DDL-datakilde. Da kjenner IntelliJ tabellene og kolonnene, både i `.sql`-filer og i SQL i Kotlin-kode, uten at du trenger en databasekobling. Migreringene listes opp fil for fil i Flyway-rekkefølge, siden IntelliJ ellers ville lest `V10__` før `V2__`. Kjør derfor kommandoen på nytt når det har kommet nye migreringer.
- **Datakilder mot databasene i dev og prod.** Appene finnes fra `sqlInstances` i `.nais`-manifestene. Hver app får en fast port i [scripts/idea-oppsett/databaser.json](scripts/idea-oppsett/databaser.json), med samme nummer i begge miljøene, for eksempel 54017 i dev og 55017 i prod for `spenn`. Datakildene bruker Nav-e-posten din som brukernavn, hentet fra `git config user.email` eller `NAV_EPOST`. Dev er grønn. Prod er rød og skrivebeskyttet. Skrivebeskyttelsen kan slås av under **Properties → Options → Read-only** og settes på igjen neste gang du kjører kommandoen.

Start proxyen før du kobler til:
```
just db spenn          # dev er standard
just db spenn prod --reason 'Undersøker feil i avstemming'
```
Kommandoen kjører `nais cloudsql proxy` med riktig app, miljø, team og port. Andre flagg sendes videre til `nais`. I dev brukes begrunnelsen «Kobler til databasen i dev fra IntelliJ» hvis du ikke gir en selv. I prod gir du begrunnelsen selv med `--reason`.

Oppsettet skrives til `.idea` i hvert repo. Annet oppsett i de samme filene blir stående. Commit `scripts/idea-oppsett/databaser.json` når nye apper har fått port, slik at alle i teamet har de samme portene. Hvis en app blir koblet til feil Flyway-mappe, retter du `ddl` i registeret for hånd. Last inn prosjektet på nytt i IntelliJ etterpå.

### Tillate æøå i navn i IntelliJ

```
just idea-navnekonvensjoner
```
Kommandoen setter regexene for navnekonvensjonene i Kotlin slik at de godtar norske bokstaver, for eksempel `\p{Lu}[\p{L}\d]*` for klassenavn. Den slår også av inspeksjonen `NonAsciiCharacters`. Regexene skrives til `.idea/inspectionProfiles/Project_Default.xml` i hvert Gradle-repo, og andre innstillinger i profilen blir stående.

Lukk prosjektet i IntelliJ før du kjører kommandoen. Ellers kan IntelliJ skrive tilbake den gamle profilen.

### Norsk stavekontroll i IntelliJ

```
just idea-ordbok
```
IntelliJ kjenner bare engelsk og markerer norske ord som skrivefeil, for eksempel «Typo: In word 'Lagret'». Kommandoen laster ned den norske ordboka (bokmål) fra [LibreOffice](https://github.com/LibreOffice/dictionaries/tree/master/no) til `~/.cache/helse-sas-meta/ordbok` og legger den til under **Settings → Editor → Natural Languages → Spelling** i hvert repo. Ord fra domenet som ikke står i ordboka, legger du til med **Save to dictionary** (⌥⏎).

Innstillingen ligger i `.idea/workspace.xml`, som IntelliJ skriver over når prosjektet lukkes. Lukk derfor prosjektet før du kjører kommandoen.

Alle kommandoene kan begrenses til enkelte repoer, for eksempel `just idea-sql spenn spleis`. Se `node scripts/idea-oppsett/index.mjs --help`. Testene kjøres med `node --test scripts/idea-oppsett/index.test.mjs`.

## Henvendelser
Spørsmål knyttet til koden eller prosjektet kan stilles som issues her på GitHub.

### For NAV-ansatte
Interne henvendelser kan sendes via Slack i kanalen [#sykepenger-værsågod](https://nav-it.slack.com/archives/C019637N90X).
