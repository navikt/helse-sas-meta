#!/usr/bin/env node
import { spawnSync, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const BIN_MAPPE = dirname(fileURLToPath(import.meta.url))
const META_MAPPE = join(BIN_MAPPE, '..', '..')
const META_FIL = join(META_MAPPE, '.meta.yaml')
const REGISTER_FIL = join(BIN_MAPPE, 'databaser.json')
const ORDBOK_MAPPE = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'helse-sas-meta', 'ordbok')
const ORDBOK_URL = 'https://raw.githubusercontent.com/LibreOffice/dictionaries/master/no'

const HOPP_OVER = new Set(['.git', '.gradle', '.idea', '.kotlin', 'build', 'out', 'node_modules', 'dbt_packages'])
const RESSURSER = ['src', 'main', 'resources']
const FLYWAY_SUFFIKS = ' (Flyway)'
const MILJØER = {
    'dev-gcp': { førstePort: 54001, farge: 'Green' },
    'prod-gcp': { førstePort: 55001, farge: 'Red' },
}
const MANIFESTMAPPER = ['.nais', 'nais', 'deploy']

export const NAVNEMØNSTRE = {
    ClassName: String.raw`\p{Lu}[\p{L}\d]*`,
    ConstPropertyName: String.raw`\p{Lu}[_\p{Lu}\d]*`,
    EnumEntryName: String.raw`\p{Lu}([\p{L}\d]*|[\p{Lu}_\d]*)`,
    FunctionName: String.raw`\p{Ll}[\p{L}\d]*`,
    LocalVariableName: String.raw`\p{Ll}[\p{L}\d]*`,
    ObjectPrivatePropertyName: String.raw`_?\p{L}[_\p{L}\d]*`,
    ObjectPropertyName: String.raw`\p{L}[_\p{L}\d]*`,
    PrivatePropertyName: String.raw`_?\p{Ll}[\p{L}\d]*`,
    PropertyName: String.raw`\p{Ll}[\p{L}\d]*`,
    TestFunctionName: String.raw`\p{Ll}[\p{L}_\d]*`,
}

const bruk = `Setter opp IntelliJ i repoene i .meta.yaml. Alt skrives til .idea i hvert repo, som ikke er sjekket inn.
Annet oppsett i filene blir stående.

Bruk:
  node scripts/idea-oppsett/index.mjs <kommando> [argumenter]

Kommandoer:
  sql [repo ...]                  Lager én DDL-datakilde per Flyway-mappe, med migreringene i Flyway-rekkefølge, og kobler
                                  SQL-koden til den. Lager også datakilder mot databasene i dev og prod via nais cloudsql proxy.
  navnekonvensjoner [repo ...]    Setter regexer for navnekonvensjonene i Kotlin som godtar æøå, og slår av NonAsciiCharacters.
  ordbok [repo ...]               Laster ned den norske ordboka fra LibreOffice og legger den til i stavekontrollen.
  proxy <app> [dev|prod] [flagg]  Starter nais cloudsql proxy på porten datakilden til appen bruker. Flagg sendes videre til nais.
                                  Miljøet er dev hvis det ikke er gitt. I dev brukes en standardbegrunnelse hvis --reason ikke er gitt.

Uten repo-argumenter gjelder sql, navnekonvensjoner og ordbok alle repoene i .meta.yaml som er klonet.
<repo> er navnet i .meta.yaml (f.eks. spesialist) eller en sti til et repo.

Eksempler:
  node scripts/idea-oppsett/index.mjs sql
  node scripts/idea-oppsett/index.mjs navnekonvensjoner spleis spenn
  node scripts/idea-oppsett/index.mjs proxy spenn prod --reason 'Undersøker feil i avstemming'

Flyway-mapper:
  db/migration og db/migrations under src/main/resources, også i en undermappe. Migreringer under src/test tas ikke med.
  Kjør sql på nytt når det har kommet nye migreringer.

Databaser:
  Appene finnes fra sqlInstances i .nais-manifestene. Hver app får en fast port per miljø i scripts/idea-oppsett/databaser.json,
  som committes slik at alle i teamet har like porter. Nye apper får neste ledige port (dev fra ${MILJØER['dev-gcp'].førstePort},
  prod fra ${MILJØER['prod-gcp'].førstePort}). Sett "ddl" i registeret for hånd hvis en app ikke blir koblet til riktig Flyway-mappe.
  Prod er skrivebeskyttet og rød, dev er grønn. Skrivebeskyttelsen slås av under Properties → Options → Read-only,
  og settes på igjen neste gang sql kjøres. Brukernavnet er NAV_EPOST eller git config user.email.`

