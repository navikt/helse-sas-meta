#!/usr/bin/env bash
#
# Kjører de raske sjekkene i pnpm-prosjektene i repoene som er sjekket ut i sas-meta.
# Nyttig etter en oppgradering av pnpm, Node eller andre felles avhengigheter.
#
# For hvert prosjekt (en mappe med pnpm-lock.yaml, i repoet eller i en undermappe som frontend/):
#   1. pnpm install --frozen-lockfile
#   2. pnpm run tsc (eller typecheck), lint og test, for de skriptene prosjektet har
#
# build kjøres ikke. Den trenger miljøoppsett som bare CI har, for eksempel env-filer,
# og CI bygger uansett før deploy.
#
# pnpm-versjonen hentes fra packageManager i package.json og kjøres med npx fra rota av sas-meta.
# Da stopper ikke devEngines.packageManager med onFail: error kjøringen.
# Node-versjonen hentes fra engines.node og kjøres med mise, hvis mise finnes.
#
# Bruk (fra hvor som helst):
#   scripts/sjekk-pnpm-prosjekter.sh              # alle pnpm-prosjektene
#   scripts/sjekk-pnpm-prosjekter.sh speil web    # bare prosjektene i disse repoene
#
# Hvert steg vises som ✓ eller ✗. Ved feil vises slutten av utskriften fra steget,
# og hele utskriften fra alle stegene lagres i $TMPDIR/check-pnpm.log.
#
# Krever et token for npm.pkg.github.com i ~/.npmrc, for @navikt-pakkene.

set -uo pipefail

cd "$(dirname "$0")/.."

prosjekter=()
while IFS= read -r lockfil; do
  dir=$(dirname "${lockfil#./}")
  repo="${dir%%/*}"
  if [[ $# -gt 0 ]] && ! printf '%s\n' "$@" | grep -qx "$repo"; then
    continue
  fi
  prosjekter+=("$dir")
done < <(find . -mindepth 2 -maxdepth 3 -name pnpm-lock.yaml -not -path '*/node_modules/*' | sort)

if [[ ${#prosjekter[@]} -eq 0 ]]; then
  echo "Fant ingen pnpm-prosjekter." >&2
  exit 1
fi

felt() {
  node -e "const p=require('./$1/package.json'); const v=$2; if (v) console.log(v)"
}

tmp="${TMPDIR:-/tmp}"
logg="${tmp%/}/check-pnpm.log"
: > "$logg"
steglogg=$(mktemp)
trap 'rm -f "$steglogg"' EXIT

# Kjører ett steg og viser bare ✓ eller ✗. Ved feil vises slutten av utskriften.
# All utskrift, også stderr, havner i $logg.
steg() {
  local navn="$1"; shift
  printf '  %-10s ' "$navn"
  { echo; echo "----- $dir: $navn -----"; } >> "$logg"
  if "$@" > "$steglogg" 2>&1; then
    cat "$steglogg" >> "$logg"
    echo "✓"
  else
    cat "$steglogg" >> "$logg"
    echo "✗"
    if [[ -t 1 ]]; then
      tail -n 30 "$steglogg" | sed 's/^/      │ /'
    else
      tail -n 30 "$steglogg" | sed -E $'s/\x1b\\[[0-9;]*m//g; s/^/      │ /'
    fi
    return 1
  fi
}

resultat=()
feilet=0
for dir in "${prosjekter[@]}"; do
  pnpm_versjon=$(felt "$dir" "(p.packageManager||'').match(/^pnpm@([^+]+)/)?.[1]")
  node_versjon=$(felt "$dir" "(p.engines?.node||'').match(/\d+/)?.[0]")
  pnpm=(npx -y "pnpm@${pnpm_versjon:-latest}" -C "$dir")
  if [[ -n "$node_versjon" ]] && command -v mise >/dev/null; then
    pnpm=(mise exec "node@$node_versjon" -- "${pnpm[@]}")
  fi

  echo
  echo "$dir (pnpm ${pnpm_versjon:-latest}, node ${node_versjon:-lokal})"

  feil=()
  if steg install "${pnpm[@]}" install --frozen-lockfile; then
    for skript in tsc typecheck lint test; do
      [[ -n "$(felt "$dir" "p.scripts?.['$skript']")" ]] || continue
      steg "$skript" "${pnpm[@]}" run "$skript" || feil+=("$skript")
    done
  else
    feil+=(install)
  fi

  if [[ ${#feil[@]} -eq 0 ]]; then
    status="✅"
  else
    status="❌"
    feilet=1
  fi
  resultat+=("$status $dir${feil[*]:+: ${feil[*]}}")
done

echo
echo "Oppsummering"
printf '  %s\n' "${resultat[@]}"
echo
echo "Hele loggen: $logg"
exit $feilet
