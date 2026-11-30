---
status: akseptert
---

# Spleis sender arbeidsgiverperioden og ventetiden som egne felt

**Forfattere:** Christian Skovborg Gule (@chsko)

Speil gjettet arbeidsgiverperioden i perioder som ikke var beregnet, fordi Spleis bare sendte den som dagtyper i utbetalingstidslinjen. Gjettingen talte dager med samme skjæringstidspunkt og bommet når arbeidsgiverperioden lå i en tidligere periode med et annet skjæringstidspunkt. Nå sender Spleis `arbeidsgiverperiode` og `ventetid` som egne felt på både beregnede og uberegnede perioder. Spesialist sender dem videre, og Speil leser dem i stedet for å gjette. Arbeidsgiverperioden og ventetiden hører til sykefraværet, ikke til utbetalingen.

Feltene kommer fra samme liste i Spleis (`dagerUtenNavAnsvar`), og yrkesaktiviteten avgjør hvilket felt som får verdi: arbeidstakere får arbeidsgiverperiode, selvstendig næringsdrivende får ventetid, og frilansere og arbeidsledige får ingen av dem. De to utelukker hverandre. Spleis holder regelen, ikke typene i kontrakten.

## Vurderte alternativer

- **Spleis legger arbeidsgiverperiodedager inn i utbetalingstidslinjen for uberegnede perioder.** Speil kunne lest dagtypen som før, men da får en periode uten beregning kunstige utbetalingsdager. Det blander sykefraværet med utbetalingen.
- **Ett felt med type, `dagerUtenNavAnsvar: { type, perioder }`.** Navnet er Spleis sitt og forteller ikke saksbehandleren noe. Listen har også dagene Nav overtar betalingen for, så navnet blir misvisende i Speil.
- **To lister: dager uten Nav-ansvar og dager Nav overtar.** Spleis har ingen egen dagtype for dager Nav overtar. En overstyring til «Syk (Nav)» blir en sykedag pluss en markering, og Spleis lager `SYKEDAG_NAV` i sykdomstidslinjen selv. To lister ville krevd at vi skrev om overstyringsflyten.

## Konsekvenser

- Overstyringsreglene i Speil bygger på `erAGP` og `erVentetid` og følger nå Spleis også i uberegnede perioder. Frilansere og arbeidsledige får ikke lenger en gjettet arbeidsgiverperiode.
- Dagene Nav overtar betalingen for ligger i `arbeidsgiverperiode` og vises fortsatt som «Syk (Nav)».
- Feltene er nullable, så Spesialist tåler Spleis på det gamle formatet. Speil har ingen reserve og forutsetter at Spleis og Spesialist er rullet ut først. Vi ruller ut Spleis, så Spesialist, så Speil.
