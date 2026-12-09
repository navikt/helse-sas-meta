---
status: akseptert
---

# Spleis lagrer ID-en til grunnlaget for løpende vilkår på endringen, og sp-avslagsdager finner dagene til vurdering

**Forfattere:** Christian Skovborg Gule (@chsko), Solveig Grieg (@solveiggrieg), Morten Jonassen Netland (@mnetland), Golshid Bahadorian (@golshidb93), Elias Andreassen Thøgersen (@elitho), Jørgen Engesvold (@engesvold)

Personen kan oppgi opphold utenfor EØS og ferie i hver søknad. Søknadene er per yrkesaktivitet. Ferie hos a1 betyr ikke at dagen er uten betydning for a2 og a3. Derfor må saksbehandler vurdere oppholdskravet (§ 8-9) for en dag når personen har oppgitt opphold utenfor EØS i minst én søknad, og minst én yrkesaktivitet har dagen som `SYKEDAG`, `ARBEIDSGIVERDAG` eller `FORELDET_SYKEDAG` i sykdomstidslinja. Helgedager følger samme regel. Oppholdet er et faktum om personen, mens dagtypen er et faktum per yrkesaktivitet. Vurderingen og avslagsdagen gjelder personen. Opplysningene danner en matrise med én rad per dag og én kolonne per yrkesaktivitet. Den finnes bare som input til hvert grunnlag. Ingen app lagrer den som egen modell.

sp-avslagsdager eier hele regelen. I behovet `Avslagsdager` sender Spleis beregningsperioden, skjæringstidspunktet og én oppføring per yrkesaktivitet, med dagtypene fra sykdomstidslinja og de interne dokument-ID-ene til søknadene. Behovet har ingen behandlings-ID, fordi sp-avslagsdager ikke skal kjenne behandlingene i Spleis. sp-avslagsdager slår opp hver søknad i Spedisjon første gang dokument-ID-en dukker opp. Den lagrer de oppgitte oppholdene med søknaden som kilde, og ID-en til søknaden den korrigerer. Kildefaktaene endres ikke, fordi en korrigert søknad har en ny dokument-ID. Den nyeste søknaden gjelder: oppholdene i en søknad som er korrigert, regnes ikke med.

Perioder som ble ferdig behandlet etter gammel ordning, er ikke med i behovet. Det gjelder vedtak der siste behandling er fattet uten `grunnlagForLøpendeVilkårId`, og AUU-er som et slikt vedtak slutter samme dag som eller etter. Dagene og søknadene i dem blir dermed ikke vurdert når en forlengelse kommer etter at behovet er skrudd på. En revurdering åpner en ny behandling, og da er perioden med igjen og blir vurdert.

## Grunnlaget for løpende vilkår

Svaret på behovet er et grunnlag for løpende vilkår. Det har dagene med oppgitt utlandsopphold, dagene til vurdering, de gjeldende vurderingene, avslagsdagene og avbruddene etter § 8-15, sammen med behovet det bygde på. Et grunnlag endres aldri og lagres som én rad med `jsonb` (CODING_STANDARDS).

Grunnlaget dekker alle løpende vilkår som sp-avslagsdager eier. I dag er det bare oppholdskravet (§ 8-9). Et nytt vilkår får sin egen del i grunnlaget, med egne kilder og egne regler for dager til vurdering, men grunnlaget har fortsatt én ID. Avslagsdagene for alle vilkårene står i samme liste i løsningen, med vilkårskodene per dag. En dag kan dermed avslås etter flere vilkår.

Samme behov og samme gjeldende vurderinger gir samme grunnlag. sp-avslagsdager sammenligner med det siste grunnlaget for personen og beregningsperioden. Er behovet og de gjeldende vurderingene like, svarer den med ID-en til det grunnlaget. Ellers lager den et nytt. En ny vurdering gir altså et nytt grunnlag, og et gammelt grunnlag viser fortsatt dagene som var til vurdering da.