// --- UUID -------------------------------------------------------------------

const NAMESPACE_URL = '6ba7b811-9dad-11d1-80b4-00c04fd430c8'

export function uuid5(navn, namespace = NAMESPACE_URL) {
    const ns = Buffer.from(namespace.replaceAll('-', ''), 'hex')
    const b = createHash('sha1').update(Buffer.concat([ns, Buffer.from(navn, 'utf8')])).digest().subarray(0, 16)
    b[6] = (b[6] & 0x0f) | 0x50
    b[8] = (b[8] & 0x3f) | 0x80
    const h = b.toString('hex')
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

// --- XML --------------------------------------------------------------------
// IntelliJ-filene er enkel XML. Denne leseren holder for dem og gjør at vi slipper avhengigheter.

const ENTITETER = { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'" }

function dekod(s) {
    return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
        e[0] !== '#' ? (ENTITETER[e] ?? m) : String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)),
    )
}

export function element(tag, attr = {}, barn = [], tekst = '') {
    return { tag, attr, barn, tekst }
}

export function lesXml(tekst) {
    const rot = element('#dokument')
    const stakk = [rot]
    const mønster = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([^\s>]+)\s*>|<([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g
    for (const [, cdata, slutt, start, attrTekst, tom, tekstdel] of tekst.matchAll(mønster)) {
        const gjeldende = stakk.at(-1)
        if (cdata !== undefined) {
            gjeldende.tekst += cdata
            gjeldende.cdata = true
        } else if (tekstdel !== undefined) gjeldende.tekst += dekod(tekstdel)
        else if (slutt) {
            if (stakk.pop().tag !== slutt) throw new Error(`Uventet </${slutt}>`)
        } else if (start) {
            const attr = {}
            for (const a of attrTekst.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attr[a[1]] = dekod(a[2] ?? a[3])
            const node = element(start, attr)
            gjeldende.barn.push(node)
            if (!tom) stakk.push(node)
        }
    }
    if (stakk.length !== 1) throw new Error(`Mangler </${stakk.at(-1).tag}>`)
    const dokument = rot.barn[0]
    dokument.deklarasjon = /^\s*<\?xml/.test(tekst)
    return dokument
}

const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '&#10;')
const escTekst = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function skrivXml(dokument) {
    const linjer = []
    const skriv = (n, innrykk) => {
        const attr = Object.entries(n.attr).map(([k, v]) => ` ${k}="${escAttr(String(v))}"`).join('')
        if (n.barn.length === 0) {
            const innhold = n.cdata ? `<![CDATA[${n.tekst}]]>` : escTekst(n.tekst)
            linjer.push(n.tekst.trim() === '' && !n.cdata ? `${innrykk}<${n.tag}${attr} />` : `${innrykk}<${n.tag}${attr}>${innhold}</${n.tag}>`)
            return
        }
        linjer.push(`${innrykk}<${n.tag}${attr}>${escTekst(n.tekst.trim())}`)
        for (const b of n.barn) skriv(b, innrykk + '  ')
        linjer.push(`${innrykk}</${n.tag}>`)
    }
    skriv(dokument, '')
    return (dokument.deklarasjon === false ? '' : '<?xml version="1.0" encoding="UTF-8"?>\n') + linjer.join('\n')
}

const barnMed = (node, tag, pred = () => true) => node.barn.find((b) => b.tag === tag && pred(b))

function finnEllerLag(node, tag, attr = {}) {
    const pred = (b) => Object.entries(attr).every(([k, v]) => b.attr[k] === v)
    let b = barnMed(node, tag, pred)
    if (!b) node.barn.push((b = element(tag, { ...attr })))
    return b
}

const komponent = (rot, navn) => finnEllerLag(rot, 'component', { name: navn })
const option = (node, navn) => finnEllerLag(node, 'option', { name: navn })
const optionverdier = (node) => Object.fromEntries(node.barn.filter((b) => b.tag === 'option').map((o) => [o.attr.name, o.attr.value]))
const tekstelement = (tag, tekst) => element(tag, {}, [], tekst)
const nyttProsjekt = () => element('project', { version: '4' })

// --- Flyway og DDL-datakilder -------------------------------------------------

function ressursdel(deler) {
    for (let i = 0; i + RESSURSER.length <= deler.length; i++) {
        if (RESSURSER.every((d, j) => deler[i + j] === d)) return { modul: deler.slice(0, i), under: deler.slice(i + RESSURSER.length) }
    }
    return null
}

export function erMigreringsmappe(relativSti) {
    const deler = relativSti.split('/')
    return ['migration', 'migrations'].includes(deler.at(-1)) && deler.at(-2) === 'db' && ressursdel(deler) !== null
}

function finnMigreringsmapper(repo) {
    const funnet = []
    const gå = (mappe) => {
        let innhold
        try {
            innhold = readdirSync(mappe, { withFileTypes: true })
        } catch (e) {
            if (['EACCES', 'EPERM'].includes(e.code)) return
            throw e
        }
        for (const d of innhold.filter((d) => d.isDirectory() && !HOPP_OVER.has(d.name)).sort((a, b) => a.name.localeCompare(b.name))) {
            const sti = join(mappe, d.name)
            if (erMigreringsmappe(relative(repo, sti).split(sep).join('/'))) funnet.push(sti)
            else gå(sti)
        }
    }
    gå(repo)
    return funnet
}

const VERSJONERT = /^V(\d+(?:[._]\d+)*)__.+\.sql$/
const REPETERBAR = /^R__.+\.sql$/

export function iFlywayRekkefølge(stier) {
    const versjonerte = []
    const repeterbare = []
    for (const sti of stier) {
        const navn = basename(sti)
        const m = navn.match(VERSJONERT)
        if (m) versjonerte.push({ sti, versjon: m[1].split(/[._]/).map(Number) })
        else if (REPETERBAR.test(navn)) repeterbare.push(sti)
    }
    const sammenlign = (a, b) => {
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            const forskjell = (a[i] ?? -1) - (b[i] ?? -1)
            if (forskjell !== 0) return forskjell
        }
        return 0
    }
    versjonerte.sort((a, b) => sammenlign(a.versjon, b.versjon) || a.sti.localeCompare(b.sti))
    repeterbare.sort((a, b) => basename(a).localeCompare(basename(b)))
    return [...versjonerte.map((v) => v.sti), ...repeterbare]
}

export function beskrivDdlKilder(repo) {
    const mapper = finnMigreringsmapper(repo)
    return mapper.map((mappe) => {
        const relativ = relative(repo, mappe).split(sep).join('/')
        const { modul, under } = ressursdel(relativ.split('/'))
        const undermappe = under.slice(0, -2)
        const modulnavn = undermappe.at(-1) ?? modul.at(-1) ?? basename(repo)
        const filer = readdirSync(mappe, { recursive: true }).filter((f) => f.endsWith('.sql')).map((f) => join(mappe, f))
        return {
            id: uuid5(`sas-meta/${basename(repo)}/${relativ}`),
            modul: modulnavn,
            navn: modulnavn + FLYWAY_SUFFIKS,
            urler: iFlywayRekkefølge(filer).map((f) => `file://$PROJECT_DIR$/${relative(repo, f).split(sep).join('/')}`),
            kobling: mapper.length === 1 || modul.length === 0 ? 'PROJECT' : `file://$PROJECT_DIR$/${modul.join('/')}`,
        }
    })
}

export function oppdaterDdlKilder(dokument, ddlKilder) {
    const lagring = option(komponent(dokument, 'SqlDataSourceStorage'), 'dataSources')
    const liste = finnEllerLag(lagring, 'list')
    const gamleId = new Set()
    liste.barn = liste.barn.filter((state) => {
        const { id, name } = optionverdier(state)
        if (state.tag === 'State' && name?.endsWith(FLYWAY_SUFFIKS)) {
            gamleId.add(id)
            return false
        }
        return true
    })
    for (const d of ddlKilder) {
        liste.barn.push(
            element('State', {}, [
                element('option', { name: 'id', value: d.id }),
                element('option', { name: 'name', value: d.navn }),
                element('option', { name: 'dbmsName', value: 'POSTGRES' }),
                element('option', { name: 'urls' }, [element('array', {}, d.urler.map((url) => element('option', { value: url })))]),
                element('option', { name: 'outLayout', value: 'File per object by schema.groovy' }),
            ]),
        )
    }
    return gamleId
}

const scope = (id) => JSON.stringify({ node: { '@negative': '1', group: { '@kind': 'root', node: { name: { '@qname': id } } } } })

export function oppdaterSqlDialekter(dokument, ddlKilder, eideId) {
    const dialekter = komponent(dokument, 'SqlDialectMappings')
    dialekter.barn = dialekter.barn.filter((f) => f.attr.url !== 'PROJECT')
    dialekter.barn.push(element('file', { url: 'PROJECT', dialect: 'PostgreSQL' }))

    const koblinger = komponent(dokument, 'SqlResolveMappings')
    const nyeUrl = new Set(ddlKilder.map((d) => d.kobling))
    koblinger.barn = koblinger.barn.filter((f) => !nyeUrl.has(f.attr.url) && ![...eideId].some((id) => id && (f.attr.scope ?? '').includes(id)))
    for (const d of ddlKilder) koblinger.barn.push(element('file', { url: d.kobling, scope: scope(d.id) }))
}

// --- Nais-manifester ----------------------------------------------------------

const innrykk = (linje) => linje.length - linje.trimStart().length
const verdi = (linje) => linje.slice(linje.indexOf(':') + 1).split(' #')[0].trim().replace(/^["']|["']$/g, '')

function blokk(linjer, start) {
    const nivå = innrykk(linjer[start])
    let slutt = start + 1
    while (
        slutt < linjer.length &&
        (!linjer[slutt].trim() || innrykk(linjer[slutt]) > nivå || (innrykk(linjer[slutt]) === nivå && linjer[slutt].trimStart().startsWith('- ')))
    ) slutt++
    return linjer.slice(start + 1, slutt).filter((l) => l.trim())
}

export function lesManifest(tekst) {
    const kind = tekst.match(/^kind:\s*(\S+)/m)?.[1]
    if (kind && !['Application', 'Naisjob'].includes(kind)) return null
    const linjer = tekst.split('\n').filter((l) => !l.trimStart().startsWith('#'))
    const manifest = { navn: null, namespace: null, databaser: [] }

    const metadata = linjer.findIndex((l) => /^metadata:/.test(l))
    if (metadata >= 0) {
        const under = blokk(linjer, metadata)
        const nivå = Math.min(...under.map(innrykk))
        manifest.navn = verdi(under.find((l) => innrykk(l) === nivå && /^\s*name:/.test(l)) ?? ':') || null
        manifest.namespace = verdi(under.find((l) => innrykk(l) === nivå && /^\s*namespace:/.test(l)) ?? ':') || null
    }
    linjer.forEach((l, i) => {
        if (!/^\s*(- )?databases:/.test(l)) return
        const under = blokk(linjer, i)
        const elementer = under.filter((u) => u.trimStart().startsWith('- '))
        if (!elementer.length) return
        const nivå = Math.min(...elementer.map(innrykk))
        for (const u of under) {
            const listepunkt = u.trimStart().startsWith('- ')
            if (/^\s*(- )?name:/.test(u) && ((listepunkt && innrykk(u) === nivå) || (!listepunkt && innrykk(u) === nivå + 2))) {
                manifest.databaser.push(verdi(u))
            }
        }
    })
    return manifest
}

/** filer: [{ mappe, filnavn, tekst }] */
export function finnApper(filer) {
    const grupper = new Map()
    for (const { mappe, filnavn, tekst } of filer) {
        const miljøfil = filnavn.match(/^(.+)\.(dev-gcp|prod-gcp)\.ya?ml$/)
        const nøkkel = `${mappe}/${miljøfil ? miljøfil[1] : filnavn.replace(/\.ya?ml$/, '')}`
        if (!grupper.has(nøkkel)) grupper.set(nøkkel, { basenavn: nøkkel.split('/').at(-1), miljø: {} })
        const gruppe = grupper.get(nøkkel)
        if (miljøfil) gruppe.miljø[miljøfil[2]] = lesManifest(tekst)
        else gruppe.base = lesManifest(tekst)
    }

    const apper = []
    for (const { basenavn, base, miljø } of grupper.values()) {
        const alle = [base, ...Object.values(miljø)].filter(Boolean)
        const databaser = {}
        for (const [navn, manifest] of Object.entries(miljø)) {
            const dber = manifest?.databaser.length ? manifest.databaser : base?.databaser
            if (dber?.length) databaser[navn] = dber[0]
        }
        if (Object.keys(miljø).length === 0 && base?.databaser.length) databaser['dev-gcp'] = base.databaser[0]
        if (Object.keys(databaser).length) {
            apper.push({
                app: alle.find((m) => m.navn)?.navn ?? basenavn,
                team: alle.find((m) => m.namespace)?.namespace ?? 'tbd',
                databaser,
            })
        }
    }
    return apper
}

function lesManifester(repo) {
    return MANIFESTMAPPER.flatMap((mappe) => {
        const sti = join(repo, mappe)
        if (!existsSync(sti)) return []
        return readdirSync(sti)
            .filter((f) => /\.ya?ml$/.test(f))
            .sort()
            .map((filnavn) => ({ mappe, filnavn, tekst: readFileSync(join(sti, filnavn), 'utf8') }))
    })
}

// --- Register over databaser og porter ---------------------------------------

export function velgDdl(app, ddlKilder, alleApper) {
    const moduler = ddlKilder.map((d) => d.modul)
    if (moduler.length === 1 && alleApper.length === 1) return moduler[0]
    const regler = [
        (m) => m === app,
        (m) => app.endsWith('-' + m),
        (m) => m.startsWith(app + '-') && !alleApper.some((a) => a !== app && m.startsWith(a)),
    ]
    for (const regel of regler) {
        const treff = moduler.filter(regel)
        if (treff.length === 1) return treff[0]
    }
    return moduler.length === 1 ? moduler[0] : null
}

function nesteNummer(register) {
    const brukt = Object.values(register).flatMap((o) => Object.entries(o.porter ?? {}).map(([m, p]) => p - (MILJØER[m]?.førstePort ?? p)))
    return Math.max(-1, ...brukt) + 1
}

export function oppdaterRegister(register, repoNavn, apper, ddlKilder) {
    const alle = apper.map((a) => a.app)
    for (const a of apper) {
        const gammel = register[a.app] ?? {}
        const porter = { ...gammel.porter }
        register[a.app] = {
            repo: repoNavn,
            team: a.team,
            databaser: { ...gammel.databaser, ...a.databaser },
            ddl: 'ddl' in gammel ? gammel.ddl : velgDdl(a.app, ddlKilder, alle),
            porter,
        }
        const kjent = Object.entries(porter).find(([m, p]) => MILJØER[m] && Number.isInteger(p))
        const nummer = kjent ? kjent[1] - MILJØER[kjent[0]].førstePort : nesteNummer(register)
        for (const miljø of Object.keys(a.databaser).sort()) {
            if (!Number.isInteger(porter[miljø])) porter[miljø] = MILJØER[miljø].førstePort + nummer
        }
    }
    return register
}

function sortertRegister(register) {
    return Object.fromEntries(Object.keys(register).sort().map((k) => [k, register[k]]))
}

// --- Datakilder mot databasene -------------------------------------------------

const erVårDatabasekilde = (navn = '') => Object.keys(MILJØER).some((m) => navn.endsWith(` (${m})`))

export function databasekilder(register, repoNavn) {
    return Object.entries(register)
        .filter(([, o]) => o.repo === repoNavn)
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([app, o]) =>
            Object.entries(o.databaser)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([miljø, db]) => ({
                    id: uuid5(`sas-meta/database/${app}/${miljø}`),
                    navn: `${app} (${miljø})`,
                    miljø,
                    port: o.porter[miljø],
                    url: `jdbc:postgresql://localhost:${o.porter[miljø]}/${db}`,
                    ddl: o.ddl,
                })),
        )
}

export function oppdaterDataSources(dokument, kilder) {
    const k = komponent(dokument, 'DataSourceManagerImpl')
    Object.assign(k.attr, { format: 'xml', 'multifile-model': 'true' })
    const våre = new Set(kilder.map((d) => d.id))
    k.barn = k.barn.filter((ds) => !(ds.tag === 'data-source' && (erVårDatabasekilde(ds.attr.name) || våre.has(ds.attr.uuid))))
    for (const d of kilder) {
        const attr = { source: 'LOCAL', name: d.navn, ...(d.miljø === 'prod-gcp' ? { 'read-only': 'true' } : {}), uuid: d.id }
        k.barn.push(
            element('data-source', attr, [
                tekstelement('driver-ref', 'postgresql'),
                tekstelement('synchronize', 'true'),
                tekstelement('jdbc-driver', 'org.postgresql.Driver'),
                tekstelement('jdbc-url', d.url),
                tekstelement('working-dir', '$ProjectFileDir$'),
            ]),
        )
    }
}

export function oppdaterDataSourcesLocal(dokument, kilder, bruker) {
    const k = komponent(dokument, 'dataSourceStorageLocal')
    for (const d of kilder) {
        let ds = barnMed(k, 'data-source', (b) => b.attr.uuid === d.id)
        if (!ds) k.barn.push((ds = element('data-source', { name: d.navn, uuid: d.id }, [tekstelement('secret-storage', 'master_key')])))
        ds.attr.name = d.navn
        finnEllerLag(ds, 'user-name').tekst = bruker
    }
}

export function oppdaterFarger(dokument, kilder) {
    const farger = finnEllerLag(komponent(dokument, 'DatabaseColorSettings'), 'colors')
    const våre = new Set(kilder.map((d) => d.id))
    farger.barn = farger.barn.filter((e) => !våre.has(e.attr.key))
    for (const d of kilder) farger.barn.push(element('entry', { key: d.id, value: MILJØER[d.miljø].farge }))
}

export function oppdaterDdlMappinger(dokument, kilder, ddlKilder) {
    const ddlId = Object.fromEntries(ddlKilder.map((d) => [d.modul, d.id]))
    const mappinger = komponent(dokument, 'DdlMappings')
    const våre = new Set(kilder.map((d) => d.id))
    mappinger.barn = mappinger.barn.filter((m) => !m.barn.some((d) => våre.has(d.attr.db)))
    for (const d of kilder.filter((d) => ddlId[d.ddl])) {
        mappinger.barn.push(
            element('mapping', { uuid: uuid5(d.id), name: `${d.navn} Mapping` }, [element('data-sources', { db: d.id, ddl: ddlId[d.ddl] })]),
        )
    }
}

// --- Navnekonvensjoner --------------------------------------------------------

export function oppdaterInspeksjonsprofil(dokument) {
    const profil = finnEllerLag(dokument, 'profile', { version: '1.0' })
    if (!barnMed(profil, 'option', (o) => o.attr.name === 'myName')) profil.barn.unshift(element('option', { name: 'myName', value: 'Project Default' }))
    const inspeksjon = (klasse) => finnEllerLag(profil, 'inspection_tool', { class: klasse })

    for (const [klasse, mønster] of Object.entries(NAVNEMØNSTRE)) {
        const i = inspeksjon(klasse)
        Object.assign(i.attr, { enabled: 'true', level: 'WEAK WARNING', enabled_by_default: 'true' })
        i.barn = [...i.barn.filter((o) => o.attr.name !== 'namePattern'), element('option', { name: 'namePattern', value: mønster })]
    }
    Object.assign(inspeksjon('NonAsciiCharacters').attr, { enabled: 'false', level: 'WARNING', enabled_by_default: 'false' })

    const nøkkel = (e) => (e.tag === 'option' ? '' : `1${e.attr.class ?? ''}`)
    profil.barn.sort((a, b) => nøkkel(a).localeCompare(nøkkel(b)))
}

const nyInspeksjonsprofil = () => {
    const rot = element('component', { name: 'InspectionProjectProfileManager' })
    rot.deklarasjon = false
    return rot
}

// --- Ordbok -------------------------------------------------------------------

export function oppdaterStavekontroll(dokument, ordbok) {
    const innstillinger = komponent(dokument, 'SpellCheckerSettings')
    const a = innstillinger.attr
    const antall = Number(a.CustomDictionaries ?? 0)
    const stier = Array.from({ length: antall }, (_, i) => a[`CustomDictionary${i}`]).filter((s) => s && s !== ordbok)
    stier.push(ordbok)
    for (const k of Object.keys(a)) if (/^(CustomDictionar|Folder)/.test(k)) delete a[k]
    a.Folders = String(stier.length)
    stier.forEach((s, i) => (a[`Folder${i}`] = dirname(s)))
    a.CustomDictionaries = String(stier.length)
    stier.forEach((s, i) => (a[`CustomDictionary${i}`] = s))
}

async function hentOrdbok() {
    mkdirSync(ORDBOK_MAPPE, { recursive: true })
    for (const fil of ['nb_NO.dic', 'nb_NO.aff']) {
        const mål = join(ORDBOK_MAPPE, fil)
        if (existsSync(mål)) continue
        const svar = await fetch(`${ORDBOK_URL}/${fil}`)
        if (!svar.ok) throw new Error(`Klarte ikke å laste ned ${fil}: ${svar.status}`)
        writeFileSync(mål, Buffer.from(await svar.arrayBuffer()))
    }
    const dic = join(ORDBOK_MAPPE, 'nb_NO.dic')
    const hjem = homedir()
    return dic.startsWith(hjem + sep) ? `$USER_HOME$${dic.slice(hjem.length)}` : dic
}

// --- Filer og repoer ---------------------------------------------------------

function lesXmlFil(fil, lagNy = nyttProsjekt) {
    return existsSync(fil) ? lesXml(readFileSync(fil, 'utf8')) : lagNy()
}

function skrivXmlFil(fil, dokument) {
    mkdirSync(dirname(fil), { recursive: true })
    writeFileSync(fil, skrivXml(dokument))
}

function oppdaterXmlFil(fil, endring, lagNy) {
    const dokument = lesXmlFil(fil, lagNy)
    const resultat = endring(dokument)
    skrivXmlFil(fil, dokument)
    return resultat
}

function finnRepoer(argumenter) {
    if (argumenter.length) {
        return argumenter.map((a) => {
            const sti = existsSync(a) && statSync(a).isDirectory() ? resolve(a) : join(META_MAPPE, a)
            if (!existsSync(sti)) throw new Error(`Fant ikke repoet ${a}`)
            return sti
        })
    }
    const meta = JSON.parse(readFileSync(META_FIL, 'utf8'))
    return Object.keys(meta.projects)
        .sort()
        .map((navn) => join(META_MAPPE, navn))
        .filter((sti) => existsSync(join(sti, '.git')))
}

const erGradleRepo = (repo) => ['settings.gradle.kts', 'settings.gradle', 'build.gradle.kts'].some((f) => existsSync(join(repo, f)))

function brukernavn() {
    if (process.env.NAV_EPOST) return process.env.NAV_EPOST
    return execFileSync('git', ['config', 'user.email'], { cwd: META_MAPPE, encoding: 'utf8' }).trim()
}

function lesRegister() {
    return existsSync(REGISTER_FIL) ? JSON.parse(readFileSync(REGISTER_FIL, 'utf8')) : {}
}

// --- Kommandoer ---------------------------------------------------------------

function sql(argumenter) {
    const repoer = finnRepoer(argumenter)
    const register = lesRegister()
    const ddlPerRepo = new Map()

    for (const repo of repoer) {
        const ddl = beskrivDdlKilder(repo)
        ddlPerRepo.set(repo, ddl)
        const idea = join(repo, '.idea')
        // Kjør også når migreringene er borte, så gamle Flyway-kilder blir fjernet
        if (ddl.length || existsSync(join(idea, 'sqlDataSources.xml'))) {
            const gamleId = oppdaterXmlFil(join(idea, 'sqlDataSources.xml'), (d) => oppdaterDdlKilder(d, ddl))
            const eide = new Set([...gamleId, ...ddl.map((d) => d.id)])
            oppdaterXmlFil(join(idea, 'sqldialects.xml'), (d) => oppdaterSqlDialekter(d, ddl, eide))
        }
        const apper = finnApper(lesManifester(repo))
        if (apper.length) oppdaterRegister(register, basename(repo), apper, ddl)
    }
    writeFileSync(REGISTER_FIL, JSON.stringify(sortertRegister(register), null, 2) + '\n')

    const bruker = brukernavn()
    for (const repo of repoer) {
        const ddl = ddlPerRepo.get(repo)
        const kilder = databasekilder(register, basename(repo))
        const idea = join(repo, '.idea')
        if (kilder.length) {
            oppdaterXmlFil(join(idea, 'dataSources.xml'), (d) => oppdaterDataSources(d, kilder))
            oppdaterXmlFil(join(idea, 'dataSources.local.xml'), (d) => oppdaterDataSourcesLocal(d, kilder, bruker))
            oppdaterXmlFil(join(idea, 'databaseColors.xml'), (d) => oppdaterFarger(d, kilder))
            oppdaterXmlFil(join(idea, 'sqlDataSources.xml'), (d) => oppdaterDdlMappinger(d, kilder, ddl))
        }
        const deler = [
            ...ddl.map((d) => `${d.navn}: ${d.urler.length} migreringer`),
            ...kilder.map((d) => `${d.navn} → localhost:${d.port}`),
        ]
        if (deler.length) console.log(`${basename(repo)}: ${deler.join(', ')}`)
    }

    const utenDdl = Object.entries(register).filter(([, o]) => !o.ddl).map(([app]) => app)
    if (utenDdl.length) console.log(`\nFant ingen Flyway-mappe for ${utenDdl.join(', ')}. Sett "ddl" i ${relative(META_MAPPE, REGISTER_FIL)} for hånd.`)
    console.log(`\nBrukernavn mot databasene: ${bruker}. Start proxyen med \`just db <app> <dev|prod>\`.`)
    console.log('Last inn prosjektet på nytt i IntelliJ for å ta i bruk endringene.')
    return 0
}

function navnekonvensjoner(argumenter) {
    const oppdatert = finnRepoer(argumenter).filter(erGradleRepo)
    for (const repo of oppdatert) {
        oppdaterXmlFil(join(repo, '.idea', 'inspectionProfiles', 'Project_Default.xml'), oppdaterInspeksjonsprofil, nyInspeksjonsprofil)
    }
    console.log(`Navnekonvensjoner satt i ${oppdatert.length} repoer: ${oppdatert.map((r) => basename(r)).join(', ')}`)
    console.log('\nLukk og åpne prosjektet på nytt i IntelliJ for å ta i bruk endringene.')
    return 0
}

async function ordbok(argumenter) {
    const sti = await hentOrdbok()
    const repoer = finnRepoer(argumenter)
    for (const repo of repoer) oppdaterXmlFil(join(repo, '.idea', 'workspace.xml'), (d) => oppdaterStavekontroll(d, sti))
    console.log(`Norsk ordbok (${join(ORDBOK_MAPPE, 'nb_NO.dic')}) lagt til i ${repoer.length} repoer.`)
    console.log('\nIntelliJ skriver over workspace.xml når prosjektet lukkes. Lukk prosjektene før du kjører kommandoen, og åpne dem igjen etterpå.')
    return 0
}

const DEV_BEGRUNNELSE = 'Kobler til databasen i dev fra IntelliJ'

export function proxyArgumenter(app, miljø, oppføring, flagg) {
    const harBegrunnelse = flagg.some((f) => ['-r', '--reason'].includes(f) || f.startsWith('--reason='))
    const begrunnelse = miljø === 'dev-gcp' && !harBegrunnelse ? ['-r', DEV_BEGRUNNELSE] : []
    return ['cloudsql', 'proxy', app, '-e', miljø, '-t', oppføring.team, '-p', String(oppføring.porter[miljø]), ...begrunnelse, ...flagg]
}

function proxy([app, miljø = 'dev', ...flagg]) {
    if (!app) throw new Error(bruk)
    const fulltMiljø = miljø.endsWith('-gcp') ? miljø : `${miljø}-gcp`
    const oppføring = lesRegister()[app]
    const port = oppføring?.porter?.[fulltMiljø]
    if (!port) throw new Error(`Fant ikke ${app} i ${fulltMiljø} i ${relative(META_MAPPE, REGISTER_FIL)}. Kjør \`just idea-sql\` først.`)
    const kommando = proxyArgumenter(app, fulltMiljø, oppføring, flagg)
    console.error(`nais ${kommando.join(' ')}`)
    const resultat = spawnSync('nais', kommando, { stdio: 'inherit' })
    if (resultat.error) throw new Error(`Klarte ikke å starte nais: ${resultat.error.message}`)
    return resultat.status ?? 1
}

function main() {
    const [kommando, ...rest] = process.argv.slice(2)
    switch (kommando) {
        case 'sql':
            return sql(rest)
        case 'navnekonvensjoner':
            return navnekonvensjoner(rest)
        case 'ordbok':
            return ordbok(rest)
        case 'proxy':
            return proxy(rest)
        default:
            if (![undefined, '-h', '--help', 'hjelp'].includes(kommando)) console.log(`Ukjent kommando: ${kommando}\n`)
            console.log(bruk)
            return [undefined, '-h', '--help', 'hjelp'].includes(kommando) ? 0 : 1
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        process.exit(await main())
    } catch (e) {
        console.error(e.message)
        process.exit(2)
    }
}
