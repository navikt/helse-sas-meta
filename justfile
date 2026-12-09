# installer just med `brew install just`

meta_project := file_name(justfile_directory())

[private]
default:
    @just --list --unsorted

# puller alle repoene, også metarepoet, og viser commitene som kom inn fra origin
[group('Git')]
pull:
    @meta --parallel exec -- sh -c 'forrige=$(git rev-parse HEAD) && git pull -q --all --rebase --autostash && git --no-pager log --oneline "$forrige..@{u}"'

# puller alle repoene, også metarepoet, uten utskrift, bortsett fra hvilke som feilet
[group('Git')]
pull-quiet:
    @meta -s --parallel exec git pull --all --rebase --autostash

# viser upushede commits repo for repo og spør om hvert repo skal pushes
[group('Git')]
prepush-review:
    @meta --sequential --exclude . exec -- sh -c ' \
        [ -n "$(git log --oneline "@{u}..HEAD" 2>/dev/null)" ] || exit 0; \
        git --no-pager show --oneline "@{u}..HEAD"; \
        printf "Pushe? (y/N) "; read -r a; \
        if [ "$a" = "y" ]; then git push || echo "Push feilet"; fi \
        '

# viser upushede commits i alle repoene, også metarepoet
[group('Git')]
list-unpushed-commits:
    @meta --parallel exec -- sh -c 'git --no-pager log --oneline "@{u}..HEAD" 2>/dev/null || true'

# viser koden i upushede commits i alle repoene, også metarepoet, eller bare i repoene du nevner (. er metarepoet)
[group('Git')]
show-unpushed-commits *repoer:
    @meta {{ if repoer == "" { "" } else { "--include " + replace(replace_regex(repoer, '/\S*', ''), " ", ",") } }} --sequential exec -- sh -c 'git --no-pager log --patch --stat "@{u}..HEAD" 2>/dev/null || true'

# viser ucommitede filer (staged, unstaged og untracked) i alle repoene, også metarepoet
[group('Git')]
list-uncommitted-changes:
    @meta --parallel exec git status --short

# viser både upushede commits og ucommitede filer i alle repoene, også metarepoet
[group('Git')]
list-changes:
    @meta --parallel exec -- sh -c ' \
        commits=$(git --no-pager log --oneline "@{u}..HEAD" 2>/dev/null); \
        status=$(git status --short); \
        [ -z "$commits" ] || printf "Upushede commits:\n%s\n" "$commits"; \
        [ -z "$status" ] || printf "Endringer:\n%s\n" "$status"; \
        true \
        '

# pusher alle repoene, også metarepoet, uten å spørre (se prepush-review)
[group('Git')]
push:
    @meta exec git push

# forkaster unstaged endringer i trackede filer i alle repoene (git checkout .)
[group('Git')]
regret:
    @meta --exclude . exec git checkout .

# sletter untracked filer i alle repoene (git clean -f)
[group('Git')]
clean:
    @meta --exclude . exec git clean -f

# viser åpne PR-er i alle repoene
[group('Pull requests')]
list-prs:
    @meta --parallel --exclude . exec gh pr list \
        --json number,title,createdAt \
        --jq '.[] | "#\(.number) \(.title) (\(.createdAt[0:10]))"'

# viser PR-er opprettet det siste døgnet i alle repoene
[group('Pull requests')]
list-prs-opprettet-i-dag:
    @meta --parallel --exclude . exec gh pr list \
        --search "created:>$(date -v-1d +%F)" \
        --json number,title \
        --jq '.[] | "#\(.number) \(.title)"'

# henter repoene til team-sas fra GitHub og oppdaterer .meta.yaml, .gitignore og settings.gradle
[group('Verktøy')]
oppdater-metaoppsett:
    @{{ justfile_directory() }}/scripts/oppdater-metaoppsett.sh

# viser GitHub-beskrivelsen til alle repoene
[group('Verktøy')]
describe:
    @meta --parallel --exclude . exec gh repo view --json description -q .description

# bygger alle Gradle-prosjektene, ett om gangen
[group('Verktøy')]
build:
    @meta --exclude . exec -- sh -c 'if test -f ./gradlew; then ./gradlew -q build; fi'

# installerer og kjører tsc, lint og test i alle pnpm-prosjektene, eller bare dem i repoene du nevner
[group('Verktøy')]
check-pnpm *repoer:
    @{{ justfile_directory() }}/scripts/sjekk-pnpm-prosjekter.sh {{ repoer }}

# lager oversikten over hvem som bruker hvilke biblioteker fra libs og tbd-libs på nytt, i docs/biblioteksbruk-*.md
[group('Verktøy')]
biblioteksbruk:
    @{{ justfile_directory() }}/scripts/generer-biblioteksbruk.sh

# finner linjer i git-historikken som ligner fødselsnumre (11 sifre), også i metarepoet
[group('Verktøy')]
finnfnr:
    @meta --parallel exec -- sh -c "git log -p | grep -E '\b[0-9]{11}\b' || true"

# setter opp alt for IntelliJ i alle repoene: SQL-kodehjelp og datakilder, navnekonvensjoner og norsk ordbok
[group('beta: Eirik eksperimenterer')]
idea *repoer: (idea-sql repoer) (idea-navnekonvensjoner repoer) (idea-ordbok repoer)

# setter opp SQL-kodehjelp i IntelliJ fra Flyway-migreringene og datakilder mot dev og prod i alle repoene
[group('beta: Eirik eksperimenterer')]
idea-sql *repoer:
    @node {{ justfile_directory() }}/scripts/idea-oppsett/index.mjs sql {{ repoer }}

# setter navnekonvensjoner for Kotlin i IntelliJ som tillater æøå, i alle Gradle-repoene
[group('beta: Eirik eksperimenterer')]
idea-navnekonvensjoner *repoer:
    @node {{ justfile_directory() }}/scripts/idea-oppsett/index.mjs navnekonvensjoner {{ repoer }}

# legger til en norsk ordbok i stavekontrollen i IntelliJ, i alle repoene
[group('beta: Eirik eksperimenterer')]
idea-ordbok *repoer:
    @node {{ justfile_directory() }}/scripts/idea-oppsett/index.mjs ordbok {{ repoer }}

# starter nais cloudsql proxy mot databasen til <app> i <miljø> (dev eller prod, standard er dev) på porten IntelliJ-datakilden bruker
[group('beta: Eirik eksperimenterer')]
[positional-arguments]
db app miljo='dev' *flagg:
    @node {{ justfile_directory() }}/scripts/idea-oppsett/index.mjs proxy "$@"
