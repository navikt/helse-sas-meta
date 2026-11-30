#!/usr/bin/env sh

cd "$(dirname "$0")/.."

gh api /teams/$(gh api /orgs/navikt/teams/team-sas | jq -r '.id')/repos --paginate \
  | jq --sort-keys -r '{projects: [.[] | select(.archived == false and .name != "helse-sas-meta" and .name != "helsearbeidsgiver-bro-sykepenger" and .name != "vault-iac" and .name != "omrade-helse-etterlevelse-topic") | {(.name | ltrimstr("helse-") | ltrimstr("sykepenger-")):.ssh_url}] | add}' \
  | tee > .meta.yaml

{ cat .gitignore_base; jq -r '.projects | keys[] | "/" + .' .meta.yaml;  } > .gitignore

first_line=$(head -1 settings.gradle)
{
  echo "$first_line"
  echo ""
  jq -r '.projects | keys[]' .meta.yaml | while IFS= read -r dir; do
    if [ -f "$dir/build.gradle" ] || [ -f "$dir/build.gradle.kts" ]; then
      echo "includeBuild \"$dir\""
    fi
  done | sort
} > settings.gradle

