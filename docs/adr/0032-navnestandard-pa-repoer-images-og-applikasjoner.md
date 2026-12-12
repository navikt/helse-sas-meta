---
status: akseptert
---

# Navnestandard på repoer, images og applikasjoner

**Forfattere:** Svein Elgstøen (@navelgen) og deltakerne på Teknisk prat 20. oktober 2026

Alle repoene våre skal hete `sp-` og navnet på systemet, for eksempel `navikt/sp-spleis` og `navikt/sp-forsikring`. Repoet, hovedapplikasjonen og imaget skal ha samme navn. Bygger ikke rotprosjektet en applikasjon selv, skal det hete `<repo>-parent`. Har et system flere applikasjoner, får de andre applikasjonene navnet på repoet med et suffiks, for eksempel `sp-forsikring-opprydding-dev`. Vi skal omdøpe alle eksisterende repoer etter standarden.

## Kontekst

Over tid har historikk og ulike meninger gitt oss mange forskjellige navnemønstre.

- Repoene har tradisjonelt begynt med `helse-`. Prefikset kommer fra den gang vi het Produktområde Helse. Det heter vi ikke lenger.
- Standarden ble heller ikke fulgt for alt vi hadde. Senere repoer fikk prefikset `sykepenger-` eller `sp-`, som også er kort for sykepenger.
- Noen images har prefiks, andre ikke. Repoet `helse-sp-forsikring` gir for eksempel imaget `helse-sp-forsikring`, mens Nais-applikasjonen heter `sp-forsikring`.
- Når et system har flere images, som `opprydding-dev`, har image nummer to noen ganger fått navnet på hovedimaget med et suffiks og noen ganger ikke.

Når navnene ikke henger sammen, må vi huske eller lete for å finne ut hvilket repo en applikasjon eller et image kommer fra.

Prefikset bør handle om sykepenger, som er domenet vårt, og ikke om organisasjonsenhetene. Uansett hvor ofte vi blir omorganisert, hører systemene til sykepengeområdet. Et navn etter domenet holder seg stabilt over tid. Av samme grunn vil vi gjerne unngå teamnavn, både gamle (tbd, bømlo, bomlo, speilvendt, spleiselaget) og nye (Team SAS).

## Beslutning

### Repoer

- Alle repoene våre skal hete `sp-<navn>`. Gamle prefikser som `helse-` og `sykepenger-` byttes ut med `sp-`. `helse-spleis` blir `sp-spleis`, og `sykepenger-libs` blir `sp-libs`.
- Har repoet allerede `sp-` etter det gamle prefikset, fjerner vi bare det gamle prefikset: `helse-sp-forsikring` blir `sp-forsikring`.
- Repoene skal ikke ha teamnavn i navnet, verken gamle eller nye. Unntaket er repoer som prinsipielt gjelder selve teamet. De kan ha teamnavnet etter `sp-`: `sp-sas-issues`, `sp-sas-meta` og `sp-sas-ticket-graf`. De får også `sp-` foran, så de ikke blir forvekslet med SAS-produktet, som ikke har noe med sykepenger å gjøre.
- Nøkkelen i `.meta.yaml`, og dermed mappenavnet i `sp-sas-meta`, er det samme som navnet på repoet.

### Applikasjoner

En "applikasjon" tilsvarer en Nais Application eller en Naisjob. Gradle-moduler som bare inngår i en applikasjon, som `felles`, følger ikke standarden.

- Hovedapplikasjonen og imaget har samme navn som repoet.
- Bygger rotprosjektet hovedapplikasjonen selv, er `rootProject.name` det samme som navnet på repoet.
- Bygger ikke rotprosjektet en applikasjon selv, er `rootProject.name` `<repo>-parent`. Hovedapplikasjonen bygges da i en modul med samme navn som repoet.
- Andre applikasjoner bygges i en modul i roten av repoet med suffikset som navn. Applikasjonen og imaget heter `<repo>-<suffiks>`.
- Monorepoer uten hovedapplikasjon har bare applikasjoner med suffiks. Derfor omdøper vi `helse-sparkelapper` til `sp-sparkel`, så applikasjonene heter `sp-sparkel-aap`, `sp-sparkel-arbeidsgiveropplysninger` og så videre. Rotprosjektet heter `sp-sparkel-parent`.

