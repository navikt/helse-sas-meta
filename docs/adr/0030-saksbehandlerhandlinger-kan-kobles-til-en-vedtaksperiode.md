---
status: akseptert
---

# Saksbehandlerhandlinger kan kobles til en vedtaksperiode, og Spesialist finner behandlingen med tidspunktet

**Forfattere:** Svein Elgstøen (@navelgen), Trine Linderud (@trinelinderud)

En `saksbehandlerhandling` kan ha `vedtaksperiodeId` i stedet for `behandlingId`. Har den `vedtaksperiodeId`, finner Spesialist behandlingen handlingen hører til, hver gang historikken leses. Det løser et problem med endringer som starter en revurdering: Spleis lager en ny behandling etter at handlingen er lagret, og den nye behandlingen er den handlingen hører til. Domenetjenesten vet ikke ID-en til den nye behandlingen når den sender handlingen. ADR-en utvider ADR 0026 og erstatter ingenting i den.

## Beslutning

- Meldingen har enten `behandlingId` eller `vedtaksperiodeId`, aldri begge. Spesialist avviser en melding med begge feltene. Mangler begge, gjelder handlingen hele personen som før (ADR 0026).
- Har meldingen `behandlingId`, er koblingen fast, slik som i dag.
- Har meldingen `vedtaksperiodeId`, finner Spesialist behandlingen når historikken leses. En handling på vedtaksperiode V med tidspunkt t hører til behandlingen av V som var åpen ved t. Var behandlingen lukket ved t, hører handlingen til den første behandlingen av V som ble opprettet etter t. Spesialist hopper over forkastede behandlinger. Finnes det ingen slik behandling ennå, hører handlingen til den siste lukkede behandlingen, helt til Spleis lager en ny.
- Spesialist bruker tidspunktene fra Spleis-snapshotet: når behandlingen ble opprettet, når den ble lukket og om den er forkastet. Spesialist lagrer ikke behandlinger (ADR 0024). Spleis legger til tidspunktet behandlingen ble lukket i snapshotet.
- Speil får behandlingen Spesialist fant, i `behandlingId` på handlingen og filtrerer historikken som før.
- Foreløpig sender bare sp-andre-ytelser `vedtaksperiodeId`, for `GRADERTE_ANDRE_YTELSER_ENDRET`. Andre domenetjenester kan ta det i bruk senere, i egne oppgaver.

## Vurderte alternativer

- **Spesialist flytter handlingen når `behandling_opprettet` kommer.** Da må Spesialist lagre tilstand og tåle at meldingene kommer i en annen rekkefølge enn ventet.
- **Speil finner behandlingen selv.** Speil har de samme dataene, men logikken hører hjemme der historikken føres, og Speil trenger ingen endring når Spesialist gjør det.
- **Spesialist bruker tabellen `behandling`.** Den har tidspunktene, men ADR 0024 fjerner tabellen.
- **Spleis kobler handlingen til behandlingen på `Behandling.Endring`.** Vi valgte det bort i navikt/sas-issues#457. Koblingen mellom handling og behandling hører til i Spesialist.

## Konsekvenser

- Koblingen kan endre seg etter at handlingen er lagret. En handling står på den gamle behandlingen fra den lagres, til Spleis har laget den nye.
- Spesialist må ha snapshotet for å vise historikken for handlinger med `vedtaksperiodeId`.
- Lagrede handlinger av typen `GRADERTE_ANDRE_YTELSER_ENDRET` migreres fra `behandling_id` til `vedtaksperiode_id`.
