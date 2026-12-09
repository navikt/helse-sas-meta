#!/usr/bin/env node
// Samler commits og issues fra forrige hele uke (mandag 00:00 til mandag 00:00, lokal tid)
// i alle repoene i .meta.yaml, og skriver et kompakt Markdown-grunnlag gruppert etter epic til stdout.
// Henter ikke fra origin selv: hvert repo må være hentet etter at uka var slutt, for eksempel med `just pull`.
// Det sjekkes mot når FETCH_HEAD sist ble skrevet.
//
//   node .github/skills/ukas-endringer/hent-endringer.mjs
//   node .github/skills/ukas-endringer/hent-endringer.mjs --fra 2026-11-23 --til 2026-11-30

import { execFile } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";

const exec = promisify(execFile);
const META_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const ISSUE_REPO = "navikt/sas-issues";
const ISSUE_REF = /navikt\/sas-issues#(\d+)/g;
const BOTS = ["dependabot", "github-actions", "renovate"];
const TRAILER = /^(Co-authored-by|Signed-off-by|Refs|Closes|Fixes|Resolves)\b/i;
const DEP_ROW = /^\|\s*\[?([^|\]]+?)\]?(?:\([^)]*\))?\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/;
const DEP_LINE = /Bumps? \[?([\w.:/@-]+)\]?(?:\([^)]*\))? from ([\w.+-]+) to ([\w.+-]+)/;
// Gitmojier der brødteksten forklarer en endring brukerne eller driften merker.
const FORKLAR = ["✨", "🐛", "🚀", "🔒️", "🔒", "⚡️", "💥", "🚑️", "🥅", "🦺", "🗃️", "👷", "🔧", "🎉", "🔥", "💄", "🚸"];
// Gitmojier som sjelden betyr noe utenfor teamet. Telles, men listes ikke når commiten mangler issue.
const STØY = ["✅", "📝", "💡", "🎨", "✏️", "🚨", "🧑‍💻", "🔊", "🔇", "🏷️", "🙈", "📌", "➕", "➖", "⬆️", ":arrow_up:", "🚚", "♻️"];

const { values: args } = parseArgs({
  options: {
    fra: { type: "string" },
    til: { type: "string" },
    "uten-pull-sjekk": { type: "boolean", default: false },
  },
});

