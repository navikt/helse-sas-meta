---
status: akseptert
---

# sp-andre-ytelser lagrer saksbehandlers endringer som hendelser per yrkesaktivitet

**Forfattere:** Svein Elgstøen (@navelgen), Trine Linderud (@trinelinderud)

Graderte andre ytelser er resultatet av det saksbehandler gjør i Speil. Saksbehandler fyller ut et skjema for noen datoer med en ytelsesfordeling og en begrunnelse, trykker «Endre», gjentar det for andre datoer og trykker til slutt «Lagre alle endringer». Vi lar aggregatet i sp-andre-ytelser modellere nøyaktig det: én hendelse per lagring, med listen av endringer slik saksbehandler skrev dem. Tilstanden per dag utleder vi fra hendelsene. Vi vil bruke den samme formen for andre opplysninger saksbehandler legger inn for en eller flere dager.

## Slik er det i dag

`GraderteAndreYtelser` er ett aggregat per person og yrkesaktivitet, og det er hendelsesbasert. Hver lagring blir én `GraderteAndreYtelserEvent` med en UUIDv7 som `versjon`. Hendelsen har en liste med dager. Hver dag har ytelsesfordelingen, `fra`-verdiene, begrunnelsen og vurderingen etter § 8-13 andre ledd (ADR 0013). Den gjeldende tilstanden er den siste dagen per dato når hendelsene spilles av i rekkefølge. Spleis lagrer versjonen på endringen (ADR 0007), og Speil henter eldre tilstander med den.

```mermaid
classDiagram
    namespace GraderteAndreYtelserAggregat {
        class GraderteAndreYtelser {
            <<aggregatrot>>
            id: GraderteAndreYtelserId
            versjon: UUID
            dager: List~GraderteAndreYtelserDag~
        }
        class GraderteAndreYtelserId {
            <<verdiobjekt>>
            identitetsnummer: Identitetsnummer
            yrkesaktivitet: Yrkesaktivitetstype
            organisasjonsnummer: String?
        }
        class GraderteAndreYtelserEvent {
            versjon: UUID
            tidspunkt: Instant
            utførtAvSaksbehandlerIdent: NavIdent
        }
        class GraderteAndreYtelserEndretDag {
            dato: LocalDate
            andreYtelserGrader: Map~Type, Grad~
            sykdomsgrad: Grad
            arbeidsgrad: Grad
            sykdomsgradFørFordeling: Grad
            begrunnelse: String
            fraAndreYtelserGrader: Map~Type, Grad~?
            fraSykdomsgrad: Grad?
            fraArbeidsgrad: Grad?
            fraSykdomsgradFørFordeling: Grad?
        }
        class Vurdering {
            <<verdiobjekt>>
            vilkårskode: Vilkårskode
            lovreferanse: Lovreferanse
            vurdertTidspunkt: Instant
        }
    }
    GraderteAndreYtelser "1" *-- "1" GraderteAndreYtelserId : id
    GraderteAndreYtelser "1" *-- "1..*" GraderteAndreYtelserEvent : events
    GraderteAndreYtelserEvent "1" *-- "1..*" GraderteAndreYtelserEndretDag : dager
    GraderteAndreYtelserEndretDag "1" *-- "0..1" Vurdering : vurdering
```

Modellen har tre svakheter:

- Hendelsen lagrer dager, ikke endringer. Speil sender det saksbehandler fylte ut, men sp-andre-ytelser deler det opp i dager. Visningen for historikkinnslaget må slå sammen dagene igjen etter innhold for å gjenskape endringene.
- Begrunnelsen og vurderingen gjentas på hver dag, selv om de hører til endringen.
- Versjonssjekken holder ikke ved samtidige lagringer. sp-andre-ytelser leser den gjeldende versjonen og sammenligner, men ingen lås eller unik constraint knytter en ny hendelse til den forrige. To samtidige lagringer med samme versjon kan begge gå gjennom.

## Beslutning

Aggregatet er fortsatt `GraderteAndreYtelser`, ett per person og yrkesaktivitet. En lagring gjelder alltid én yrkesaktivitet, og API-et skal ikke kunne ta imot en lagring for flere.

