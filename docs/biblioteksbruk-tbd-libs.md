# Bruk av bibliotekene i tbd-libs

Generert av `just biblioteksbruk` 30.11.2026. Ikke rediger for hånd.

Maven-group: `com.github.navikt.tbd-libs`. Modulnavn er stien i metarepoet, med `:` som skilletegn.
Interne avhengigheter mellom modulene i tbd-libs er tatt med i egen tabell.

## Bibliotek til modul

| Bibliotek | Antall moduler | Moduler |
| --- | --- | --- |
| rapids-and-rivers-test | 49 | dataprodukter:forstegangsbehandling, libs:outbox, risk-mock, sp-andre-ytelser:opprydding-dev, sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:opprydding-dev, sp-avslagsdager:sp-avslagsdager, sp-forsikring:opprydding-dev, sp-forsikring:sp-forsikring, sp-rettighetskategori:opprydding-dev, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:opprydding-dev, sp-sykepengegrunnlag:sp-sykepengegrunnlag, spaghet, spammer, spare, sparkel-norg, spedisjon:spedisjon-async, spedisjon:spedisjon-opprydding-dev, speed:async, spekemat:slakter, spenn:spenn-avstemming, spenn:spenn-mq, spenn:spenn-opprydding-dev, spenn:spenn-selve, spenn:spenn-simulering, spennende, spesidaler:async, spesidaler:opprydding-dev, spetakkel, spill-av-im, spinnvill:spinnvill-app, spleis-testdata, spock:opprydding-dev, spock:spock, spoiler, spokelse, spoogle:spoogle-backend, spoogle:spoogle-opprydding-dev, sporbar, sporing, spotlight, spre:gosys, spre:oppgaver, spre:styringsinfo, spre:subsumsjon, spre:sykmeldt, spregulering, vedtaksfeed |
| azure-token-client-default | 33 | sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, spaghet, spanner:backend, spapi, sparkel-norg, sparkelapper:aap, sparkelapper:aareg, sparkelapper:arbeidsgiver, sparkelapper:dagpenger, sparkelapper:dokumenter, sparkelapper:egenansatt, sparkelapper:gosys, sparkelapper:inntekt, sparkelapper:institusjonsopphold, sparkelapper:medlemskap, sparkelapper:personinfo, sparkelapper:representasjon, sparkelapper:sputnik, spedisjon:spedisjon-async, speed:api, speed:async, spekemat:slakter, spenn:spenn-simulering, spenn:spenn-simulering-api, spennende, spesidaler:async, spleis-testdata, sporbar, spre:gosys, spre:styringsinfo, vedtaksfeed |
| postgres-testdatabaser | 21 | dataprodukter:forstegangsbehandling, spaghet, spammer, spare, spedisjon:spedisjon-async, spedisjon:spedisjon-opprydding-dev, spedisjon:spedisjon-selve, spekemat:foredler, spenn:spenn-avstemming, spenn:spenn-opprydding-dev, spenn:spenn-selve, spennende, spesidaler:api, spesidaler:opprydding-dev, spetakkel, spill-av-im, sporing, spre:gosys, spre:oppgaver, spre:styringsinfo, spregulering |
| retry | 21 | sp-forsikring:sp-forsikring, spaghet, spammer, spapi, sparkelapper:aap, sparkelapper:arbeidsgiver, sparkelapper:dagpenger, sparkelapper:gosys, sparkelapper:inntekt, sparkelapper:medlemskap, sparkelapper:personinfo, sparkelapper:sputnik, spedisjon:spedisjon-async, spekemat:slakter, spenn:spenn-simulering, spennende, sporbar, sporhund, spre:gosys, spre:styringsinfo, vedtaksfeed |
| naisful-app | 14 | spapi, sparkelapper:sykepengeperioder-mock, sparkiv-subsumsjon, sparsom:api, spedisjon:spedisjon-selve, speed:api, spekemat:foredler, spenn:spenn-simulering-api, spesidaler:api, spleis-testdata, spokelse, sporhund, sporing, vedtaksfeed |
| speed-client | 13 | spaghet, spanner:backend, sparkel-norg, sparkelapper:gosys, sparkelapper:personinfo, spedisjon:spedisjon-async, speed:async, spennende, spleis-testdata, sporbar, spre:gosys, spre:styringsinfo, vedtaksfeed |
| person-pseudo-id | 12 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-medlemskap:sp-medlemskap, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving, spaghet, spammer, spanner:backend, spesialist:clients:spesialist-client-personpseudoid, spoiler, sporhund |
| populasjonstilgangskontroll-provider-api | 11 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-forsikring:sp-forsikring, sp-medlemskap:sp-medlemskap, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving, spesialist:spesialist-api, spesialist:spesialist-application, spokelse, sporhund |
| access-token-provider-texas | 10 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-forsikring:sp-forsikring, sp-medlemskap:sp-medlemskap, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving, spesialist:clients:spesialist-client-entra-id, spokelse, sporhund |
| populasjonstilgangskontroll-provider-tilgangsmaskinen | 10 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-forsikring:sp-forsikring, sp-medlemskap:sp-medlemskap, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving, spesialist:clients:spesialist-client-tilgangsmaskinen, spokelse, sporhund |
| mock-http-client | 9 | sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, speed:api, speed:async, spekemat:slakter, spenn:spenn-simulering, spenn:spenn-simulering-api, spesidaler:async |
| naisful-test-app | 9 | spapi, spedisjon:spedisjon-selve, speed:api, spekemat:foredler, spenn:spenn-simulering-api, spesidaler:api, spleis-testdata, spokelse, vedtaksfeed |
| spedisjon-client | 6 | sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, spaghet, sparkelapper:arbeidsgiver, sporbar |
| access-token-provider-api | 4 | sp-forsikring:sp-forsikring, spesialist:spesialist-application, spokelse, sporhund |
| signed-jwt-issuer-test | 4 | spapi, spesidaler:api, spokelse, vedtaksfeed |
| naisful-postgres | 3 | libs:postgres, sp-medlemskap:sp-medlemskap, spedisjon:spedisjon-selve |
| kafka | 2 | sparkiv-subsumsjon, sporhund |
| jackson | 1 | risk-mock |
| kafka-test | 1 | vedtaksfeed |
| minimal-soap-client | 1 | spenn:spenn-simulering-api |
| rapids-and-rivers-api | 1 | libs:outbox |
| signed-jwt | 1 | spoken |
| sql-dsl | 1 | spesidaler:api |

