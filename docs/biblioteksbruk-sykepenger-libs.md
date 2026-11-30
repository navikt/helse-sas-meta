# Bruk av bibliotekene i sykepenger-libs

Generert av `just biblioteksbruk` 30.11.2026. Ikke rediger for hånd.

Maven-group: `no.nav.sykepenger.libs`. Modulnavn er stien i metarepoet, med `:` som skilletegn.
Interne avhengigheter mellom modulene i sykepenger-libs er tatt med i egen tabell.

## Bibliotek til modul

| Bibliotek | Antall moduler | Moduler |
| --- | --- | --- |
| logging | 27 | behovsakkumulator, sp-andre-ytelser:opprydding-dev, sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:opprydding-dev, sp-avslagsdager:sp-avslagsdager, sp-forsikring:opprydding-dev, sp-forsikring:sp-forsikring, sp-medlemskap:opprydding-dev, sp-medlemskap:sp-medlemskap, sp-rettighetskategori:opprydding-dev, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:opprydding-dev, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:opprydding-dev, sp-vilkarsproving:sp-vilkarsproving, spaghet, sparkel-norg, sparsom:api, sparsom:opprydding, sparsom:sparsom, spedisjon:spedisjon-async, spedisjon:spedisjon-opprydding-dev, spedisjon:spedisjon-selve, spock:opprydding-dev, spock:spock, spokelse, spout |
| postgres | 11 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:opprydding-dev, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:opprydding-dev, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving, spock:opprydding-dev, spock:spock, spoiler, spokelse |
| testing | 8 | sp-andre-ytelser:opprydding-dev, sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:opprydding-dev, sp-avslagsdager:sp-avslagsdager, sp-forsikring:sp-forsikring, sp-sykepengegrunnlag:opprydding-dev, sp-sykepengegrunnlag:sp-sykepengegrunnlag, spokelse |
| ktor-auth | 5 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag, sp-vilkarsproving:sp-vilkarsproving |
| leader-election | 4 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-vilkarsproving:sp-vilkarsproving |
| outbox | 4 | sp-andre-ytelser:sp-andre-ytelser, sp-avslagsdager:sp-avslagsdager, sp-rettighetskategori:sp-rettighetskategori, sp-vilkarsproving:sp-vilkarsproving |
| kafka-test | 2 | sp-rettighetskategori:sp-rettighetskategori, sp-sykepengegrunnlag:sp-sykepengegrunnlag |
| ktor-openapi | 1 | sp-sykepengegrunnlag:sp-sykepengegrunnlag |

## Modul til bibliotek

| Modul | Biblioteker |
| --- | --- |
| behovsakkumulator | logging |
| sp-andre-ytelser:opprydding-dev | logging, testing |
| sp-andre-ytelser:sp-andre-ytelser | ktor-auth, leader-election, logging, outbox, postgres, testing |
| sp-avslagsdager:opprydding-dev | logging, testing |
| sp-avslagsdager:sp-avslagsdager | ktor-auth, leader-election, logging, outbox, postgres, testing |
| sp-forsikring:opprydding-dev | logging |
| sp-forsikring:sp-forsikring | logging, testing |
| sp-medlemskap:opprydding-dev | logging |
| sp-medlemskap:sp-medlemskap | logging |
| sp-rettighetskategori:opprydding-dev | logging, postgres |
| sp-rettighetskategori:sp-rettighetskategori | kafka-test, ktor-auth, leader-election, logging, outbox, postgres |
| sp-sykepengegrunnlag:opprydding-dev | logging, postgres, testing |
| sp-sykepengegrunnlag:sp-sykepengegrunnlag | kafka-test, ktor-auth, ktor-openapi, logging, postgres, testing |
| sp-vilkarsproving:opprydding-dev | logging |
| sp-vilkarsproving:sp-vilkarsproving | ktor-auth, leader-election, logging, outbox, postgres |
| spaghet | logging |
| sparkel-norg | logging |
| sparsom:api | logging |
| sparsom:opprydding | logging |
| sparsom:sparsom | logging |
| spedisjon:spedisjon-async | logging |
| spedisjon:spedisjon-opprydding-dev | logging |
| spedisjon:spedisjon-selve | logging |
| spock:opprydding-dev | logging, postgres |
| spock:spock | logging, postgres |
| spoiler | postgres |
| spokelse | logging, postgres, testing |
| spout | logging |

## Interne avhengigheter i sykepenger-libs

| Modul | Avhenger av |
| --- | --- |

## Moduler uten eksterne brukere

Ingen moduler brukes utelukkende internt.

Alle publiserte moduler har minst én bruker.