async function run(cmd, argv, opts = {}) {
  try {
    const { stdout } = await exec(cmd, argv, { maxBuffer: 256 * 1024 * 1024, timeout: 120_000, ...opts });
    return { ok: true, stdout };
  } catch (e) {
    return { ok: false, stdout: e.stdout ?? "", stderr: e.stderr ?? String(e) };
  }
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

function lokalMidnatt(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function forrigeUke() {
  const idag = new Date();
  const mandag = new Date(idag.getFullYear(), idag.getMonth(), idag.getDate() - ((idag.getDay() + 6) % 7));
  return [new Date(mandag.getFullYear(), mandag.getMonth(), mandag.getDate() - 7), mandag];
}

const dato = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const tid = (d) => `${dato(d)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

async function sistHentet(sti) {
  const r = await run("git", ["rev-parse", "--path-format=absolute", "--git-path", "FETCH_HEAD"], { cwd: sti });
  const fil = r.stdout.trim();
  return r.ok && existsSync(fil) ? statSync(fil).mtime : null;
}

async function sjekkPull(alle, til) {
  const hentet = await pool(alle, 16, ([, sti]) => sistHentet(sti));
  const gamle = alle.filter((_, i) => !hentet[i] || hentet[i] < til).map(([navn]) => navn);
  if (!gamle.length) return null;
  return `Disse repoene er ikke hentet fra origin etter at uka var slutt (${tid(til)}): ${gamle.join(", ")}. Kjør \`just pull\` fra helse-sas-meta og prøv igjen.`;
}

function repoer() {
  const meta = JSON.parse(readFileSync(join(META_ROOT, ".meta.yaml"), "utf8"));
  return [["helse-sas-meta", META_ROOT], ...Object.keys(meta.projects).sort().map((n) => [n, join(META_ROOT, n)])]
    .filter(([, sti]) => existsSync(join(sti, ".git")));
}

async function hovedgren(sti) {
  for (const ref of ["origin/HEAD", "origin/main", "origin/master"]) {
    if ((await run("git", ["rev-parse", "--verify", "--quiet", ref], { cwd: sti })).ok) return ref;
  }
  return "HEAD";
}

function førsteSetning(tekst, maks = 220) {
  const setning = tekst.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? tekst;
  return setning.length > maks ? setning.slice(0, maks) + "…" : setning;
}

async function commits([navn, sti], fra, til) {
  const RS = "\x1e", US = "\x1f";
  const r = await run("git", [
    "log", await hovedgren(sti), "--no-merges",
    `--since=${fra.toISOString()}`, `--until=${til.toISOString()}`,
    `--format=${RS}%an${US}%B`,
  ], { cwd: sti });
  return r.stdout.split(RS).slice(1).map((blokk) => {
    const [forfatter, melding] = blokk.split(US);
    const [emne = "", ...resten] = melding.trim().split("\n");
    return {
      repo: navn, forfatter, emne, melding,
      kropp: resten.map((l) => l.trim()).filter((l) => l && !TRAILER.test(l)).join(" "),
      issues: [...new Set([...melding.matchAll(ISSUE_REF)].map((m) => Number(m[1])))],
      bot: BOTS.some((b) => forfatter.toLowerCase().includes(b)),
    };
  });
}

const starterMed = (c, liste) => liste.some((e) => c.emne.startsWith(e));

async function ghJson(path, paginate = false) {
  const r = await run("gh", ["api", path, ...(paginate ? ["--paginate", "--slurp"] : [])]);
  if (!r.ok) return null;
  const data = JSON.parse(r.stdout);
  return paginate ? data.flat() : data;
}

const forenkle = (i) => ({
  number: i.number,
  title: i.title,
  state: i.state,
  labels: (i.labels ?? []).map((l) => l.name),
  assignees: (i.assignees ?? []).length,
  created_at: i.created_at,
  closed_at: i.closed_at,
  parent: i.parent_issue_url ? Number(i.parent_issue_url.split("/").pop()) : null,
  sub: i.sub_issues_summary ?? {},
  pr: "pull_request" in i,
});

async function hentIssues(fra, referert) {
  const [oppdatert, åpne] = await Promise.all([
    ghJson(`repos/${ISSUE_REPO}/issues?state=all&per_page=100&since=${fra.toISOString()}`, true),
    ghJson(`repos/${ISSUE_REPO}/issues?state=open&per_page=100`, true),
  ]);
  if (!oppdatert || !åpne) return null;
  const issues = new Map([...åpne, ...oppdatert].filter((i) => !("pull_request" in i)).map((i) => [i.number, forenkle(i)]));
  const barn = new Map();

  const hentManglende = async (numre) => {
    const mangler = [...new Set(numre)].filter((n) => !issues.has(n));
    for (const data of await pool(mangler, 16, (n) => ghJson(`repos/${ISSUE_REPO}/issues/${n}`))) {
      if (data && !("pull_request" in data)) issues.set(data.number, forenkle(data));
    }
    return mangler.length;
  };
  const hentBarn = async (numre) => {
    const nye = [...new Set(numre)].filter((n) => !barn.has(n) && issues.get(n)?.sub.total);
    const svar = await pool(nye, 16, (n) => ghJson(`repos/${ISSUE_REPO}/issues/${n}/sub_issues?per_page=100`, true));
    nye.forEach((n, i) => {
      const liste = (svar[i] ?? []).map(forenkle);
      for (const b of liste) issues.set(b.number, { ...b, parent: n });
      barn.set(n, liste.map((b) => b.number));
    });
    return nye.length;
  };

  await hentManglende(referert);
  for (let i = 0; i < 5; i++) {
    if (!(await hentManglende([...issues.values()].map((x) => x.parent).filter(Boolean)))) break;
  }
  for (let i = 0; i < 5; i++) {
    if (!(await hentBarn([...issues.keys()]))) break;
  }
  return { issues, barn };
}

function majorBumps(c) {
  const funn = new Set();
  for (const linje of c.melding.split("\n")) {
    const m = linje.match(DEP_ROW) ?? linje.match(DEP_LINE);
    if (!m) continue;
    const [pakke, fra, til] = m.slice(1).map((s) => s.trim());
    const fm = fra.match(/^v?(\d+)/), tm = til.match(/^v?(\d+)/);
    // Datoversjonerte interne biblioteker (20261201.1521) gir ikke mening som major.
    if (fm && tm && fm[1] !== tm[1] && Number(fm[1]) < 1000) funn.add(`${pakke} ${fra} → ${til}`);
  }
  return [...funn];
}

async function main() {
  const [standardFra, standardTil] = forrigeUke();
  const fra = args.fra ? lokalMidnatt(args.fra) : standardFra;
  const til = args.til ? lokalMidnatt(args.til) : standardTil;
  const iVindu = (t) => t && new Date(t) >= fra && new Date(t) < til;

  const alle = repoer();
  const pullFeil = args["uten-pull-sjekk"] ? null : await sjekkPull(alle, til);
  if (pullFeil) {
    console.error(pullFeil);
    process.exit(2);
  }

  const alleCommits = (await pool(alle, 16, (r) => commits(r, fra, til))).flat();
  const folk = alleCommits.filter((c) => !c.bot);
  const boter = alleCommits.filter((c) => c.bot);

  const hentet = await hentIssues(fra, folk.flatMap((c) => c.issues));
  const { issues, barn } = hentet ?? { issues: new Map(), barn: new Map() };
  const out = [];
  const p = (...l) => out.push(...l);

  const sisteDag = new Date(til.getFullYear(), til.getMonth(), til.getDate() - 1);
  p(`# Endringer ${dato(fra)} – ${dato(sisteDag)}`, "");
  p(`Alle #nummer er issues i ${ISSUE_REPO}. Repoer lest: ${alle.length}. Commits: ${folk.length} fra folk, ${boter.length} fra boter.`);
  if (args["uten-pull-sjekk"]) p("ADVARSEL: kjørt uten pull-sjekk, så commits kan mangle.");
  if (!hentet) p("ADVARSEL: klarte ikke å hente issues med gh. Grupperingen etter epic mangler.");
  p("");

  const commitsPerIssue = new Map();
  const utenIssue = [];
  for (const c of folk) {
    const kjente = c.issues.filter((n) => issues.has(n));
    for (const n of kjente) commitsPerIssue.set(n, [...(commitsPerIssue.get(n) ?? []), c]);
    if (!kjente.length) utenIssue.push(c);
  }

  const rot = (n) => {
    const sett = new Set();
    while (issues.get(n)?.parent && !sett.has(n)) { sett.add(n); n = issues.get(n).parent; }
    return n;
  };
  const aktiv = (n) => commitsPerIssue.has(n) || iVindu(issues.get(n).closed_at) || iVindu(issues.get(n).created_at);
  const etterkommere = (n) => (barn.get(n) ?? []).flatMap((b) => [b, ...etterkommere(b)]);
  const aktiveRøtter = new Set([...issues.keys()].filter(aktiv).map(rot));
  const vekt = (r) => [r, ...etterkommere(r)].reduce((s, n) => s + (commitsPerIssue.get(n)?.length ?? 0) + 3 * !!iVindu(issues.get(n)?.closed_at), 0);
  const erEpic = (r) => issues.get(r).sub.total > 0;

  const status = (i) => i.state === "closed" ? "ferdig" : i.assignees ? "pågår" : "åpen";
  const labels = (i) => i.labels.filter((l) => !l.startsWith("epic:") && !l.startsWith("spec-")).join(", ");
  const tittel = (i) => `#${i.number} ${i.title}${labels(i) ? ` [${labels(i)}]` : ""}`;
  const commitLinje = (c, innrykk) => {
    const forklaring = c.kropp && starterMed(c, FORKLAR) ? ` — ${førsteSetning(c.kropp)}` : "";
    return `${innrykk}- ${c.repo}: ${c.emne}${forklaring}`;
  };
  const commitsFor = (n, innrykk) => {
    const liste = commitsPerIssue.get(n) ?? [];
    const vis = liste.slice(0, 6).map((c) => commitLinje(c, innrykk));
    if (liste.length > 6) vis.push(`${innrykk}- … og ${liste.length - 6} commits til`);
    return vis;
  };
  const forfattere = (numre) => [...new Set(numre.flatMap((n) => (commitsPerIssue.get(n) ?? []).map((c) => c.forfatter)))];

  p("## Epics med aktivitet denne uka", "");
  const epics = [...aktiveRøtter].filter(erEpic).sort((a, b) => vekt(b) - vekt(a));
  if (!epics.length) p("Ingen.", "");
  for (const r of epics) {
    const e = issues.get(r);
    const under = etterkommere(r).map((n) => issues.get(n));
    const lukket = under.filter((i) => iVindu(i.closed_at));
    const nye = under.filter((i) => iVindu(i.created_at));
    const gjenstår = under.filter((i) => i.state === "open");
    const tidligere = under.filter((i) => i.state === "closed" && !iVindu(i.closed_at));
    p(`### ${tittel(e)} (${status(e)})`);
    p(`Framdrift: ${under.length - gjenstår.length} av ${under.length} sub-issues ferdig. Denne uka: ${lukket.length} ferdig, ${nye.length} nye.` +
      `${iVindu(e.created_at) ? " Epicen ble opprettet denne uka." : ""}${iVindu(e.closed_at) ? " Epicen ble lukket denne uka." : ""}`);
    const folkIEpic = forfattere([r, ...etterkommere(r)]);
    if (folkIEpic.length) p(`Folk: ${folkIEpic.join(", ")}`);
    p(...commitsFor(r, ""));
    if (lukket.length) {
      p("Ferdig denne uka:");
      for (const i of lukket) p(`- ${tittel(i)}`, ...commitsFor(i.number, "  "));
    }
    const åpneMedCommits = gjenstår.filter((i) => commitsPerIssue.has(i.number));
    if (åpneMedCommits.length) {
      p("Jobbet med, ikke ferdig:");
      for (const i of åpneMedCommits) p(`- ${tittel(i)} (${status(i)})`, ...commitsFor(i.number, "  "));
    }
    const resten = gjenstår.filter((i) => !commitsPerIssue.has(i.number));
    if (resten.length) p(`Gjenstår: ${resten.map((i) => `#${i.number} ${i.title} (${status(i)})`).join("; ")}`);
    const tidligereMedCommits = tidligere.filter((i) => commitsPerIssue.has(i.number));
    for (const i of tidligereMedCommits) p(`- Etterarbeid på ${tittel(i)} (ferdig før uka)`, ...commitsFor(i.number, "  "));
    p("");
  }

  p("## Åpne epics uten aktivitet denne uka", "");
  const stille = [...issues.values()].filter((i) => i.state === "open" && !i.parent && erEpic(i.number) && !aktiveRøtter.has(i.number));
  if (!stille.length) p("Ingen.");
  for (const i of stille.sort((a, b) => a.number - b.number)) {
    p(`- ${tittel(i)}: ${i.sub.completed} av ${i.sub.total} ferdig`);
  }
  p("");

  p("## Issues uten epic med aktivitet", "");
  const løse = [...aktiveRøtter].filter((r) => !erEpic(r)).sort((a, b) => vekt(b) - vekt(a));
  if (!løse.length) p("Ingen.");
  for (const r of løse) {
    const i = issues.get(r);
    const merker = [iVindu(i.closed_at) && "ferdig denne uka", iVindu(i.created_at) && "ny denne uka"].filter(Boolean);
    p(`- ${tittel(i)} (${status(i)}${merker.length ? ", " + merker.join(", ") : ""})`, ...commitsFor(r, "  "));
  }
  p("");

  const perEmne = Map.groupBy(utenIssue, (c) => c.emne);
  const felles = [...perEmne].filter(([, liste]) => new Set(liste.map((c) => c.repo)).size >= 3);
  const fellesEmner = new Set(felles.map(([emne]) => emne));
  p("## Samme endring i mange repoer", "");
  if (!felles.length) p("Ingen.");
  for (const [emne, liste] of felles.sort((a, b) => b[1].length - a[1].length)) {
    const kropp = liste[0].kropp ? ` — ${førsteSetning(liste[0].kropp)}` : "";
    p(`- ${emne} (${new Set(liste.map((c) => c.repo)).size} repoer, ${[...new Set(liste.map((c) => c.forfatter))].join(", ")})${kropp}`);
  }
  p("");

  p("## Commits uten issue, per repo", "");
  const resten = utenIssue.filter((c) => !fellesEmner.has(c.emne));
  const vises = resten.filter((c) => !starterMed(c, STØY));
  const perRepo = Map.groupBy(vises, (c) => c.repo);
  for (const [repo, liste] of [...perRepo].sort((a, b) => b[1].length - a[1].length)) {
    p(`### ${repo}`, ...liste.map((c) => commitLinje(c, "")), "");
  }
  p(`Utelatt: ${resten.length - vises.length} commits uten issue som er tester, dokumentasjon, refaktorering, logging eller annen opprydding.`, "");

  p("## Automatiske avhengighetsoppdateringer", "");
  p(`- ${boter.length} bot-commits i ${new Set(boter.map((c) => c.repo)).size} repoer.`);
  const store = new Map();
  for (const c of boter) for (const b of majorBumps(c)) store.set(b, (store.get(b) ?? new Set()).add(c.repo));
  if (store.size) {
    p("- Major-oppgraderinger:");
    for (const [b, r] of [...store].sort()) p(`  - ${b} (${[...r].sort().join(", ")})`);
  } else {
    p("- Ingen major-oppgraderinger.");
  }

  console.log(out.join("\n"));
}

await main();