## Modul til bibliotek

| Modul | Biblioteker |
| --- | --- |
| dataprodukter:forstegangsbehandling | postgres-testdatabaser, rapids-and-rivers-test |
| libs:outbox | rapids-and-rivers-api, rapids-and-rivers-test |
| libs:postgres | naisful-postgres |
| risk-mock | jackson, rapids-and-rivers-test |
| sp-andre-ytelser:opprydding-dev | rapids-and-rivers-test |
| sp-andre-ytelser:sp-andre-ytelser | access-token-provider-texas, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test |
| sp-avslagsdager:opprydding-dev | rapids-and-rivers-test |
| sp-avslagsdager:sp-avslagsdager | access-token-provider-texas, azure-token-client-default, mock-http-client, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test, spedisjon-client |
| sp-forsikring:opprydding-dev | rapids-and-rivers-test |
| sp-forsikring:sp-forsikring | access-token-provider-api, access-token-provider-texas, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test, retry |
| sp-medlemskap:sp-medlemskap | access-token-provider-texas, naisful-postgres, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen |
| sp-rettighetskategori:opprydding-dev | rapids-and-rivers-test |
| sp-rettighetskategori:sp-rettighetskategori | access-token-provider-texas, azure-token-client-default, mock-http-client, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test, spedisjon-client |
| sp-sykepengegrunnlag:opprydding-dev | rapids-and-rivers-test |
| sp-sykepengegrunnlag:sp-sykepengegrunnlag | access-token-provider-texas, azure-token-client-default, mock-http-client, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test, spedisjon-client |
| sp-vilkarsproving:sp-vilkarsproving | access-token-provider-texas, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen |
| spaghet | azure-token-client-default, person-pseudo-id, postgres-testdatabaser, rapids-and-rivers-test, retry, spedisjon-client, speed-client |
| spammer | person-pseudo-id, postgres-testdatabaser, rapids-and-rivers-test, retry |
| spanner:backend | azure-token-client-default, person-pseudo-id, speed-client |
| spapi | azure-token-client-default, naisful-app, naisful-test-app, retry, signed-jwt-issuer-test |
| spare | postgres-testdatabaser, rapids-and-rivers-test |
| sparkel-norg | azure-token-client-default, rapids-and-rivers-test, speed-client |
| sparkelapper:aap | azure-token-client-default, retry |
| sparkelapper:aareg | azure-token-client-default |
| sparkelapper:arbeidsgiver | azure-token-client-default, retry, spedisjon-client |
| sparkelapper:dagpenger | azure-token-client-default, retry |
| sparkelapper:dokumenter | azure-token-client-default |
| sparkelapper:egenansatt | azure-token-client-default |
| sparkelapper:gosys | azure-token-client-default, retry, speed-client |
| sparkelapper:inntekt | azure-token-client-default, retry |
| sparkelapper:institusjonsopphold | azure-token-client-default |
| sparkelapper:medlemskap | azure-token-client-default, retry |
| sparkelapper:personinfo | azure-token-client-default, retry, speed-client |
| sparkelapper:representasjon | azure-token-client-default |
| sparkelapper:sputnik | azure-token-client-default, retry |
| sparkelapper:sykepengeperioder-mock | naisful-app |
| sparkiv-subsumsjon | kafka, naisful-app |
| sparsom:api | naisful-app |
| spedisjon:spedisjon-async | azure-token-client-default, postgres-testdatabaser, rapids-and-rivers-test, retry, speed-client |
| spedisjon:spedisjon-opprydding-dev | postgres-testdatabaser, rapids-and-rivers-test |
| spedisjon:spedisjon-selve | naisful-app, naisful-postgres, naisful-test-app, postgres-testdatabaser |
| speed:api | azure-token-client-default, mock-http-client, naisful-app, naisful-test-app |
| speed:async | azure-token-client-default, mock-http-client, rapids-and-rivers-test, speed-client |
| spekemat:foredler | naisful-app, naisful-test-app, postgres-testdatabaser |
| spekemat:slakter | azure-token-client-default, mock-http-client, rapids-and-rivers-test, retry |
| spenn:spenn-avstemming | postgres-testdatabaser, rapids-and-rivers-test |
| spenn:spenn-mq | rapids-and-rivers-test |
| spenn:spenn-opprydding-dev | postgres-testdatabaser, rapids-and-rivers-test |
| spenn:spenn-selve | postgres-testdatabaser, rapids-and-rivers-test |
| spenn:spenn-simulering | azure-token-client-default, mock-http-client, rapids-and-rivers-test, retry |
| spenn:spenn-simulering-api | azure-token-client-default, minimal-soap-client, mock-http-client, naisful-app, naisful-test-app |
| spennende | azure-token-client-default, postgres-testdatabaser, rapids-and-rivers-test, retry, speed-client |
| spesialist:clients:spesialist-client-entra-id | access-token-provider-texas |
| spesialist:clients:spesialist-client-personpseudoid | person-pseudo-id |
| spesialist:clients:spesialist-client-tilgangsmaskinen | populasjonstilgangskontroll-provider-tilgangsmaskinen |
| spesialist:spesialist-api | populasjonstilgangskontroll-provider-api |
| spesialist:spesialist-application | access-token-provider-api, populasjonstilgangskontroll-provider-api |
| spesidaler:api | naisful-app, naisful-test-app, postgres-testdatabaser, signed-jwt-issuer-test, sql-dsl |
| spesidaler:async | azure-token-client-default, mock-http-client, rapids-and-rivers-test |
| spesidaler:opprydding-dev | postgres-testdatabaser, rapids-and-rivers-test |
| spetakkel | postgres-testdatabaser, rapids-and-rivers-test |
| spill-av-im | postgres-testdatabaser, rapids-and-rivers-test |
| spinnvill:spinnvill-app | rapids-and-rivers-test |
| spleis-testdata | azure-token-client-default, naisful-app, naisful-test-app, rapids-and-rivers-test, speed-client |
| spock:opprydding-dev | rapids-and-rivers-test |
| spock:spock | rapids-and-rivers-test |
| spoiler | person-pseudo-id, rapids-and-rivers-test |
| spokelse | access-token-provider-api, access-token-provider-texas, naisful-app, naisful-test-app, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, rapids-and-rivers-test, signed-jwt-issuer-test |
| spoken | signed-jwt |
| spoogle:spoogle-backend | rapids-and-rivers-test |
| spoogle:spoogle-opprydding-dev | rapids-and-rivers-test |
| sporbar | azure-token-client-default, rapids-and-rivers-test, retry, spedisjon-client, speed-client |
| sporhund | access-token-provider-api, access-token-provider-texas, kafka, naisful-app, person-pseudo-id, populasjonstilgangskontroll-provider-api, populasjonstilgangskontroll-provider-tilgangsmaskinen, retry |
| sporing | naisful-app, postgres-testdatabaser, rapids-and-rivers-test |
| spotlight | rapids-and-rivers-test |
| spre:gosys | azure-token-client-default, postgres-testdatabaser, rapids-and-rivers-test, retry, speed-client |
| spre:oppgaver | postgres-testdatabaser, rapids-and-rivers-test |
| spre:styringsinfo | azure-token-client-default, postgres-testdatabaser, rapids-and-rivers-test, retry, speed-client |
| spre:subsumsjon | rapids-and-rivers-test |
| spre:sykmeldt | rapids-and-rivers-test |
| spregulering | postgres-testdatabaser, rapids-and-rivers-test |
| vedtaksfeed | azure-token-client-default, kafka-test, naisful-app, naisful-test-app, rapids-and-rivers-test, retry, signed-jwt-issuer-test, speed-client |

