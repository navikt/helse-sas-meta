#!/usr/bin/env bash
#
# Genererer oversikt over hvilke moduler i metarepoet som bruker hvilke
# biblioteker fra bibliotekprosjektene våre.
#
# Kjør med `just biblioteksbruk`, eller direkte fra hvor som helst: scripts/generer-biblioteksbruk.sh
# Resultat: biblioteksbruk-<bibliotekprosjekt>.md i docs-mappa.
#
# Kilder som skannes:
#   1. direkte koordinater (group:artifact) i build.gradle[.kts]
#   2. aliaser deklarert i gradle/libs.versions.toml, sporet til modulen
#      som bruker libs-accessoren
#   3. aliaser deklarert programmatisk i settings.gradle.kts
#      (library("alias", "group", "artifact"))
#   4. interne project(":modul")-avhengigheter i selve bibliotekprosjektet

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# katalog|bibliotekprosjekt|maven-group
PROSJEKTER=(
    "tbd-libs|tbd-libs|com.github.navikt.tbd-libs"
    "libs|sykepenger-libs|no.nav.sykepenger.libs"
)

# Søker gjennom treet bare én gang. Hvert søk tar omtrent et sekund.
GRADLE_FILER="$(find . -type d \( -name build -o -name .git -o -name node_modules \) -prune -o \
    -type f \( -name 'build.gradle.kts' -o -name 'build.gradle' \
    -o -name 'settings.gradle.kts' -o -name 'settings.gradle' -o -name 'libs.versions.toml' \) -print 2>/dev/null || true)"

