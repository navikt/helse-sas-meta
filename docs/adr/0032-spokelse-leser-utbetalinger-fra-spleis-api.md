---
status: akseptert
---

# Spøkelse leser utbetalinger fra spleis-api i stedet for å ha sin egen kopi

**Forfattere:** Preben Aandahl (@paandahl), Martin Remøy Solheim (@MartinMekk)

Spøkelse har hatt sin egen kopi av vedtakene fra Spleis, lest fra `tbd.utbetaling` og `tbd.vedtak` og fra gamle tabeller. Fra oktober 2022 til navikt/sas-issues#503 kunne konsumentene hoppe over meldinger (navikt/sas-issues#465), og vi vet ikke hvor mye som er tapt. Topicene har bare 365 dagers historikk, så eldre tap kan ikke spilles inn på nytt.

Vi har bestemt at spøkelse slutter å bruke kopien og henter vedtakene fra et nytt endepunkt i spleis-api for hvert oppslag. Spleis har alle dataene og sletter ikke personer. Da er det ikke noe tap å rette opp, og det kan ikke oppstå nye. Endepunktet tar imot en liste med fødselsnumre og gir bare vedtak som gjelder, både med og uten utbetaling. Annulleringer og revurderinger er allerede trukket fra i Spleis. Alle endepunktene i spøkelse går over samtidig, og samtidig slutter spøkelse å skrive til databasen. Databasen og dataene beholdes til vi vet hva vi trenger.

## Vurderte alternativer

- **Reparere kopien.** Tap innenfor 365 dager spilles inn på nytt fra Kafka, og eldre tap fylles inn fra Spleis. Det krever det samme endepunktet i Spleis, og kopien kan glippe igjen.
- **Beholde kopien og avstemme den jevnlig mot Spleis.** Da må vi vedlikeholde både endepunktet og kopien.

## Konsekvenser

- Alle endepunktene i spøkelse er avhengige av at spleis-api og databasen til Spleis er oppe. Feiler spleis-api, feiler hele kallet, slik det gjør når Infotrygd feiler.
- Spleis er kilden også for utbetalinger vedtatt før 16.03.2022. Overgangen den datoen betyr ikke lenger noe for spøkelse. De 23 utbetalingslinjene fra før databasen til Spleis ble tømt 10.03.2020, forsvinner, og dagsradene fra `old_vedtak` blir lengre linjer.
- Personoversikten v2 skiller periodene bare på kilde, ikke på versjon.
- «Bø» på `tbd.boo` sendes som før.
