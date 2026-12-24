// Met l'appli de tout le monde à jour, avec exactement le commit essayé dans l'appli de test.
// Usage : npm run mettre-en-ligne -- --accord   (seulement après un « oui » de Livio pour cette version)
//         --sans-annonce : rien de visible n'a changé, pas de « Quoi de neuf »
//         npm run mettre-en-ligne -- --verifier : relire la version, sans rien pousser
import { execFileSync } from 'node:child_process'
import { commitAppli, git } from './assembler.mjs'
import { api, arreter, lireVersion, SITE, suivreAction, TEST } from './site.mjs'

const commit = git('rev-parse', 'HEAD'), attendu = commitAppli('HEAD').slice(0, 7)
if (!process.argv.includes('--verifier')) {
  if (!process.argv.includes('--accord')) arreter('Livio doit d’abord valider cette version dans l’appli de test. Ensuite : npm run mettre-en-ligne -- --accord')
  if (git('status', '--porcelain')) arreter('Des fichiers ne sont pas commités : rien n’est publié.')
  // Chaque mise à jour s'annonce dans l'appli (« Quoi de neuf », src/ui/nouveautes.ts).
  const annonce = (ou) => { try { return git('show', `${ou}:src/ui/nouveautes.ts`).match(/^\s+id: '([^']+)'/m)?.[1] } catch { return undefined } }
  if (annonce('HEAD') === annonce('origin/main') && !process.argv.includes('--sans-annonce')) arreter('Rien de neuf à annoncer : ajouter une entrée en tête de src/ui/nouveautes.ts, ou --sans-annonce si rien ne se voit.')
  const test = await lireVersion(TEST, attendu)
  if (!test.includes(attendu)) arreter(`L’appli de test affiche « ${test || 'rien'} », pas ${attendu} : ce n’est pas la version essayée.`)
  const verifie = api('actions/runs?event=workflow_dispatch&status=success&per_page=30').x?.workflow_runs?.some((r) => r.display_title.startsWith('Test ') && commitAppli(r.display_title.slice(5)).slice(0, 7) === attendu)
  if (!verifie) arreter('Aucune action verte pour cette version dans l’appli de test.')
  const depuis = Date.now()
  execFileSync('git', ['push', 'origin', 'HEAD:main'], { stdio: 'inherit' })
  const a = await suivreAction(`Appli ${commit}`, depuis)
  if (a.conclusion !== 'success') arreter(`ACTION : ${a.conclusion} ${a.url}`)
}
const version = await lireVersion(SITE, attendu)
if (!version.includes(attendu)) arreter(`PAS EN LIGNE : le site affiche « ${version || 'rien'} », attendu ${attendu}.`)
console.log(`EN LIGNE : ${version}\nAppli : ${SITE}\nAdmin : ${SITE}admin/`)
