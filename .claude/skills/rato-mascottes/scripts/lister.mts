// Réécrit garde-robe.md depuis le code. Usage, à la racine du dépôt : node .claude/skills/rato-mascottes/scripts/lister.mts
import { readFileSync, writeFileSync } from 'node:fs'
import { RAYONS, TENUES } from '../../../../src/mascotte/garderobe.ts'
import { HUMEURS, POSES, VISAGES } from '../../../../src/mascotte/poses.ts'

const code = readFileSync(new URL('../../../../src/mascotte/Fond.tsx', import.meta.url), 'utf8')
const fonds = [...code.slice(code.indexOf('export const FONDS'), code.indexOf('export const decorPremium')).matchAll(/id: '([^']+)', nom: '([^']+)'(, premium)?/g)]
const familles = [...new Set(TENUES.map((t) => t.famille))]
const texte = `# Garde-robe de Livio et Rato

Écrit par \`scripts/lister.mts\` depuis le code : ne pas corriger à la main. Entre parenthèses, l'identifiant à utiliser.

## Habits par rayon
${Object.entries(RAYONS).map(([r, l]) => `\n**${r}** (${l.length}) : ${l.map((a) => `${a.nom} (\`${a.id}\`)`).join(', ')}`).join('\n')}

## Tenues prêtes (${TENUES.length})
${familles.map((f) => `\n**${f}** : ${TENUES.filter((t) => t.famille === f).map((t) => `${t.nom} (\`${t.id}\`)`).join(', ')}`).join('\n')}

## Fonds (${fonds.length})

${fonds.map((m) => `${m[2]} (\`${m[1]}\`${m[3] ? ', Premium' : ''})`).join(', ')}

## Poses et visages

- Poses : ${Object.keys(POSES).join(', ')}
- Visages : ${Object.keys(VISAGES).join(', ')}
- Humeurs (pose + visage) : ${Object.keys(HUMEURS).join(', ')}
`
writeFileSync(new URL('../garde-robe.md', import.meta.url), texte)
console.log(`${Object.values(RAYONS).flat().length} articles, ${TENUES.length} tenues, ${fonds.length} fonds`)
