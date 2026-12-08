---
status: akseptert
---

# Saksbehandler vurderer avbrudd etter § 8-15, og sp-avslagsdager viser oppholdene i hele sykefraværstilfellet

**Forfattere:** Roy A G (@royag-nav), Elias Andreassen Thøgersen (@elitho)

ADR 0023 bestemte at sp-avslagsdager teller avbrudd etter § 8-15 og gir varselet RV_SØ_57. Vi bestemmer i stedet at systemet bare eier oppholdskravet i § 8-9: dagene til vurdering og avslagsdagene. Systemet teller ikke avbrudd, og det avgjør ikke § 8-47 eller opptjening. Det gjør saksbehandler. Systemet sørger bare for to ting: at en sak med opphold i sykefraværstilfellet aldri godkjennes automatisk, og at saksbehandler ser oppholdene i hele sykefraværstilfellet, per yrkesaktivitet.

## Praksisendringen om § 8-15

Nav la om praksis 27. november 2026 etter kjennelsen TRR-2025-7295 fra Trygderetten. Endringen gjelder alle saker som ikke er ferdig behandlet. Opphold utenfor EØS i mer enn 14 dager uten rett til sykepenger avbryter ikke lenger nødvendigvis arbeidsforholdet etter § 8-15 andre ledd. For en arbeidstaker gir et slikt opphold nå to mulige utfall:

| | Sykefraværet er lovlig dokumentert | Dokumentasjonen er mangelfull eller tvilsom |
|---|---|---|
| § 8-9 | Avslag for dagene i utlandet | Avslag for dagene i utlandet |
| § 8-15 | Ikke avbrudd | Avbrudd |
| Videre | Normalt ikke nytt skjæringstidspunkt. Sykepengene stanses og kan gjenopptas når personen er tilbake. | Retten som arbeidstaker faller bort, og personen må vurderes etter § 8-47. |

Om sykefraværet er lovlig dokumentert, avhenger av om det er sannsynliggjort at personen var borte fra arbeid på grunn av egen sykdom. Det er en vurdering av dokumentasjonen, ikke noe systemet kan telle seg fram til. Å telle 15 sammenhengende avslagsdager og gi RV_SØ_57 ville gi feil utfall når sykefraværet er dokumentert.

For selvstendig næringsdrivende gjelder ikke § 8-15. Ethvert opphold utenfor EØS uten rett til sykepenger skal fortsatt vurderes etter § 8-47. Det står ikke lenger i rundskrivet til § 8-9, men i praksisendringen.

Når sykefraværet er dokumentert, gir oppholdet avslagsdager, ikke nytt skjæringstidspunkt, og behandlingen fortsetter. Det dekker § 8-9-løsningen. Vurdering etter § 8-47 støtter vi ikke, så en sak med avbrudd, eller en selvstendig næringsdrivende med opphold, må kastes ut. Det avgjør saksbehandler.

Andre spørsmål om avbrudd er heller ikke avklart. Vi vet ikke om andre avbrudd, for eksempel permisjon, teller med. Vi vet heller ikke hva som gjelder for kombinerte yrkesaktiviteter. Nav arbeider med et nytt rundskriv til § 8-15.

## Hele sykefraværstilfellet

For at saksbehandler skal kunne vurdere § 8-15 når dokumentasjonen er mangelfull, må hen se oppholdene også før perioden som beregnes. Rekken kan starte i en AUU eller i arbeidsgiverperioden og fortsette inn i forlengelsen. I dag starter behovet `Avslagsdager` på første dag i perioden som beregnes. Det kommer av at `perioderSomMåHensyntasVedBeregning()` hopper over tidligere perioder, fordi de «skal ha blitt beregnet før this» (Spleis `32e955bafa`, `16bb2d7580`). Det stemmer for utbetaling, men ikke for løpende vilkår. Grunnlaget får derfor verken søknadene eller sykdomstidslinjene til AUU-ene.

Behovet `Avslagsdager` får derfor sitt eget vindu, fra starten av den første perioden med samme skjæringstidspunkt til slutten av `beregningsperioden`, med søknadene og sykdomstidslinjene til alle periodene i vinduet. `beregningsperioden` i resten av beregningen endres ikke.

Spleis bruker bare avslagsdagene i perioden som beregnes. Avslagsdager i en AUU eller i en tidligere periode endrer ikke beregningen. Et avslag på en dag i arbeidsgiverperioden til perioden som beregnes, gir en avvist dag, som før.

