#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/.."

team_id=$(gh api /orgs/navikt/teams/team-sas | jq -r '.id')
repos=$(gh api "/teams/$team_id/repos" --paginate)

printf '%s' "$repos" \
  | jq --sort-keys -r '{projects: [.[] | select(.archived == false and .name != "helse-sas-meta" and .name != "helsearbeidsgiver-bro-sykepenger" and .name != "vault-iac" and .name != "omrade-helse-etterlevelse-topic") | {(.name | ltrimstr("helse-") | ltrimstr("sykepenger-")):.ssh_url}] | add}' \
  > .meta.yaml

{
  printf '%s\n' .idea '*.swp' .pull-state .ignored
  jq -r '.projects | keys[] | "/" + .' .meta.yaml
} > .gitignore
