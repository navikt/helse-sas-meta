import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
    databasekilder,
    erMigreringsmappe,
    finnApper,
    iFlywayRekkefølge,
    lesManifest,
    lesXml,
    oppdaterDataSources,
    oppdaterDdlKilder,
    oppdaterInspeksjonsprofil,
    oppdaterRegister,
    oppdaterSqlDialekter,
    oppdaterStavekontroll,
    proxyArgumenter,
    skrivXml,
    uuid5,
    velgDdl,
} from './index.mjs'

test('uuid5 gir samme id som Pythons uuid.uuid5 med NAMESPACE_URL', () => {
    assert.equal(uuid5('sas-meta/spaghet/src/main/resources/db/migration'), '2db65c1d-b9ac-5a3d-a8e0-da88a22003cd')
})

test('migreringer sorteres etter Flyway-versjon og ikke alfabetisk', () => {
    const filer = ['V10__c.sql', 'V2__b.sql', 'R__visning.sql', 'V1.1__a2.sql', 'V1__a.sql', 'notat.sql']
    assert.deepEqual(iFlywayRekkefølge(filer), ['V1__a.sql', 'V1.1__a2.sql', 'V2__b.sql', 'V10__c.sql', 'R__visning.sql'])
})

test('migreringsmapper finnes under src/main/resources, også i en undermappe, men ikke under src/test', () => {
    assert.equal(erMigreringsmappe('src/main/resources/db/migration'), true)
    assert.equal(erMigreringsmappe('spenn-selve/src/main/resources/db/migration'), true)
    assert.equal(erMigreringsmappe('src/main/resources/forsikring-replika-testdata/db/migrations'), true)
    assert.equal(erMigreringsmappe('src/test/resources/db/migration'), false)
    assert.equal(erMigreringsmappe('src/main/kotlin/db/migration'), false)
})

