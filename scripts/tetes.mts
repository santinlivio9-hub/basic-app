/*
 * Règle la tête des mascottes sur chaque machine : elle est deux fois plus grosse que celle du mannequin.
 * Pour chaque machine, on cherche la plus petite correction (inclinaison, avancée, montée, taille) qui la sort
 * des dossiers, des barres et du sol pendant tout le mouvement. Écrit src/mascotte/tetes.ts. Usage : npm run tetes
 */
import { writeFileSync } from 'node:fs'
import { chercher } from '../src/mascotte/degager.ts'
import { MODELES_3D } from '../src/scene3d/machines/index.ts'

const r: string[] = [], sac: string[] = [], cape: string[] = []
for (const id of Object.keys(MODELES_3D)) {
  const t = chercher(MODELES_3D[id]!())
  console.log(id.padEnd(28), JSON.stringify(t.tete), t.reste, t.sac ? 'dos pris' : '', t.cape ? 'siège' : '')
  if (t.sac) sac.push(id)
  if (t.cape) cape.push(id)
  if (JSON.stringify(t.tete) !== '{"e":0.8,"i":0,"a":0,"h":0}') r.push(`  '${id}': { e: ${t.tete.e}, i: ${t.tete.i}, a: ${t.tete.a}, h: ${t.tete.h} },`)
}
writeFileSync('src/mascotte/tetes.ts', `import type { Tete } from './machine.ts'\n\n/** Fait par \`npm run tetes\`, ne pas modifier à la main. Une machine absente garde la tête droite. */\nexport const TETES: Record<string, Tete> = {\n${r.join('\n')}\n}\n\nconst liste = (l: string) => new Set(l.split(' '))\n/** Quelque chose touche le dos : le sac et les ailes restent au vestiaire. */\nexport const DOS_PRIS = liste('${sac.join(' ')}')\n/** Siège, banc ou montant derrière le corps : la cape aussi, et la queue de Rato se range sur le côté. */\nexport const DERRIERE_PRIS = liste('${cape.join(' ')}')\n`)
