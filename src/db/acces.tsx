import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, use, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { lireAcces, type Acces, type Droits } from '../domaine/premium.ts'
import { nomLocal } from '../essai.ts'
import { useMaintenant } from '../ui/hooks.ts'
import { db } from './base.ts'

// L'administrateur a tout ; cette marque, sur son téléphone seulement, lui montre l'appli comme la voit un compte gratuit.
const APERCU = nomLocal('fonte-apercu-gratuit')
const suivis = new Set<() => void>()
const enApercu = () => { try { return localStorage.getItem(APERCU) === 'oui' } catch { return false } }
export function voirEnGratuit(oui: boolean): void {
  try { if (oui) localStorage.setItem(APERCU, 'oui'); else localStorage.removeItem(APERCU) } catch { /* navigation privée */ }
  suivis.forEach((f) => f())
}
export const useApercu = (): boolean => useSyncExternalStore((f) => { suivis.add(f); return () => suivis.delete(f) }, enApercu)

/** Droits gardés sur le téléphone, en texte : tant qu'ils ne changent pas, rien ne se redessine. Vide sans compte relié. */
const lireTexte = async (): Promise<string> => { const c = await db.compte.get('compte'); return c?.connecte ? JSON.stringify(c.droits ?? null) : '' }
function versAcces(texte: string, t: number, apercu: boolean): Acces {
  const d = texte ? JSON.parse(texte) as Droits | null : null
  return { ...lireAcces(d && apercu && d.hote ? { ...d, hote: false, vie: false, jusqua: null, objets: [] } : d, t), compte: !!texte }
}
/** Pour une action, hors de l'affichage. */
export const accesActuel = async (): Promise<Acces> => versAcces(await lireTexte(), Date.now(), enApercu())

const Contexte = createContext<Acces>(lireAcces(null, 0))
export function FournisseurAcces({ children }: { children: ReactNode }) {
  const texte = useLiveQuery(lireTexte) ?? ''
  const apercu = useApercu()
  // Une heure de précision suffit pour la fin d'un abonnement.
  const heure = Math.floor(useMaintenant(true, 60_000) / 3_600_000)
  const acces = useMemo(() => versAcces(texte, Math.max(Date.now(), heure * 3_600_000), apercu), [texte, heure, apercu])
  return <Contexte value={acces}>{children}</Contexte>
}
export const useAcces = (): Acces => use(Contexte)