test('XML leses og skrives uten å endre innholdet', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project version="4">
  <component name="SqlResolveMappings">
    <file url="PROJECT" scope="{&quot;node&quot;:1}" />
  </component>
  <component name="dataSourceStorageLocal">
    <data-source name="a" uuid="1">
      <identifier-quote-string>&quot;</identifier-quote-string>
      <user-name>ola@nav.no</user-name>
    </data-source>
  </component>
</project>`
    assert.equal(skrivXml(lesXml(xml)), xml)
})

test('DDL-kildene byttes ut, mens andre kilder og eksisterende dialekter blir stående', () => {
    const dokument = lesXml(`<project version="4">
  <component name="SqlDataSourceStorage">
    <option name="dataSources">
      <list>
        <State><option name="id" value="gammel" /><option name="name" value="x (Flyway)" /></State>
        <State><option name="id" value="egen" /><option name="name" value="min egen" /></State>
      </list>
    </option>
  </component>
</project>`)
    const ddl = [{ id: 'ny', navn: 'spenn-selve (Flyway)', modul: 'spenn-selve', urler: ['file://a.sql'], kobling: 'file://$PROJECT_DIR$/spenn-selve' }]
    const gamle = oppdaterDdlKilder(dokument, ddl)
    assert.deepEqual([...gamle], ['gammel'])
    assert.match(skrivXml(dokument), /min egen[\s\S]*spenn-selve \(Flyway\)/)
    assert.doesNotMatch(skrivXml(dokument), /x \(Flyway\)/)

    const dialekter = lesXml(`<project version="4">
  <component name="SqlDialectMappings">
    <file url="file://$PROJECT_DIR$/V1.sql" dialect="PostgreSQL" />
  </component>
  <component name="SqlResolveMappings">
    <file url="file://$PROJECT_DIR$/annet" scope="gammel" />
  </component>
</project>`)
    oppdaterSqlDialekter(dialekter, ddl, new Set(['gammel', 'ny']))
    const ut = skrivXml(dialekter)
    assert.match(ut, /V1\.sql/)
    assert.match(ut, /url="PROJECT" dialect="PostgreSQL"/)
    assert.doesNotMatch(ut, /annet/)
    assert.match(ut, /url="file:\/\/\$PROJECT_DIR\$\/spenn-selve" scope="\{&quot;node/)
})

test('DDL-kilder og koblinger fjernes når migreringene er slettet', () => {
    const kilder = lesXml(`<project version="4">
  <component name="SqlDataSourceStorage">
    <option name="dataSources">
      <list>
        <State><option name="id" value="gammel" /><option name="name" value="stoppknapp (Flyway)" /></State>
      </list>
    </option>
  </component>
</project>`)
    const gamle = oppdaterDdlKilder(kilder, [])
    assert.doesNotMatch(skrivXml(kilder), /Flyway/)

    const dialekter = lesXml(`<project version="4">
  <component name="SqlResolveMappings">
    <file url="PROJECT" scope="{&quot;qname&quot;:&quot;gammel&quot;}" />
  </component>
</project>`)
    oppdaterSqlDialekter(dialekter, [], gamle)
    assert.doesNotMatch(skrivXml(dialekter), /gammel/)
})

test('manifest med databasen i miljøfilen og navnet i basefilen', () => {
    const filer = [
        { mappe: '.nais', filnavn: 'foredler.yaml', tekst: 'apiVersion: nais.io/v1alpha1\nkind: Application\nmetadata:\n  name: spekemat\n  namespace: tbd\n  labels:\n    team: tbd\nspec:\n  image: x\n' },
        { mappe: '.nais', filnavn: 'foredler.dev-gcp.yaml', tekst: 'spec:\n  gcp:\n    sqlInstances:\n      - type: POSTGRES_17\n        name: spekemat\n        databases:\n          - name: spekemat\n            envVarPrefix: DATABASE\n' },
        { mappe: '.nais', filnavn: 'foredler.prod-gcp.yaml', tekst: 'spec:\n  gcp:\n    sqlInstances:\n      - name: spekemat\n        databases:\n          - envVarPrefix: DATABASE\n            name: spekemat-prod\n' },
        { mappe: '.nais', filnavn: 'dev-db-policy.yaml', tekst: 'kind: NetworkPolicy\nmetadata:\n  name: x\n' },
    ]
    assert.deepEqual(finnApper(filer), [{ app: 'spekemat', team: 'tbd', databaser: { 'dev-gcp': 'spekemat', 'prod-gcp': 'spekemat-prod' } }])
})

test('manifest uten miljøfiler regnes som dev', () => {
    const tekst = 'kind: Application\nmetadata:\n  name: spleis-testdata\n  namespace: tbd\nspec:\n  gcp:\n    sqlInstances:\n      - name: forsikring\n        databases:\n          - name: forsikring-replika-testdata\n'
    assert.deepEqual(finnApper([{ mappe: '.nais', filnavn: 'spleis-testdata.yaml', tekst }]), [
        { app: 'spleis-testdata', team: 'tbd', databaser: { 'dev-gcp': 'forsikring-replika-testdata' } },
    ])
    assert.equal(lesManifest('kind: Topic\nmetadata:\n  name: x\n'), null)
})

test('apper kobles til riktig Flyway-modul i repoer med flere databaser', () => {
    const ddl = (...moduler) => moduler.map((modul) => ({ modul }))
    assert.equal(velgDdl('spenn', ddl('spenn-avstemming', 'spenn-selve'), ['spenn', 'spenn-avstemming']), 'spenn-selve')
    assert.equal(velgDdl('spenn-avstemming', ddl('spenn-avstemming', 'spenn-selve'), ['spenn', 'spenn-avstemming']), 'spenn-avstemming')
    assert.equal(velgDdl('spre-gosys', ddl('gosys', 'oppgaver'), ['spre-gosys', 'spre-oppgaver']), 'gosys')
    assert.equal(velgDdl('spedisjon', ddl('spedisjon-async', 'spedisjon-selve'), ['spedisjon', 'spedisjon-async']), 'spedisjon-selve')
    assert.equal(velgDdl('spare', ddl('spare'), ['spare']), 'spare')
    assert.equal(velgDdl('ukjent', ddl('a', 'b'), ['ukjent', 'annen']), null)
})

test('portene er faste, en app har samme nummer i dev og prod, og nye apper får neste ledige nummer', () => {
    const register = { spenn: { repo: 'spenn', team: 'tbd', databaser: { 'dev-gcp': 'spenn' }, ddl: 'overstyrt', porter: { 'dev-gcp': 54007 } } }
    oppdaterRegister(register, 'spenn', [{ app: 'spenn', team: 'tbd', databaser: { 'dev-gcp': 'spenn', 'prod-gcp': 'spenn' } }], [])
    oppdaterRegister(register, 'spammer', [{ app: 'spammer', team: 'tbd', databaser: { 'prod-gcp': 'spammer' } }], [])
    oppdaterRegister(register, 'spare', [{ app: 'spare', team: 'tbd', databaser: { 'dev-gcp': 'spare', 'prod-gcp': 'spare' } }], [{ modul: 'spare' }])
    assert.deepEqual(register.spenn.porter, { 'dev-gcp': 54007, 'prod-gcp': 55007 })
    assert.equal(register.spenn.ddl, 'overstyrt')
    assert.deepEqual(register.spammer.porter, { 'prod-gcp': 55008 })
    assert.deepEqual(register.spare.porter, { 'dev-gcp': 54009, 'prod-gcp': 55009 })
    assert.equal(register.spare.ddl, 'spare')
})

test('prod er skrivebeskyttet, og egne datakilder blir stående', () => {
    const register = { spare: { repo: 'spare', team: 'tbd', databaser: { 'dev-gcp': 'spare', 'prod-gcp': 'spare' }, ddl: 'spare', porter: { 'dev-gcp': 54001, 'prod-gcp': 55001 } } }
    const kilder = databasekilder(register, 'spare')
    const dokument = lesXml(`<project version="4">
  <component name="DataSourceManagerImpl" format="xml" multifile-model="true">
    <data-source source="LOCAL" name="spare@localhost" uuid="egen" />
    <data-source source="LOCAL" name="spare (dev-gcp)" uuid="gammel" />
  </component>
</project>`)
    oppdaterDataSources(dokument, kilder)
    const ut = skrivXml(dokument)
    assert.match(ut, /spare@localhost/)
    assert.doesNotMatch(ut, /uuid="gammel"/)
    assert.match(ut, /name="spare \(prod-gcp\)" read-only="true"/)
    assert.doesNotMatch(ut, /name="spare \(dev-gcp\)" read-only/)
    assert.match(ut, /jdbc:postgresql:\/\/localhost:55001\/spare/)
})

test('navnekonvensjonene rettes, og andre inspeksjoner blir stående', () => {
    const profil = lesXml(`<component name="InspectionProjectProfileManager">
  <profile version="1.0">
    <option name="myName" value="Project Default" />
    <inspection_tool class="ClassName" enabled="true" level="WEAK WARNING" enabled_by_default="true">
      <option name="namePattern" value="[A-ZÆØÅ][A-ZÆØÅa-zÆØÅ\\d]*" />
    </inspection_tool>
    <inspection_tool class="SpellCheckingInspection" enabled="false" level="TYPO" enabled_by_default="false" />
  </profile>
</component>`)
    oppdaterInspeksjonsprofil(profil)
    const ut = skrivXml(profil)
    assert.ok(!ut.startsWith('<?xml'))
    assert.match(ut, /class="ClassName"[^>]*>\s*<option name="namePattern" value="\\p\{Lu\}\[\\p\{L\}\\d\]\*" \/>/)
    assert.match(ut, /class="TestFunctionName"/)
    assert.match(ut, /class="NonAsciiCharacters" enabled="false"/)
    assert.match(ut, /SpellCheckingInspection/)
    assert.doesNotMatch(ut, /ZÆØÅ/)
})

test('dev får en standardbegrunnelse, men ikke prod eller når begrunnelsen er gitt', () => {
    const oppføring = { team: 'tbd', porter: { 'dev-gcp': 54001, 'prod-gcp': 55001 } }
    assert.deepEqual(proxyArgumenter('spaghet', 'dev-gcp', oppføring, []), ['cloudsql', 'proxy', 'spaghet', '-e', 'dev-gcp', '-t', 'tbd', '-p', '54001', '-r', 'Kobler til databasen i dev fra IntelliJ'])
    assert.deepEqual(proxyArgumenter('spaghet', 'dev-gcp', oppføring, ['--reason', 'egen']).slice(-2), ['--reason', 'egen'])
    assert.equal(proxyArgumenter('spaghet', 'dev-gcp', oppføring, ['--reason=egen']).includes('-r'), false)
    assert.deepEqual(proxyArgumenter('spaghet', 'prod-gcp', oppføring, []), ['cloudsql', 'proxy', 'spaghet', '-e', 'prod-gcp', '-t', 'tbd', '-p', '55001'])
})

test('ordboka legges til i stavekontrollen én gang, og andre ordbøker og innstillinger blir stående', () => {
    const dokument = lesXml(`<project version="4">
  <component name="PropertiesComponent"><![CDATA[{"a": "b"}]]></component>
  <component name="SpellCheckerSettings" RuntimeDictionaries="0" Folders="1" Folder0="/x" CustomDictionaries="1" CustomDictionary0="/x/egen.dic" DefaultDictionary="application-level" UseSingleDictionary="true" transferred="true" />
</project>`)
    const ordbok = '$USER_HOME$/.cache/helse-sas-meta/ordbok/nb_NO.dic'
    oppdaterStavekontroll(dokument, ordbok)
    oppdaterStavekontroll(dokument, ordbok)
    const ut = skrivXml(dokument)
    assert.match(ut, /<!\[CDATA\[\{"a": "b"\}\]\]>/)
    assert.match(ut, /DefaultDictionary="application-level"/)
    assert.match(ut, /CustomDictionaries="2"/)
    assert.match(ut, /CustomDictionary0="\/x\/egen.dic"/)
    assert.match(ut, /CustomDictionary1="\$USER_HOME\$\/.cache\/helse-sas-meta\/ordbok\/nb_NO.dic"/)
    assert.match(ut, /Folders="2"/)
})
