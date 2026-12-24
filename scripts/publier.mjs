// Lint, types, build et tests unitaires en même temps, puis les tests Playwright. Pousse la branche de travail seulement si tout passe.
// L'appli elle-même (main) ne change que par `npm run mettre-en-ligne`, après l'accord de Livio.
import { spawn } from 'node:child_process'

const lancer = (cmd) => new Promise((ok, non) => {
  const debut = Date.now()
  let sortie = ''
  const p = spawn(cmd, { shell: true })
  p.stdout.on('data', (d) => { sortie += d })
  p.stderr.on('data', (d) => { sortie += d })
  p.on('error', non)
  p.on('close', (code) => {
    console.log(`\n${code === 0 ? 'OK' : 'ÉCHEC'} : ${cmd} (${Math.round((Date.now() - debut) / 1000)} s)\n${code === 0 ? sortie.split('\n').slice(-8).join('\n') : sortie}`)
    if (code === 0) ok(); else non(new Error(cmd))
  })
})

try {
  const r = await Promise.allSettled(['npm run lint', 'npm run build', 'npm run test'].map(lancer))
  if (r.some((x) => x.status === 'rejected')) throw new Error('vérifications')
  await lancer('npm run e2e')
  await lancer('git push -u origin HEAD')
} catch (e) {
  console.error(`\nRien n’est poussé : ${e.message}`)
  process.exit(1)
}
