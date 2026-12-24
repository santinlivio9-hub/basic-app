// Remplace le client Supabase des fonctions en ligne pendant leurs tests : quelques tables en mémoire, sans réseau.
type Ligne = Record<string, unknown>
export const base: { tables: Record<string, Ligne[]>; personnes: Record<string, string>; appels: [nom: string, args: Ligne][]; rpc: Record<string, (args: Ligne) => unknown> } = { tables: {}, personnes: {}, appels: [], rpc: {} }

function lire(table: string) {
  let l = base.tables[table] ?? [], neuf: Ligne | null = null
  const q = {
    select: () => q,
    update: (x: Ligne) => { neuf = x; return q },
    insert: (x: Ligne) => { (base.tables[table] ??= []).push(x); return q },
    eq: (k: string, v: unknown) => { l = l.filter((x) => x[k] === v); return q },
    is: (k: string, v: unknown) => { l = l.filter((x) => (x[k] ?? null) === v); return q },
    single: () => Promise.resolve(l[0] ? { data: l[0], error: null } : { data: null, error: new Error('vide') }),
    maybeSingle: () => Promise.resolve({ data: l[0] ?? null, error: null }),
    // Le vrai client se lit aussi avec `await`, sans méthode finale.
    // oxlint-disable-next-line unicorn/no-thenable
    then: (ok: (x: { data: Ligne[]; error: null }) => unknown) => { if (neuf) for (const x of l) Object.assign(x, neuf); return ok({ data: l, error: null }) },
  }
  return q
}
export const createClient = () => ({
  from: lire,
  rpc: (nom: string, args: Ligne) => { base.appels.push([nom, args]); return Promise.resolve({ data: base.rpc[nom]?.(args) ?? null, error: null }) },
  auth: { getUser: (jeton: string) => Promise.resolve({ data: { user: base.personnes[jeton] ? { id: base.personnes[jeton] } : null } }) },
})
