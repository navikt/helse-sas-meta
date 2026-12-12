# Instruksjoner for sas-meta

Alle repoer som nevnes i specer, tickets og ADR-er, er sjekket ut i `./<repo>` under sas-meta. Les dem der.

## Issuenumre

Repoene i `.meta.yaml`, både sas-meta og app-repoene, bruker `navikt/sas-issues` som issue-tracker. Skriv issuenumrene våre alltid som `navikt/sas-issues#481`: i svar til brukeren, i commit-meldinger og i PR-er. Når du gjengir, siterer eller oppsummerer issuer, gjør du om hver `#481` fra issueteksten til `navikt/sas-issues#481`.

Issuer i andre repoer lenker du som vanlig, for eksempel `navikt/nais#123`.

## Folketrygdloven kapittel 8

Lovteksten og rundskrivet til kapittel 8 ligger i `docs/`. Når noen viser til en paragraf som § 8-2 eller 8-2, eller spør hva sykepengereglene sier, skal du slå opp i kildene etter [skillen for folketrygdloven](.github/skills/folketrygdloven/SKILL.md) før du svarer.

## Logging

Når du skriver, endrer eller gjennomgår kode som bruker `sykepenger-libs/logging`, les og følg [skillen for sykepenger-logging](.github/skills/sykepenger-logging/SKILL.md).

## Språk i domenedokumentasjon

Skriv `GLOSSARY.md`, ADR-er i `docs/adr/` og specer og tickets i `navikt/sas-issues` på norsk bokmål. Følg klarspråk-prinsippene.

## Commits

Følg [gitmoji-commit](.github/skills/gitmoji-commit/SKILL.md) når du skriver commit-meldinger, committer eller squasher commits.

Push aldri. Brukeren pusher selv, og du skal heller ikke foreslå å pushe.

## Lærdom

Skriv lærdom som skal gjelde senere økter, inn i repoet: konvensjoner i `AGENTS.md` eller en skill, domenekunnskap i `GLOSSARY.md` eller en ADR. Copilot-minne er skrudd av for sas-meta, så bruk aldri `store_memory` eller `vote_memory`.

## Team

`docs/agents/team.json` har navn, GitHub-brukernavn og e-post for folk i teamet. Bruk den når du skal navngi deltakere, forfattere av ADR-er eller medforfattere av commits. Se `docs/agents/team.md`.

## Skills fra mattpocock/skills

Disse skillene er hentet fra [mattpocock/skills](https://github.com/mattpocock/skills) og er i bruk i sas-meta. De startes eksplisitt av brukeren:

- [grill-with-docs](.github/skills/grill-with-docs/SKILL.md): grundig utspørring av en plan eller et design som samtidig oppdaterer `GLOSSARY.md` og ADR-er. Starter med [tverrfaglig-oppstart](.github/skills/tverrfaglig-oppstart/SKILL.md), bruker [grilling](.github/skills/grilling/SKILL.md) og [domain-modeling](.github/skills/domain-modeling/SKILL.md), og avslutter med [after-grilling](.github/skills/after-grilling/SKILL.md). De to sjekkpunktene er våre egne.
- [to-spec](.github/skills/to-spec/SKILL.md): gjør samtalen om til en spec. Specen blir et issue i [`navikt/sas-issues`](https://github.com/navikt/sas-issues/issues) med labelene `spec-issue` og `epic:<spec>`.
- [to-tickets](.github/skills/to-tickets/SKILL.md): deler en plan, en spec eller samtalen opp i vertikale tickets med avhengigheter. Hver ticket blir et eget issue i [`navikt/sas-issues`](https://github.com/navikt/sas-issues/issues) med labelene `spec-ticket` og `epic:<spec>`, og et sub-issue av specen.
- [implement](.github/skills/implement/SKILL.md): implementerer en spec eller en ticket fra `navikt/sas-issues` i app-repoet ticketen gjelder. Bruker [tdd](.github/skills/tdd/SKILL.md) og avslutter med [code-review](.github/skills/code-review/SKILL.md).
- [code-review](.github/skills/code-review/SKILL.md): gjennomgår endringene i et app-repo siden et fast punkt, både mot kodestandardene og mot specen eller ticketen. Kan også startes av agenten når du ber om en gjennomgang.
- [retro](.github/skills/retro/SKILL.md): retrospektiv etter en økt. Foreslår forbedringer i agentens miljø, for eksempel navigasjon, automatiske sjekker og kodestandarder. Bruker [writing-for-agents](.github/skills/writing-for-agents/SKILL.md).

[tdd](.github/skills/tdd/SKILL.md), [codebase-design](.github/skills/codebase-design/SKILL.md) og [writing-for-agents](.github/skills/writing-for-agents/SKILL.md) er også hentet derfra. De brukes av skillene over, og agenten kan starte dem selv.

## Agent skills

### Issue tracker

Specer og tickets er GitHub-issues i `navikt/sas-issues`, som er eneste kilde til innhold, status og avhengigheter. En spec har labelene `spec-issue` og `epic:<spec-slug>`, og ticketene fra den har `spec-ticket` og `epic:<spec-slug>` og er sub-issues av specen. Se `docs/agents/issue-tracker.md`, og [Issuenumre](#issuenumre) for hvordan du skriver issuenumre.

### Faser

Når du snakker om fasene i en epic, bruk både nummer og navn, for eksempel «fase 2 (Verifisering)». Hvis specen ikke gir fasene navn, bruker du bare nummeret. Navnene står i seksjonen `## Faser` i specen.

### Domain docs

Single-context: én `GLOSSARY.md` og `docs/adr/` på rota av sas-meta. Se `docs/agents/domain.md`.