Løsningen gir ID-en til grunnlaget, `grunnlagForLøpendeVilkårId`, og avslagsdagene med vilkårskoder. Spleis lagrer bare `grunnlagForLøpendeVilkårId` på endringen i behandlingen, ikke vurderingene eller utfallet per dag. Løsningen gir ingen varsler. Spesialist legger på RV_SØ_8 ut fra grunnlaget når godkjenningsbehovet kommer (alternativ F i navikt/sas-issues#486). Varselet havner på behandlingene i behandlingspakken som har en dag til vurdering i perioden sin, når yrkesaktiviteten er syk den dagen. Varselet har en generisk tekst.

Når en dag har en gjeldende vurdering, blir den ikke dag til vurdering igjen fordi en ny søknad oppgir opphold samme dag. Sene og korrigerte søknader trenger ingen egen melding fra sp-avslagsdager. Spleis beregner på nytt og sender et nytt behov. `avslagsdager_endret` brukes bare når saksbehandler vurderer dager.

Spleis sender `grunnlagForLøpendeVilkårId` i `godkjenningsbehov`. Spesialist slår opp grunnlaget i sp-avslagsdager selv og stoler ikke på det Speil sender. Så lenge grunnlaget har dager til vurdering til og med tom for perioden, sperrer Spesialist godkjenning og sending til beslutter. Dager etter perioden påvirker ikke utbetalingen eller maksdatoen for den, og sperrer i stedet perioden de hører til. Når saksbehandler har vurdert dagene i en periode, blir RV_SØ_8 liggende, og saksbehandler markerer det som vurdert i Spesialist. Løsningen på behovet `GrunnlagForLøpendeVilkår` gir derfor også de vurderte dagene med oppgitt utlandsopphold, med yrkesaktivitetene de ellers ville vært til vurdering for. Har perioden verken dager til vurdering eller vurderte dager, for eksempel fordi en korrigert søknad har fjernet oppholdet, deaktiverer Spesialist RV_SØ_8. Speil hindrer avkryssing så lenge perioden har dager til vurdering. Spesialist sperrer ikke avkryssingen, fordi sperren på godkjenning hindrer at vedtaket fattes, og sperren på sending til beslutter hindrer at beslutter får en sak som ikke er ferdig vurdert. Dagoversikten i Speil viser dagene i perioden de hører til, med det nyeste grunnlaget i sykefraværstilfellet. Da ser saksbehandler også dagene i AUU-er og i tidligere perioder (ADR 0027). Speil viser varselet som rødt når det samme grunnlaget har dager til vurdering i perioden for yrkesaktiviteten til perioden, også i en AUU. Sperren bruker grunnlaget til perioden selv. Spleis godkjenner perioder i rekkefølge, så den tidligste perioden med dager til vurdering sperres først.

Spleis får ikke dagtypen «Syk utenfor EØS» (ADR 0016). Den finnes bare hos yrkesaktiviteten som oppga oppholdet, og ferie vinner over den. Dermed forsvinner oppholdet hos a1, og a2 og a3 får det aldri. Dagtypen migreres bort fra sykdomstidslinjene.

## Avbrutt arbeidsforhold etter § 8-15

_Denne delen er erstattet av [ADR 0027](0027-saksbehandler-vurderer-avbrudd-etter-8-15.md). sp-avslagsdager teller ikke avbrudd, og RV_SØ_57 innføres ikke. Saksbehandler vurderer § 8-15 og § 8-47._

Et ugyldig opphold utenfor EØS i mer enn 14 dager gjør at arbeidsforholdet anses som midlertidig avbrutt etter § 8-15. sp-avslagsdager teller sammenhengende avslagsdager etter § 8-9 fra skjæringstidspunktet til slutten av beregningsperioden. Helgedager teller. Et hull, for eksempel ferie, bryter rekken. For en arbeidstaker gjelder avbruddet fra den 15. dagen i rekken. For en selvstendig næringsdrivende gjelder det fra den første avslagsdagen. Den regelen står i rundskrivet, ikke i loven, og koden viser til rundskrivet.

Grunnlaget har avbruddene per yrkesaktivitet, og løsningen gir varselet RV_SØ_57 for yrkesaktiviteten. Etter avbruddet skal det vurderes om personen har rett til sykepenger som inaktiv (§ 8-47). Det støtter vi ikke ennå, så saken må kastes ut. Spesialist sperrer godkjenning, og Speil sier at saken må kastes ut. Avbruddet endrer ikke beregningen i Spleis.

Det er ikke avklart om andre grunner til midlertidig avbrudd, for eksempel permisjon, skal telles sammen med avslagsdagene. Øystein Espedal og Jørgen Engesvold avklarer det. Hvilken regel som gjelder for en kombinert arbeidstaker og selvstendig næringsdrivende, og om avbruddet gir nytt skjæringstidspunkt, tar vi når vi støtter kombinerte og inaktive.

Presiseringene om grunnlaget, korrigerte søknader og § 8-15 ble gjort 24. november 2026. Endringen om at Spesialist sperrer sending til beslutter, men ikke avkryssingen av varselet, ble gjort 30. november 2026. Endringen om at løsningen ikke gir varsler, og at Spesialist legger på og deaktiverer RV_SØ_8, ble gjort 8. desember 2026 (navikt/sas-issues#486). Endringen om at dagoversikten bruker det nyeste grunnlaget i sykefraværstilfellet, ble gjort samme dag (navikt/sas-issues#583). Endringen om at RV_SØ_8 bare ligger på periodene med dagene og blir liggende etter vurderingen, ble gjort 9. desember 2026 (navikt/sas-issues#627). Samme dag ble det endret at varselet er rødt i en AUU med dager til vurdering. Samme dag ble sperren avgrenset til dager til og med tom for perioden. Samme dag ble det bestemt at perioder fra gammel ordning ikke er med i behovet, og at varselet ikke lenger havner på perioden i godkjenningsbehovet når ingen behandling i pakken har dagen.

## Vurderte alternativer

- **Endringen lagrer vurderingene og utfallet per dag (ADR 0005).** Da trengs `vurderteDager` også for dager der vilkåret er oppfylt. Det holder heller ikke for sporingen, fordi kildene og dagene til vurdering ikke kommer med.
- **Dagtypen «Syk utenfor EØS» viser hvilke dager som må vurderes (ADR 0016).** Dagtypen gjelder én yrkesaktivitet, så den finner ikke dagene hos de andre yrkesaktivitetene. Spleis må også eie en regel som hører til sp-avslagsdager.
- **Spleis sender dagene som mangler vurdering i `godkjenningsbehov`.** Listen bygger på dagtypen og har samme hull. Med `grunnlagForLøpendeVilkårId` finnes regelen bare i sp-avslagsdager.
- **sp-avslagsdager lytter selv på sendte søknader.** Da må sp-avslagsdager sende `EndretGrunnlagForBeregning` når opphold kommer sent. Spleis vet allerede når en søknad endrer beregningen.
- **Spleis sender sykdomstidslinja når den endres.** Da får Spleis en ny utgående kontrakt, og sp-avslagsdager må holde en kopi av tidslinjene i takt med Spleis.
- **Bare dagtypene fra søknaden avgjør om dagen må vurderes.** Sykdomstidslinja i Spleis har allerede ferie og andre dagtyper per yrkesaktivitet, også etter overstyringer.
- **Løsningen gir datoene for dagene til vurdering.** Da må Spleis bruke regelen eller datoene til noe den ikke eier. Spesialist slår uansett opp grunnlaget.
- **Løsningen gir varslene, og Spleis legger dem på.** Spleis legger varselet bare på perioder som beregnes. Har en yrkesaktivitet bare en AUU i beregningsperioden, forsvinner varselet, avhengig av rekkefølgen periodene behandles i. Spesialist ser hele behandlingspakken når godkjenningsbehovet kommer (navikt/sas-issues#486).
- **Spesialist sperrer også avkryssingen av varselet.** Varselet ligger på vedtaksperioden, mens grunnlaget kommer med godkjenningsbehovet. For medbehandlinger og nye behandlinger uten behov må Spesialist da finne det gjeldende grunnlaget for hele behandlingspakken. Sperren får likevel et hull når vedtaksperioden ennå ikke har fått noe behov. Sperren på godkjenning hindrer uansett at vedtaket fattes.
- **En hendelseslogg per person, som i sp-andre-ytelser (ADR 0007).** Der er hendelsene saksbehandlers egne registreringer. Her er behovet et spørsmål fra Spleis, ikke en endring. For å få hendelser måtte sp-avslagsdager sammenligne hvert behov med forrige tilstand og holde en kopi av tidslinjene. Behovene for flere beregninger kommer i vilkårlig rekkefølge, så en versjon kunne blandet tidslinjer fra to beregninger. Svaret måtte også lagres for at en regelendring ikke skal endre gamle versjoner. Vurderingene og kildene får uansett bare nye rader.
- **Et nytt grunnlag for hvert behov.** Da får hver beregning en ny ID selv om ingenting er endret, og det ser ut som behandlingene bygger på forskjellige grunnlag.
- **Ingen ID når beregningsperioden ikke har noe å vurdere.** Spesialist slipper da å kalle sp-avslagsdager, men vi får to kodestier og mister sporet av at det ikke var noe å vurdere.
- **Ett grunnlag per løpende vilkår.** Navnet blir mer presist, men løsningen får én ID per vilkår. Spleis må lagre ID-ene per vilkår på endringen, og Spesialist må slå opp hvert grunnlag for seg. Kontrakten mot Spleis, Spesialist og Speil brytes da for hvert nytt vilkår.

## Konsekvenser

- Dette erstatter delen av ADR 0005 om at endringen lagrer vurderingene og at løsningen gir `vurderteDager`. Det erstatter hele ADR 0016.
- `grunnlagForLøpendeVilkårId` peker på hele grunnlaget, også når personen ikke har avslagsdager. Behovet heter fortsatt `Avslagsdager`.
- `dagerUtenVurderingAvOppholdskrav` i `godkjenningsbehov` erstattes av `grunnlagForLøpendeVilkårId`.
- Spesialist og Speil henter dagene med oppgitt utlandsopphold, dagene til vurdering, kildene, vurderingene og avbruddene fra sp-avslagsdager med `grunnlagForLøpendeVilkårId` på endringen. Dagoversikten slutter å virke for vurderte dager når sp-avslagsdager er nede.
- Spleis kan ikke se hvilke vurderinger en behandling bygde på, uten å spørre sp-avslagsdager.
- sp-avslagsdager kan ikke svare på behovet når Spedisjon er nede. Behovet blir liggende til neste påminnelse.
- Spleis gir ikke lenger varselet `RV_SØ_8` («Utenlandsopphold oppgitt i perioden i søknaden») ut fra søknaden. Spesialist legger det på ut fra grunnlaget, med en ny tekst.
- `RV_SØ_52` forkaster fortsatt selvstendige søknader med opphold i utlandet. Flex sender periodene med utlandsopphold også for selvstendige, så varselet fjernes i navikt/sas-issues#420.
- Tekstene til RV_SØ_8, RV_SØ_57 og sperren i Speil skrives og godkjennes av Morten Jonassen Netland, Øystein Espedal og Jørgen Engesvold.