Presiseringen om at vinduet tar med alle periodene med samme skjæringstidspunkt, ikke bare mursteinsperiodene, og om hvilke avslagsdager Spleis bruker, ble gjort 8. desember 2026 (navikt/sas-issues#579).

## Kjent hull

Opphold før et nytt skjæringstidspunkt kommer ikke med. Et eksempel er en selvstendig næringsdrivende med opphold i en AUU, som så blir frisk en uke og får en ny sykmelding. Om et slikt opphold påvirker opptjeningen eller gir vurdering etter § 8-47, hører til opptjeningsvurderingen og fag, ikke til sp-avslagsdager.

## Vurderte alternativer

- **sp-avslagsdager teller avbrudd, som i ADR 0023.** Etter praksisendringen avgjør ikke antall dager om det er avbrudd. Tellingen ville gitt RV_SØ_57 også når sykefraværet er dokumentert.
- **Hele `beregningsperioden` starter på den første mursteinsperioden.** Den brukes også til andre behov, for eksempel `graderteAndreYtelserPeriode`. Det er bare løpende vilkår som trenger å se bakover.
- **Vinduet starter på den første mursteinsperioden.** Mursteinsperiodene henger sammen ved overlapp. En AUU som bare grenser inntil forlengelsen hos samme arbeidsgiver, kommer ikke med, og heller ikke perioder som er beregnet før.
- **Spleis sender bare søknads-ID-ene til de tidligere periodene.** sp-avslagsdager får oppholdene, men ikke sykdomstidslinjene. Da vet den ikke hvem som er syk på dagene.
- **sp-avslagsdager henter alle søknadene til personen selv.** Den mangler fortsatt sykdomstidslinjene. ADR 0023 forkastet også at sp-avslagsdager lytter på søknader.

## Konsekvenser

- Dette erstatter delen om § 8-15 i ADR 0023: tellingen av avbrudd, avbruddene i grunnlaget og varselet RV_SØ_57.
- Begrepet «Avbrutt arbeidsforhold (§ 8-15)» og definisjonen av «Grunnlag for løpende vilkår» i `GLOSSARY.md` må oppdateres når ADR-en er akseptert. Begrepet sier at avbruddet gjelder fra den 15. sammenhengende avslagsdagen, og viser til rundskrivet for selvstendig næringsdrivende. Begge deler er utdatert etter praksisendringen. Ordlisten bør også få et eget begrep for «lovlig dokumentert sykefravær (§ 8-15)», atskilt fra et gyldig eller godkjent opphold etter § 8-9.
- Vurderingen etter § 8-9 svarer på om personen har rett til å beholde sykepenger under oppholdet. Vurderingen etter § 8-15 svarer på noe annet: om sykefraværet under et opphold uten den retten er lovlig dokumentert, slik at arbeidsforholdet ikke er avbrutt. En dag kan altså være avslått etter § 8-9 og likevel være lovlig dokumentert etter § 8-15. Saksbehandler kan i dag bare registrere vurderingen etter § 8-9, ikke den etter § 8-15. Den kan bli nødvendig senere, for eksempel som en egen vilkårskode på avslagsdagen i sp-avslagsdager, så det blir sporbart hvorfor saken ikke ble kastet ut. Vi trenger den ikke nå, fordi en sak med avbrudd uansett kastes ut.
- ADR 0023 sier at Speil bare viser dagene i grunnlaget som ligger i vedtaksperioden. Speil må nå også vise oppholdene tidligere i sykefraværstilfellet. Ellers ser ikke saksbehandler rekken.
- Dagene i AUU-er og arbeidsgiverperioden kan bli dager til vurdering og sperre saken til de er vurdert.
- Behovet vokser med sykefraværstilfellet, fordi det tar med perioder som er beregnet før.
- Saksbehandler må vite at hen skal vurdere § 8-15 og § 8-47 når det er opphold, også om sykefraværet er lovlig dokumentert. Det krever rutiner og opplæring, ikke kode.
- Tekstene i Speil og varselet må si at oppholdet kan gi avbrudd. Tekstene skrives og godkjennes av de samme som i ADR 0023.
- Det henger sammen med alternativ F i navikt/sas-issues#486: Spesialist avgjør sperren og varselet ut fra oppholdene i hele sykefraværstilfellet, ikke ut fra grunnlaget for ett behov.
