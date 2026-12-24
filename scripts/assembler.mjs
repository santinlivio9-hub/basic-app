// Assemble le site : l'appli à la racine, l'appli de test sous admin/test/.
// Usage : node scripts/assembler.mjs <commit de l'appli> <commit du test> <dossier de sortie>
// L'appli est reconstruite à l'identique : si un seul de ses fichiers diffère de ceux en ligne, tout s'arrête,
// car une différence proposerait une mise à jour à tout le monde.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim()
/** Dernier commit qui change l'appli elle-même : un changement de règle ou de script ne fait pas de nouvelle version. */
export const commitAppli = (ref) => git('log', '-1', '--format=%H', ref, '--', '.', ...['.github', '.claude', 'scripts', 'docs', 'e2e', 'playwright.config.ts', '*.test.ts', '*.md'].map((x) => `:(exclude)${x}`))

/** Sous `admin/` : c'est le seul endroit du site que l'appli déjà installée ne capte pas (`navigateFallbackDenylist`). */
export const CHEMIN_ESSAI = 'admin/test/'
/** Version en ligne avant l'appli de test : elle affichait l'heure de construction, qu'on lui redonne. À retirer une fois remplacée. */
const FIGEE = { commit: 'e261d950432a49d1cda787d3ae97c26c197a74c4', date: '2026-12-23T23:29:30Z' }

function construire(commit, base, sortie, essai) {
  const d = mkdtempSync(join(tmpdir(), 'rato-'))
  try {
    git('worktree', 'add', '--detach', '--force', d, commit)
    const memes = readFileSync('package-lock.json', 'utf8') === readFileSync(join(d, 'package-lock.json'), 'utf8')
    if (memes) symlinkSync(resolve('node_modules'), join(d, 'node_modules')); else execFileSync('npm', ['ci'], { cwd: d, stdio: 'inherit' })
    if (commit === FIGEE.commit) { const f = join(d, 'vite.config.ts'); writeFileSync(f, readFileSync(f, 'utf8').replace('new Date()', `new Date('${FIGEE.date}')`)) }
    execFileSync('npx', ['vite', 'build', '--outDir', resolve(sortie), '--emptyOutDir', '--logLevel', 'warn'], { cwd: d, stdio: 'inherit', env: { ...process.env, GITHUB_SHA: commit, BASE_PATH: base, ESSAI: essai ? '1' : '' } })
  } finally {
    git('worktree', 'remove', '--force', d)
    rmSync(d, { recursive: true, force: true })
  }
}

/** Contenu en ligne, ou rien si le fichier n'y est pas. Une panne passagère (503, coupure) se réessaie : elle ne dit rien du fichier. */
async function lire(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { cache: 'no-store' })
      if (r.ok) return Buffer.from(await r.arrayBuffer())
      if (r.status === 404) return null
      if (i >= 4) throw new Error(`${url} : ${r.status}`)
    } catch (e) { if (i >= 4) throw e }
    await new Promise((ok) => { setTimeout(ok, 1000 * (i + 1)) })
  }
}

/** Fichiers de `dossier` qui ne sont pas, à l'octet près, sur le site. */
async function differents(dossier, site) {
  const l = readdirSync(dossier, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(dossier.length + 1))
  const d = []
  let i = 0
  await Promise.all(Array.from({ length: 12 }, async () => { while (i < l.length) { const f = l[i++]; const b = await lire(site + f); if (!b?.equals(readFileSync(join(dossier, f)))) d.push(f) } }))
  return { total: l.length, d }
}

/** Version de l'appli en ligne : son commit court, ou rien si le site n'a pas d'appli (pendant une publication). */
export async function enLigne(site) {
  const v = await lire(`${site}version.txt`)
  if (v) return v.toString().trim()
  return (await lire(`${site}sw.js`)) ? FIGEE.commit.slice(0, 7) : ''
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [appli, essai] = process.argv.slice(2, 4).map(commitAppli), sortie = resolve(process.argv[4])
  const [proprietaire, depot] = git('remote', 'get-url', 'origin').replace(/\.git$/, '').split(/[/:]/).slice(-2)
  const site = `https://${proprietaire}.github.io/${depot}/`
  if (existsSync(sortie)) throw new Error(`${sortie} existe déjà`)
  construire(appli, `/${depot}/`, sortie, false)
  // Après un push sur main, GitHub remplace le site par le code brut au même moment : rien à comparer, et s'arrêter le laisserait en panne.
  const avant = process.env.GITHUB_EVENT_NAME === 'push' ? '' : await enLigne(site)
  if (avant === appli.slice(0, 7)) {
    const { total, d } = await differents(sortie, site)
    if (d.length) { console.error(`ARRÊT : ${d.length} fichiers sur ${total} diffèrent de l'appli en ligne (${d.slice(0, 5).join(', ')}). Rien n'est publié.`); process.exit(1) }
    console.log(`Appli ${avant} : ${total} fichiers identiques à ceux en ligne, aucune mise à jour proposée.`)
  } else console.log(`Appli : ${avant || 'site en cours de publication'} → ${appli.slice(0, 7)}`)
  // Un commit d'avant l'appli de test écrirait dans la base de l'appli : pas d'appli de test pour lui.
  if (!git('ls-tree', '--name-only', essai, 'src/essai.ts')) { console.log('Test : aucun, ce commit ne le permet pas.'); process.exit(0) }
  const t = mkdtempSync(join(tmpdir(), 'rato-test-'))
  construire(essai, `/${depot}/${CHEMIN_ESSAI}`, t, true)
  cpSync(t, join(sortie, CHEMIN_ESSAI), { recursive: true })
  rmSync(t, { recursive: true, force: true })
  console.log(`Test : ${essai.slice(0, 7)}`)
}
