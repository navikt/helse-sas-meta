---
status: akseptert
---

# Beskrivende navn fremfor morsomme navn

**Forfattere:** Svein Elgstøen (@navelgen) og deltakerne på Teknisk prat 20. oktober 2026

Alt nytt Team SAS lager, får et beskrivende navn som sier hvilket subdomene eller ansvar det har, for eksempel sp-forsikring, sp-sykepengegrunnlag og sp-medlemskap. Det gjelder repoer, apper, databaser, topics og biblioteker. Vi legger ikke egen innsats i å omdøpe eksisterende systemer. Produkter beholder navnene sine.

## Kontekst

Systemene våre har tradisjonelt fått morsomme navn vi har funnet på, som Spinnvill, Spesialist og Spekemat. Konvensjonen var at navnet skulle bygge på et virkelig ord som begynner på «sp», for sykepenger. Det gjorde navnene morsomme, men ikke nyttige. Navnet sier ikke hva systemet gjør. Spinnvill gjør avviksvurdering, Spesialist er backend-for-frontend for Speil, og Spekemat lager elementene til den visuelle periodehistorikken. Hver gang noen møter et slikt navn, må de lære eller huske hva det betyr. Den kognitive lasten er ikke verdt det.

Et morsomt navn setter heller ingen grense for hva systemet skal gjøre. Mange av systemene har fått tilfeldige eller svært tekniske og smale grenser. Det har gitt oss et virvar av avhengigheter mellom systemene og ansvar som er delt mellom flere av dem.

Fremover går vi over til en arkitektur med domenetjenester etter prinsippene i domenedrevet design. En domenetjeneste har ansvaret for ett subdomene og får naturlig navnet på det.

## Beslutning

- Nye systemer og komponenter får beskrivende navn. Navnet sier hvilket subdomene eller ansvar systemet har.
- Vi legger ikke egen innsats i å omdøpe eksisterende systemer. Finner vi det hensiktsmessig og har tid til det, kan vi omdøpe et system.
- Navnene innenfor samme system skal henge sammen.
- Produkter beholder navnene sine. Produktet vårt er Speil. Det er også riktig å kalle Spillerom et produkt, selv om det ikke skal i produksjon. Støtteverktøy får beskrivende navn.

## Vurderte alternativer

- **Fortsette med morsomme navn.** Da beholder vi den kognitive lasten, og navnene hjelper oss ikke når vi skal avgjøre hvor et ansvar hører hjemme. Det er nettopp de uklare grensene vi vil bort fra når vi lager domenetjenester.
- **Omdøpe alt til beskrivende navn.** Vi har ikke kapasitet til det nå. Mange systemer har en etablert database, og så vidt vi vet støttes det ikke å omdøpe en database. Siden navnene innenfor et system skal henge sammen, kan vi da heller ikke omdøpe resten av systemet. Mange gamle systemer har dessuten grenser som ikke passer med et subdomene. Gir vi dem beskrivende navn, kan vi blande dem sammen med de nye domenetjenestene som tar over ansvaret.

## Konsekvenser

- Navnet viser hvilket ansvar systemet har, og blir et argument når vi diskuterer grensene mellom systemene.
- Navnene på domenetjenestene er de samme som domenebegrepene. Når vi beskriver hvordan domenet oppfører seg, beskriver vi samtidig hvordan systemene oppfører seg.
- Gamle og nye navn vil leve side om side lenge. Vi har ikke diskutert hvordan vi skal finne ut hvilket ansvar et system med et gammelt navn har.
