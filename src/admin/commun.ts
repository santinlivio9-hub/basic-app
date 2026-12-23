import { useState } from 'react'
import { premier } from '../domaine/dates.ts'
import { dire, finie, type Membre } from './serveur.ts'

export type Rate = (x: unknown) => void
export const nomDe = (m: Membre) => [m.prenom, m.nom].filter(Boolean).join(' ') || m.email
export const date = (x: string | number, heure = false) => premier(new Date(x).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', ...(heure && { hour: '2-digit', minute: '2-digit' }) }))
export function ilYA(x: string | number | null): string {
  if (x === null) return 'jamais'
  const j = Math.floor((Date.now() - new Date(x).getTime()) / 86_400_000)
  return j < 1 ? 'aujourd’hui' : j === 1 ? 'hier' : j < 60 ? `il y a ${j} jours` : date(x)
}
export const nombre = (n: number, un: string, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`

/** Une action à la fois. Session finie : retour à la porte ; sinon l'erreur s'affiche sur place. */
export function useFaire(rate: Rate) {
  const [occupe, occuper] = useState(false)
  const [erreur, setErreur] = useState('')
  const faire = async (f: () => Promise<void>) => {
    if (occupe) return
    occuper(true)
    setErreur('')
    try { await f() } catch (x) { if (finie(x)) rate(x); else setErreur(dire(x)) } finally { occuper(false) }
  }
  return { occupe, erreur, setErreur, faire }
}