# Skriver linjer på formen: type<TAB>modul<TAB>artefakt<TAB>konfigurasjon
#
# Alt gjøres i ett awk-kall. Aliasdeklarasjonene i versjonskataloger og settings-filer må leses før
# build-filene, så de sendes inn først.
samle_bruk() {
    local prosjekt="$1" group="$2"
    local deklarasjonsfiler=() buildfiler=() fil

    while IFS= read -r fil; do
        case "$fil" in
            */libs.versions.toml | */settings.gradle.kts | */settings.gradle) deklarasjonsfiler+=("$fil") ;;
            *) buildfiler+=("$fil") ;;
        esac
    done <<< "$GRADLE_FILER"

    awk -v prosjekt="$prosjekt" -v group="$group" '
        function escape_regex(s,    ut, i, c) {
            ut = ""
            for (i = 1; i <= length(s); i++) {
                c = substr(s, i, 1)
                if (index(".[]*^$()+?{}|\\", c)) ut = ut "\\"
                ut = ut c
            }
            return ut
        }
        # ./spenn/spenn-mq/build.gradle.kts -> spenn:spenn-mq
        function modulnavn(sti) {
            sub(/^\.\//, "", sti)
            if (sti !~ /\//) return "."
            sub(/\/[^\/]*$/, "", sti)
            gsub(/\//, ":", sti)
            return sti
        }
        function repo_for(sti) {
            sub(/^\.\//, "", sti)
            sub(/\/.*/, "", sti)
            return sti
        }
        # Konfigurasjonen (api, implementation, testImplementation ...) linja bruker.
        function konfigurasjon(linje,    k) {
            if (!match(linje, /^[[:space:]]*[A-Za-z]+[[:space:]]*\(/)) return "-"
            k = substr(linje, 1, RLENGTH - 1)
            gsub(/[^A-Za-z]/, "", k)
            return k
        }
        function ut(type, modul, artefakt, konf) {
            printf "%s\t%s\t%s\t%s\n", type, modul, artefakt, konf
        }
        BEGIN {
            g = escape_regex(group)
            direkte_re = g "[\":, ]+[a-z0-9-]+"
            katalog_re = "^[A-Za-z0-9_.-]+[[:space:]]*=.*" g "[\":][a-z0-9-]+"
            settings_re = "library\\(\"[A-Za-z0-9_.-]+\",[[:space:]]*\"" g "\",[[:space:]]*\"[a-z0-9-]+\""
            antall = 0
        }
        FNR == 1 {
            repo = repo_for(FILENAME)
            modul = modulnavn(FILENAME)
            er_deklarasjon = FILENAME ~ /(libs\.versions\.toml|settings\.gradle(\.kts)?)$/
            i_prosjektet = index(FILENAME, "./" prosjekt "/") == 1
        }

        # 2. og 3. Aliaser i versjonskatalog eller settings.gradle.kts, deklarert utenfor bibliotekprosjektet
        er_deklarasjon {
            if (i_prosjektet) next
            alias = ""
            if (FILENAME ~ /libs\.versions\.toml$/ && match($0, katalog_re)) {
                alias = $0; sub(/[[:space:]]*=.*/, "", alias)
                # Siste forekomst av group, som det grådige .* i den gamle sed-varianten
                rest = $0
                while (match(rest, g "[\":]+[a-z0-9-]+")) { treff = substr(rest, RSTART, RLENGTH); rest = substr(rest, RSTART + 1) }
                artefakt = treff; sub(/.*[\":]/, "", artefakt)
            } else if (FILENAME !~ /libs\.versions\.toml$/ && match($0, settings_re)) {
                treff = substr($0, RSTART, RLENGTH)
                split(treff, deler, "\"")
                alias = deler[2]; artefakt = deler[6]
            }
            if (alias != "") {
                accessor = "libs." alias
                gsub(/[_-]/, ".", accessor)
                antall++
                dekl_repo[antall] = repo; dekl_accessor[antall] = accessor; dekl_artefakt[antall] = artefakt
            }
            next
        }

        # 4. Interne avhengigheter i bibliotekprosjektet
        i_prosjektet {
            if (!index($0, "project(\":")) next
            rest = $0; artefakt = ""
            while (match(rest, /project\(":?[A-Za-z0-9:_-]+"\)/)) {
                artefakt = substr(rest, RSTART, RLENGTH); rest = substr(rest, RSTART + RLENGTH)
            }
            if (artefakt != "") {
                sub(/^project\("/, "", artefakt); sub(/"\)$/, "", artefakt)
                n = split(artefakt, deler, ":")
                if (deler[n] != "") ut("intern", modul, deler[n], konfigurasjon($0))
            }
            next
        }

        # 1. Direkte koordinater utenfor bibliotekprosjektet
        {
            rest = $0
            while (match(rest, direkte_re)) {
                artefakt = substr(rest, RSTART, RLENGTH); rest = substr(rest, RSTART + RLENGTH)
                sub(/.*[\":, ]/, "", artefakt)
                ut("ekstern", modul, artefakt, konfigurasjon($0))
            }
        }

        # 2. og 3. Bruk av aliasene gjennom libs-accessoren, i samme repo som deklarasjonen
        {
            for (i = 1; i <= antall; i++) {
                if (dekl_repo[i] != repo) continue
                rest = $0
                while ((p = index(rest, dekl_accessor[i])) > 0) {
                    neste = substr(rest, p + length(dekl_accessor[i]), 1)
                    if (neste == "" || neste !~ /[A-Za-z0-9_.]/) { ut("ekstern", modul, dekl_artefakt[i], konfigurasjon($0)); break }
                    rest = substr(rest, p + 1)
                }
            }
        }
    ' "${deklarasjonsfiler[@]}" "${buildfiler[@]}"
}

# Modulene bibliotekprosjektet publiserer, hentet fra include(...) i settings.gradle.kts
publiserte_moduler() {
    local prosjekt="$1"
    sed -nE '/^include\(/,/^\)/p' "$prosjekt/settings.gradle.kts" |
        grep -Eo '"[A-Za-z0-9:_-]+"' | tr -d '"' | sort -u
}

skriv_rapport() {
    local prosjekt="$1" group="$2" bruksfil="$3" utfil="$4" navn="$5"

    {
        printf '# Bruk av bibliotekene i %s\n\n' "$navn"
        printf 'Generert av `just biblioteksbruk` %s. Ikke rediger for hånd.\n\n' "$(date '+%d.%m.%Y')"
        printf 'Maven-group: `%s`. Modulnavn er stien i metarepoet, med `:` som skilletegn.\n' "$group"
        printf 'Interne avhengigheter mellom modulene i %s er tatt med i egen tabell.\n\n' "$navn"

        printf '## Bibliotek til modul\n\n'
        printf '| Bibliotek | Antall moduler | Moduler |\n| --- | --- | --- |\n'
        awk -F'\t' '$1 == "ekstern" { print $3 "\t" $2 }' "$bruksfil" | sort -u |
            awk -F'\t' '{ m[$1] = m[$1] ", " $2; n[$1]++ }
                        END { for (a in m) { sub(/^, /, "", m[a]); printf "%d\t| %s | %d | %s |\n", n[a], a, n[a], m[a] } }' |
            sort -k1,1nr -k2,2 | cut -f2-

        printf '\n## Modul til bibliotek\n\n'
        printf '| Modul | Biblioteker |\n| --- | --- |\n'
        awk -F'\t' '$1 == "ekstern" { print $2 "\t" $3 }' "$bruksfil" | sort -u |
            awk -F'\t' '{ b[$1] = b[$1] ", " $2 }
                        END { for (m in b) { sub(/^, /, "", b[m]); printf "| %s | %s |\n", m, b[m] } }' |
            sort

        printf '\n## Interne avhengigheter i %s\n\n' "$navn"
        printf '| Modul | Avhenger av |\n| --- | --- |\n'
        awk -F'\t' -v p="$prosjekt" '$1 == "intern" { sub("^" p ":", "", $2); print $2 "\t" $3 " (" $4 ")" }' "$bruksfil" | sort -u |
            awk -F'\t' '{ b[$1] = b[$1] ", " $2 }
                        END { for (m in b) { sub(/^, /, "", b[m]); printf "| %s | %s |\n", m, b[m] } }' |
            sort

        printf '\n## Moduler uten eksterne brukere\n\n'
        local bare_internt helt_ubrukte
        bare_internt="$(comm -12 \
            <(comm -23 <(publiserte_moduler "$prosjekt") <(awk -F'\t' '$1 == "ekstern" { print $3 }' "$bruksfil" | sort -u)) \
            <(awk -F'\t' '$1 == "intern" { print $3 }' "$bruksfil" | sort -u) | paste -sd, - | sed 's/,/, /g')"
        helt_ubrukte="$(comm -23 <(publiserte_moduler "$prosjekt") \
            <(awk -F'\t' '{ print $3 }' "$bruksfil" | sort -u) | paste -sd, - | sed 's/,/, /g')"

        if [ -n "$bare_internt" ]; then
            printf 'Brukes bare av andre moduler i %s: %s.\n\n' "$navn" "$bare_internt"
        else
            printf 'Ingen moduler brukes utelukkende internt.\n\n'
        fi
        if [ -n "$helt_ubrukte" ]; then
            printf 'Ingen treff verken i andre komponenter eller internt i %s: %s.\n' "$navn" "$helt_ubrukte"
        else
            printf 'Alle publiserte moduler har minst én bruker.\n'
        fi
    } > "$utfil"
}

for oppsett in "${PROSJEKTER[@]}"; do
    prosjekt="${oppsett%%|*}"
    navn="$(printf '%s' "$oppsett" | cut -d'|' -f2)"
    group="${oppsett##*|}"

    if [ ! -d "$prosjekt" ]; then
        printf 'Hopper over %s: katalogen finnes ikke i metarepoet.\n' "$prosjekt" >&2
        continue
    fi

    bruksfil="$(mktemp)"
    trap 'rm -f "$bruksfil"' EXIT

    samle_bruk "$prosjekt" "$group" | sort -u > "$bruksfil"
    skriv_rapport "$prosjekt" "$group" "$bruksfil" "docs/biblioteksbruk-$navn.md" "$navn"
    printf 'Skrev biblioteksbruk-%s.md (%s treff)\n' "$navn" "$(wc -l < "$bruksfil" | tr -d ' ')"

    rm -f "$bruksfil"
    trap - EXIT
done
