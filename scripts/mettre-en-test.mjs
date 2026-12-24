// Met la branche de travail dans l'appli de test. L'appli de tout le monde ne bouge pas : c'est vérifié avant et après.
// Usage : npm run mettre-en-test   (tout doit être commité ; ne rien modifier tant que « OK : git push -u origin HEAD » n'est pas affiché)
//         npm run mettre-en-test -- --pousse   : la branche est déjà vérifiée et poussée
import { spawnSync } from 'node:child_process'
import { commitAppli, git } from './assembler.mjs'
import { api, arreter, lireVersion, SITE, suivreAction, TEST } from './site.mjs'

if (git('status', '--porcelain')) arreter('Des fichiers ne sont pas commités : rien n’est publié.')
if (!process.argv.includes('--pousse') && spawnSync('npm', ['run', 'publier'], { stdio: 'inherit' }).status !== 0) process.exit(1)

const commit = git('rev-parse', 'HEAD'), attendu = commitAppli('HEAD').slice(0, 7), avant = await lireVersion(SITE), depuis = Date.now()
const d = api('actions/workflows/deployer.yml/dispatches', '-X', 'POST', '-f', 'ref=main', '-f', `inputs[essai]=${commit}`)
if (!d.ok) arreter(`L’action n’a pas démarré : ${d.erreur}`)
const a = await suivreAction(`Test ${commit}`, depuis)
const [test, apres] = await Promise.all([lireVersion(TEST, attendu), lireVersion(SITE)])
if (apres !== avant) arreter(`ATTENTION : l’appli affichait « ${avant} », elle affiche « ${apres} ».`)
if (!test.includes(attendu)) arreter(`PAS EN TEST : on lit « ${test || 'rien'} », attendu ${attendu}. Action : ${a.conclusion} ${a.url}`)
if (a.conclusion !== 'success') arreter(`EN TEST, mais l’action est ${a.conclusion} : ${a.url}`)
console.log(`EN TEST : ${test}\nTest : ${TEST}\nAdmin de test : ${TEST}admin/\nAppli inchangée : ${apres}`)