- **Hendelsen er lagringen.** `SaksbehandlerEndretGraderteAndreYtelserEvent` har `sekvensnummer`, `versjonId`, `handlingId`, tidspunktet, saksbehandleren og en liste med endringer. Aggregatet avviser en hendelse der to endringer har samme dato.
- **En endring er det saksbehandler fylte ut før hen trykket «Endre».** Den har datoene, en ytelsesfordeling og en begrunnelse. En endring uten ytelsesfordeling fjerner ytelsene for datoene. Endringen har ingen ID og ingen referanse til den den erstatter, fordi hendelsene har historikken.
- **Aggregatet er tilstanden.** `dager` er et kart fra dato til ytelsesfordeling, bygd ved å spille av hendelsene. Hver endring legger ytelsesfordelingen sin på datoene sine, og en endring uten ytelsesfordeling tar datoene ut av kartet. Kartet gir høyst én gyldig ytelsesfordeling per dag i hver versjon. En dag der ytelsene er fjernet, ser ut som en dag som aldri er endret. Begrunnelsen for en dag kommer fra den nyeste hendelsen som omfatter datoen.
- **Versjonen er et sekvensnummer.** `sekvensnummer` øker med nøyaktig én per hendelse, og `versjon` på aggregatet er sekvensnummeret til den siste hendelsen som er spilt av. En unik constraint på person, yrkesaktivitet og sekvensnummer stopper to samtidige lagringer som bygger på samme versjon.
- **`GraderteAndreYtelserVersjonId` er ID-en utad.** Den er et verdiobjekt med en UUID, og aggregatet lager den sammen med sekvensnummeret. Løsningen på `GraderteAndreYtelserForBeregning` har versjon-ID-en til den gjeldende versjonen. Spleis lagrer den som `graderteAndreYtelserId`, og Speil slår opp eldre versjoner med den, slik som med `versjon` i dag.
- **`handlingId` er ID-en til saksbehandlerhandlingen.** sp-andre-ytelser sender én `saksbehandlerhandling` per lagring (ADR 0026). Visningen for historikkinnslaget er endringene i hendelsen med `handlingId`, uten sammenslåing.
- **Vurderingen etter § 8-13 andre ledd og `fra`-verdiene lagres ikke.** Begge følger av ytelsesfordelingen og hendelsen. Det erstatter den delen av ADR 0013 som lagrer vurderingen på hver dag.

```mermaid
classDiagram
    namespace GraderteAndreYtelserAggregat {
        class GraderteAndreYtelser {
            <<aggregatrot>>
            id: GraderteAndreYtelserId
            versjon: Long
            versjonId: GraderteAndreYtelserVersjonId
            dager: Map~LocalDate, Ytelsesfordeling~
            vedVersjon(versjonId) GraderteAndreYtelser
        }
        class GraderteAndreYtelserVersjonId {
            <<verdiobjekt>>
            verdi: UUID
        }
        class GraderteAndreYtelserId {
            <<verdiobjekt>>
            identitetsnummer: Identitetsnummer
            yrkesaktivitet: Yrkesaktivitetstype
            organisasjonsnummer: String?
        }
        class SaksbehandlerEndretGraderteAndreYtelserEvent {
            sekvensnummer: Long
            versjonId: GraderteAndreYtelserVersjonId
            handlingId: UUID
            tidspunkt: Instant
            utførtAvSaksbehandlerIdent: NavIdent
            endringer: List~Endring~
        }
        class Endring {
            datoer: Set~LocalDate~
            ytelsesfordeling: Ytelsesfordeling?
            begrunnelse: String
        }
        class Ytelsesfordeling {
            <<verdiobjekt>>
            andreYtelserGrader: Map~Type, Grad~
            sykdomsgrad: Grad
            arbeidsgrad: Grad
            sykdomsgradFørFordeling: Grad
        }
    }
    GraderteAndreYtelser "1" *-- "1" GraderteAndreYtelserId : id
    SaksbehandlerEndretGraderteAndreYtelserEvent "1" *-- "1" GraderteAndreYtelserVersjonId : versjonId
    GraderteAndreYtelser "1" *-- "1..*" SaksbehandlerEndretGraderteAndreYtelserEvent : events
    SaksbehandlerEndretGraderteAndreYtelserEvent "1" *-- "1..*" Endring : endringer
    GraderteAndreYtelser "1" o-- "*" Ytelsesfordeling : dager
    Endring "1" *-- "0..1" Ytelsesfordeling : ytelsesfordeling
```

## Vurderte alternativer

### Ett aggregat per person, yrkesaktivitet og dato

Hver dag har sin egen strøm av hendelser, og hver hendelse har dagens nye ytelsesfordeling og `handlingId` til lagringen. Lagringen blir et eget aggregat, `Saksbehandlerhandling`, med endringene, begrunnelsene og sporingen. Modellen gir høyst én ytelsesfordeling per dag gjennom ID-en, historikken per dag uten filtrering, og konflikter bare for dagene som faktisk endres.

