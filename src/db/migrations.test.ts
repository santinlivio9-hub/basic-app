import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { SUIVIES } from './suivi.ts'

it('la base en ligne admet exactement les tables suivies', () => {
  // La dernière migration qui écrit cette règle est celle qui compte.
  const sql = readdirSync('supabase/migrations').sort().map((f) => readFileSync(`supabase/migrations/${f}`, 'utf8')).join('\n')
  const liste = [...sql.matchAll(/nom_table not in \(([^)]*)\)/g)].at(-1)![1]!
  expect([...liste.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort()).toEqual([...SUIVIES].sort())
})
