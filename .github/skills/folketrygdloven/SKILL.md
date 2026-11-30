---
name: folketrygdloven
description: "Slå opp lovteksten og rundskrivet til folketrygdloven kapittel 8 (sykepenger) som ligger i sas-meta. Bruk når noen viser til en paragraf som § 8-2, 8-2, §8-2, ftrl 8-2 eller 8-12 andre ledd, nevner folketrygdloven, ftrl, kapittel 8 eller rundskrivet, eller spør hva sykepengereglene sier, for eksempel om opptjening, arbeidsgiverperiode, sykepengegrunnlag eller maksdato."
---

# Folketrygdloven kapittel 8 og rundskrivet

Svar på spørsmål om sykepengeregler ut fra kildene i repoet, ikke ut fra hukommelsen. Stiene er relative til roten av sas-meta. Hvis du står i et underrepo, finner du filene i sas-meta.

| Kilde | Fil | Paragrafoverskrift |
|---|---|---|
| Lovteksten | `docs/folketrygdloven-kap8.md` (ca. 50 KB) | `#### § 8-2. Opptjeningstid` |
| Rundskrivet R08-00 | `docs/folketrygdloven-kap8-rundskriv.md` (ca. 900 KB) | `### § 8-2 Opptjeningstid`, med ledd og punktum som underoverskrifter |

## Slik slår du opp en paragraf

1. Gjør om henvisningen til formen `§ 8-<nr>`. `8-2`, `§8-2` og `ftrl 8-2` blir `§ 8-2`.
2. Søk i begge filene med grep og linjenumre etter `^#{3,4} § 8-2\b`. `\b` holder `§ 8-20` til `§ 8-29` utenfor. Bokstavparagrafer skrives ulikt i filene (`§ 8-7 a` i loven, `§ 8-7a` i rundskrivet), så søk etter `^#{3,4} § 8-7 ?a\b`. Rundskrivet har også treff på underoverskrifter som `§ 8-2 første ledd`.
3. Les paragrafen med `view_range`, fra overskriften fram til neste overskrift på samme nivå. Det er `####` i loven og `###` i rundskrivet. Les aldri hele rundskrivet. Er paragrafen lang i rundskrivet, som § 8-4 med over tusen linjer, leser du først overskriftene i området og deretter avsnittene som gjelder spørsmålet.
4. Følg kryssreferanser til andre paragrafer i kapittel 8 på samme måte.

Har spørsmålet ingen paragraf, finner du den ved å søke etter fagordet i overskriftene i lovteksten. Den generelle delen av rundskrivet, kapittel 2 «Oversikt over reglene i kapittel 8 om sykepenger», viser hvilke paragrafer som hører sammen.

## Slik svarer du

- Vis til paragraf og ledd, og til overskriften i rundskrivet du bygger på.
- Hold lov og rundskriv fra hverandre. Loven er bindende. Rundskrivet er Navs tolkning av loven. Skriv «loven sier …» og «rundskrivet tolker dette slik …».
- Paragrafer utenfor kapittel 8, for eksempel § 22-13, § 1-8 eller kapittel 21, finnes ikke i repoet. Si at teksten ikke finnes lokalt, og vis til lovdata.no.
- Rundskrivet er en lokal kopi med datoen «Sist endret» øverst. Nevn datoen når svaret bygger på et avsnitt som nylig er endret, for eksempel merket «Tilføyd 5/26». Begge filene er konvertert av KI. Ved tvil om ordlyden gjelder originalen på lovdata.no.

## Hvordan vi modellerer reglene

Skal du vite hvordan teamet modellerer en paragraf, og ikke bare hva den sier, kan du lese disse filene:

- `docs/abstraksjoner-kap8.md`: abstraksjonene vi bruker for å modellere reglene i kapittel 8
- `docs/rekkefolge-kap8.md`: rekkefølgen abstraksjonene må vurderes i
- `docs/funksjonskart-kap8.md`: hvilke abstraksjoner som trengs for funksjonene som mangler før Infotrygd kan erstattes