```mermaid
classDiagram
    namespace DagAggregat {
        class GraderteAndreYtelserForDag {
            <<aggregatrot>>
            id: DagId
            versjon: Long
            ytelsesfordeling: Ytelsesfordeling?
            vedVersjon(versjon) GraderteAndreYtelserForDag
        }
        class DagId {
            <<verdiobjekt>>
            identitetsnummer: Identitetsnummer
            yrkesaktivitet: Yrkesaktivitetstype
            organisasjonsnummer: String?
            dato: LocalDate
        }
        class GraderteAndreYtelserForDagEvent {
            sekvensnummer: Long
            handlingId: UUID
            ytelsesfordeling: Ytelsesfordeling?
        }
    }
    namespace SaksbehandlerhandlingAggregat {
        class Saksbehandlerhandling {
            <<aggregatrot>>
            handlingId: UUID
            tidspunkt: Instant
            utførtAvSaksbehandlerIdent: NavIdent
            endringer: List~Endring~
        }
        class Endring {
            datoer: Set~LocalDate~
            ytelsesfordeling: Ytelsesfordeling?
            begrunnelse: String
        }
    }
    class Ytelsesfordeling {
        <<verdiobjekt>>
        andreYtelserGrader: Map~Type, Grad~
        sykdomsgrad: Grad
        arbeidsgrad: Grad
        sykdomsgradFørFordeling: Grad
    }
    GraderteAndreYtelserForDag "1" *-- "1" DagId : id
    GraderteAndreYtelserForDag "1" *-- "1..*" GraderteAndreYtelserForDagEvent : events
    GraderteAndreYtelserForDag "1" o-- "0..1" Ytelsesfordeling : ytelsesfordeling
    GraderteAndreYtelserForDagEvent "*" ..> "1" Saksbehandlerhandling : handlingId
    GraderteAndreYtelserForDagEvent "1" *-- "0..1" Ytelsesfordeling : ytelsesfordeling
    Saksbehandlerhandling "1" *-- "1..*" Endring : endringer
    Endring "1" *-- "0..1" Ytelsesfordeling : ytelsesfordeling
```

Vi valgte den bort av disse grunnene:

- Én lagring endrer ett dagaggregat per dato pluss saksbehandlerhandlingen. Det er transaksjonen, ikke et aggregat, som sørger for at dagene stemmer med lagringen. Aggregatgrensen er trukket mindre enn det saksbehandler gjør.
- Ytelsesfordelingen står både i saksbehandlerhandlingen og i hendelsen for hver dag.
- Det finnes ingen versjon for hele tilstanden. Spleis må få en referanse per dag, et øyeblikksbilde eller et felles sekvensnummer som vannmerke. Speil må hente eldre tilstander på en ny måte. ADR 0007 valgte bort kilde per dag fordi én løsning bytter ut hele perioden.
- Dagaggregatet har ingen regler utover det ID-en sikrer.

### Behold dager i hendelsen og legg bare til sekvensnummer

Det fikser samtidighetsfeilen, men hendelsen viser fortsatt ikke hva saksbehandler gjorde, og begrunnelsen gjentas på hver dag.

## Konsekvenser

- Konflikten er grov. To saksbehandlere som endrer ulike dager for samme yrkesaktivitet, får 409. Det skjer sjelden, fordi saken er tildelt én saksbehandler.
- Hele strømmen lastes for hver lagring og hvert behov. En strøm gjelder én person og én yrkesaktivitet, så den er liten.
- Hendelsene i `data_json` migreres fra dager til endringer, slik at koden bare leser én form. Dagens UUID-`versjon` blir både `versjonId` og `handlingId` på de migrerte hendelsene, fordi Spleis har den som versjon og Spesialist har den som handling. Nye hendelser får to ulike UUID-er. Spleis og Speil trenger ingen endring.
- Speil sender endringer i stedet for dager når saksbehandler lagrer. Specen i navikt/sas-issues#103 må oppdateres.
- Løsningen til Spleis må ta med yrkesaktiviteten og versjon-ID-en også når ingen dager i perioden har ytelser. I dag filtrerer `GraderteAndreYtelserBehovRiver` bort yrkesaktiviteter uten dager, og da mister Spleis versjonen som fjernet ytelsene.
- ADR 0013 er delvis erstattet: vurderingen lagres ikke lenger på dagen.
