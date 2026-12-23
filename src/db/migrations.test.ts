import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { SUIVIES } from './suivi.ts'

it('la base en ligne admet exactement les tables suivies', () => {
  const sql = readFileSync('supabase/migrations/20261223010000_securite.sql', 'utf8')
  const liste = /nom_table not in \(([^)]*)\)/.exec(sql)![1]!
  expect([...liste.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort()).toEqual([...SUIVIES].sort())
})