Eksempel: Repoet `navikt/sp-forsikring` har `rootProject.name = "sp-forsikring-parent"`. Modulen `sp-forsikring` lager imaget `sp-forsikring`, som deployes som Nais-applikasjonen `sp-forsikring`. Modulen `opprydding-dev` ligger i roten av repoet og lager imaget `sp-forsikring-opprydding-dev`, som deployes som Nais-applikasjonen `sp-forsikring-opprydding-dev`.

Vi bruker `-parent` fordi Gradle kjenner igjen et prosjekt på gruppe og navn. Heter både rotprosjektet og hovedmodulen `sp-forsikring`, får de samme koordinater, og Gradle kan blande dem sammen. Det kan gi falske sykler eller avhengigheter til feil prosjekt ([gradle/gradle#847](https://github.com/gradle/gradle/issues/847)). Suffikset viser også at rotprosjektet ikke bygger noe selv.

### Databaser og topics

Eksisterende databaser og topics beholder navnene sine. Det er vanskelig eller umulig å omdøpe en database. Nye databaser og topics får navn etter applikasjonen.

### Unntak vi tar senere

- `tbd-libs` beholder navnet sitt. Dette er et legacy-repo, og å komme bort fra det er en egen oppgave.
- `helse` beholder navnet sitt. Repoet er legacy, og vi har ikke bestemt hva vi skal gjøre med det.
- `trygdhetens-voktere` beholder navnet sitt inntil videre. Repoet var ikke teamets ansvar i oktober og ble derfor ikke diskutert. Trygdhetens voktere er nært knyttet til seksjonen vår, så samme argument som for repoene til teamet kan gi et navn som `shy-trygdhetens-voktere`. Vi bestemmer navnet senere.

## Vurderte alternativer

- **Beholde `helse-`.** Prefikset er knyttet til en organisasjonsenhet som ikke finnes lenger. Det samme vil skje med et nytt organisasjonsnavn neste gang vi blir omorganisert.
- **Teamnavn som prefiks.** Teamnavn har beviselig endret seg enda oftere enn organisasjonsenhetene, så ved bruk av teamnavn ville vi måttet bytte navn ved hver omstrukturering av teamene.
- **`sykepenger-` som prefiks.** Det er like stabilt som `sp-`, men ordet er langt. Vi så for oss hvordan alle applikasjonene ville sett ut i en liste med `sykepenger-` foran, for eksempel i Nais-konsollen, og mente det ville bli mye støy i hverdagen. Vi stemte mellom `sykepenger-` og `sp-`, og flertallet valgte `sp-`.

## Konsekvenser

- Navnet på en applikasjon eller et image sier hvilket repo de kommer fra. Navnet på en applikasjon med suffiks sier hvilket system den hører til.
- Etter det vi har sett på, koster det lite å omdøpe repoer og images. GitHub videresender gamle URL-er til repoet. Vi må oppdatere imagestier, workflows, `.meta.yaml` og lokale mapper.
- Nye applikasjoner følger standarden fra start.
- Deployable-pluginen i sykepenger-gradle-plugins bruker i dag `rootProject.name` som standardverdi for imagenavnet, og applikasjoner med suffiks setter `imageName` selv. Med `-parent` blir det feil: imagene ville hett `sp-forsikring-parent` og `sp-forsikring-parent-opprydding-dev`. Til pluginen er oppdatert, må hvert repo sette `imageName` riktig når vi tar i bruk standarden der.
- Standarden gjør det mulig for pluginen å utlede imagenavnet selv. Grunnavnet er `rootProject.name` uten `-parent`. Rotprosjektet og modulen med samme navn som grunnavnet får grunnavnet, og andre moduler får `<grunnavn>-<modul>`. Da trenger ingen applikasjoner å sette `imageName`.
- Å omdøpe eksisterende Nais-applikasjoner kan by på problemer, fordi mye i Nais henger på applikasjonsnavnet:
  - Kafka-ACL-er gir tilgang per applikasjon.
  - Entra ID gir en ny appregistrering med ny klient-ID, og andre applikasjoner må oppdatere `accessPolicy`.
  - Den interne tjeneste-URL-en `http://<applikasjon>.tbd` endrer seg.
  - Cloud SQL-instansen og databasebrukeren er knyttet til applikasjonen.
  - Secrets, alerts, dashboards og loggspørringer filtrerer ofte på applikasjonsnavnet.

  Disse kan hindre at vi omdøper enkelte gamle applikasjoner.