## Interne avhengigheter i tbd-libs

| Modul | Avhenger av |
| --- | --- |
| access-token-provider-texas | access-token-provider-api (implementation), jackson (implementation), mock-http-client (testImplementation), retry (implementation) |
| azure-token-client | mock-http-client (testImplementation), result-object (api), signed-jwt (api) |
| azure-token-client-default | azure-token-client (api) |
| kafka | kafka-test (testImplementation) |
| naisful-test-app | naisful-app (api) |
| populasjonstilgangskontroll-provider-tilgangsmaskinen | access-token-provider-api (api), access-token-provider-texas (implementation), jackson (implementation), mock-http-client (testImplementation), populasjonstilgangskontroll-provider-api (api), retry (implementation) |
| rapids-and-rivers | kafka (api), kafka-test (testImplementation), rapids-and-rivers-api (api), rapids-and-rivers-test (testImplementation) |
| rapids-and-rivers-test | rapids-and-rivers-api (api) |
| spedisjon-client | azure-token-client (api), mock-http-client (testImplementation) |
| speed-client | azure-token-client (api), mock-http-client (testImplementation), result-object (api) |
| sql-dsl | postgres-testdatabaser (testImplementation) |

## Moduler uten eksterne brukere

Brukes bare av andre moduler i tbd-libs: azure-token-client, result-object.

Ingen treff verken i andre komponenter eller internt i tbd-libs: rapids-and-rivers, test.
