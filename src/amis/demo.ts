import { EXERCICES } from '../catalogue/exercices.ts'
import type { AccueilAmis, Commentaire, DansLeFil, Lien, Moi, Personne, ProfilAmi, RecordAmi, SeanceAmie, SeanceDetail } from './types.ts'

/**
 * Faux serveur des amis, avec des personnes inventées. L'appli de test s'en sert parce qu'elle n'écrit jamais en ligne ; les tests aussi.
 * Mêmes actions et mêmes réponses que la fonction `amis` de la base : si l'une change, changer l'autre.
 */
type Demande = Record<string, unknown>
interface Quelquun { id: string; pseudo: string; perso: Personne['perso']; communs: number; tous: number; decale: number; force: number; lien?: Lien }
interface Note { par: string; qui: string; seance: string; le: number }
interface Etat { moi: Moi | null; liens: Record<string, { lien: Lien; le: number; demande: boolean }>; bloques: string[]; bravos: Note[]; mots: (Note & { numero: number; texte: string })[]; photo: string | null; suite: number }

const GENS: Quelquun[] = [
  { id: 'd-sam', pseudo: 'Sam', perso: 'rato', communs: 0, tous: 2, decale: 0, force: 1.15, lien: 'amis' },
  { id: 'd-nora', pseudo: 'Nora', perso: 'livio', communs: 1, tous: 3, decale: 1, force: 0.7, lien: 'amis' },
  { id: 'd-ines', pseudo: 'Inès', perso: 'rato', communs: 1, tous: 3, decale: 2, force: 0.75, lien: 'recue' },
  { id: 'd-malo', pseudo: 'Malo', perso: 'livio', communs: 2, tous: 2, decale: 1, force: 1 },
  { id: 'd-jade', pseudo: 'Jade', perso: 'rato', communs: 1, tous: 4, decale: 0, force: 0.65 },
  { id: 'd-tom', pseudo: 'Tom', perso: 'livio', communs: 0, tous: 3, decale: 2, force: 1.25 },
  { id: 'd-lou', pseudo: 'Lou', perso: 'rato', communs: 0, tous: 5, decale: 3, force: 0.8 },
]
const SEANCES: [string, [string, number][]][] = [
  ['Haut du corps', [['developpe-assis', 60], ['tirage-poitrine', 55], ['developpe-epaules-machine', 35], ['curl-machine', 25]]],
  ['Bas du corps', [['presse', 140], ['extension-jambes', 55], ['leg-curl-assis', 45], ['mollets-presse', 80]]],
  ['Dos et bras', [['rowing-assis', 55], ['tirage-serre', 50], ['curl-machine', 25], ['extension-triceps-corde', 20]]],
]
const JOUR = 86_400_000
const arrondi = (n: number) => Math.round(n / 2.5) * 2.5
const machineDe = (id: string) => EXERCICES.find((e) => e.id === id)?.machineId ?? ''

/** Les séances d'une personne sur 90 jours, de la plus récente à la plus ancienne. Toujours les mêmes pour un jour donné. */
function seancesDe(q: Quelquun, t: number): SeanceAmie[] {
  const auj = Math.floor(t / JOUR), l: SeanceAmie[] = []
  for (let j = auj; j > auj - 90; j--) {
    if ((j + q.decale) % q.tous) continue
    const n = Math.floor((j + q.decale) / q.tous), [nom, exos] = SEANCES[n % SEANCES.length]!
    const debut = j * JOUR + 6 * 3_600_000 + (n % 5) * 1_500_000, palier = Math.floor(j / 15) % 9
    if (debut + 4_000_000 > t) continue
    l.push({ id: `${q.id}-${j}`, nom, debut, fin: debut + 2_900_000 + (n % 7) * 240_000, exercices: exos.map(([exerciceId, kg], i) => {
      const exact = arrondi(kg * q.force) + palier * 2.5, etiquette = String(exact).replace('.', ',')
      return { exerciceId, machineId: machineDe(exerciceId), nom: null, sens: null, series: [8, 10, 9, 8].slice(0, 3 + (i % 2)).map((r, k) => ({ type: 'normale' as const, charge: { exact, etiquette }, reps: r + ((n + k + i) % 3) })) }
    }) })
  }
  return l
}
/** Charges jamais atteintes avant, comme le calcule la base. */
function recordsDe(l: readonly SeanceAmie[]): (RecordAmi & { seance: string })[] {
  const maxi = new Map<string, number>(), r: (RecordAmi & { seance: string })[] = []
  for (const s of l.toReversed()) for (const e of s.exercices) {
    const x = e.series.filter((y) => y.charge && y.reps).toSorted((a, b) => b.charge!.exact - a.charge!.exact || b.reps! - a.reps!)[0], avant = maxi.get(e.exerciceId)
    if (!x) continue
    if (avant !== undefined && x.charge!.exact > avant + 0.05) r.push({ seance: s.id, exerciceId: e.exerciceId, machineId: e.machineId, charge: x.charge!.etiquette, reps: x.reps!, avant })
    maxi.set(e.exerciceId, Math.max(avant ?? 0, x.charge!.exact))
  }
  return r
}
/** Totaux et meilleures charges d'une personne. */
function bilan(toutes: readonly SeanceAmie[], t: number): Pick<ProfilAmi, 'total' | 'jours' | 'seances' | 'meilleurs'> {
  const m = new Map<string, NonNullable<ProfilAmi['meilleurs']>[number] & { exact: number }>()
  for (const x of toutes) for (const y of x.exercices) for (const z of y.series) {
    if (!z.charge || !z.reps) continue
    const a = m.get(y.exerciceId)
    if (!a || z.charge.exact > a.exact) m.set(y.exerciceId, { exerciceId: y.exerciceId, machineId: y.machineId, exact: z.charge.exact, charge: z.charge.etiquette, reps: z.reps, le: x.debut, fois: toutes.filter((o) => o.exercices.some((u) => u.exerciceId === y.exerciceId)).length, nom: null })
  }
  return {
    total: toutes.length, seances: toutes.slice(0, 10), jours: toutes.filter((x) => x.debut > t - 91 * JOUR).map((x) => [x.debut, (x.fin ?? x.debut) - x.debut]),
    meilleurs: [...m.values()].map((x) => ({ exerciceId: x.exerciceId, machineId: x.machineId, charge: x.charge, reps: x.reps, le: x.le, fois: x.fois, nom: null })).toSorted((a, b) => b.fois - a.fois),
  }
}
const MIEN = ['seance', 'profil', 'commenter']
const CODES: Record<string, string> = { 'd-moi': 'K7QMPX4T', 'd-sam': 'SAM2SAM2', 'd-nora': 'NRA3NRA3', 'd-ines': 'NES4NES4', 'd-malo': 'MAL5MAL5', 'd-jade': 'JAD6JAD6', 'd-tom': 'TKM7TKM7', 'd-lou': 'LUU8LUU8' }
export const codeDe = (id: string) => CODES[id] ?? ''

export interface Memoire { lire: () => string | null; ecrire: (t: string) => void }
export function creerDemo(m?: Memoire) {
  let e: Etat = { moi: null, liens: {}, bloques: [], bravos: [], mots: [], photo: null, suite: 1 }
  try { const l = JSON.parse(m?.lire() ?? 'null') as Etat | null; if (l && 'liens' in l) e = l } catch { /* on repart de zéro */ }
  const personne = (id: string): Personne => { const q = GENS.find((x) => x.id === id); return q ? { id, pseudo: q.pseudo, perso: q.perso, v: '' } : { id, pseudo: e.moi?.pseudo ?? '', perso: e.moi?.perso ?? 'rato', v: e.photo ? e.moi?.v ?? '' : '' } }
  const lien = (id: string): Lien => (id === 'd-moi' ? 'moi' : e.liens[id]?.lien ?? '')
  const visibles = () => GENS.filter((q) => !e.bloques.includes(q.id))

  return (quoi: string, d: Demande = {}, t = Date.now()): unknown => {
    const miennes = (d.miennes as SeanceAmie[] | undefined) ?? []
    const erreur = (x: string) => ({ erreur: x })
    const fini = (r: unknown = {}) => { m?.ecrire(JSON.stringify(e)); return r }
    // Sam et Nora réagissent à ma dernière séance : on voit ainsi ce qu'on reçoit.
    const reactions = (id: string) => (e.moi && miennes[0]?.id === id && lien('d-sam') === 'amis' && lien('d-nora') === 'amis' ? { le: (miennes[0].fin ?? miennes[0].debut) + 60_000, texte: 'Propre, continue comme ça.' } : null)
    const detail = (s: SeanceAmie, qui: string, toutes: readonly SeanceAmie[]): SeanceDetail => {
      const r = qui === 'd-moi' ? reactions(s.id) : null
      return { ...s, auteur: personne(qui), records: recordsDe(toutes).filter((x) => x.seance === s.id), bravos: [...(r ? [personne('d-sam')] : []), ...e.bravos.filter((b) => b.seance === s.id).map((b) => personne(b.par))], commentaires: [...(r ? [{ ...personne('d-nora'), numero: 0, texte: r.texte, le: r.le }] : []), ...e.mots.filter((x) => x.seance === s.id).map((x): Commentaire => ({ ...personne(x.par), numero: x.numero, texte: x.texte, le: x.le }))] }
    }
    const commenter = (s: SeanceAmie, qui: string) => { const texte = String(d.texte ?? '').trim().slice(0, 300); if (!texte) return erreur('texte'); e.mots.push({ par: 'd-moi', qui, seance: s.id, le: t, numero: e.suite, texte }); return fini({ numero: e.suite++ }) }
    if (quoi === 'rejoindre') {
      if (e.moi) return {}
      e.moi = { id: 'd-moi', pseudo: String(d.pseudo || 'Alex'), perso: d.perso === 'rato' ? 'rato' : 'livio', v: '', code: codeDe('d-moi'), visible: (d.visible as Moi['visible']) ?? 'tous', partage: d.partage !== false, photo: false, vu: t - 1 }
      for (const q of GENS) if (q.lien) e.liens[q.id] = { lien: q.lien, le: t - 5 * JOUR, demande: false }
      return fini()
    }
    if (quoi === 'accueil' && !e.moi) return { moi: null }
    if (!e.moi) return erreur('absent')
    const moi = e.moi
    if (quoi === 'accueil') {
      // Une demande envoyée est acceptée au bout de vingt secondes : de quoi voir la suite sans attendre personne.
      for (const l of Object.values(e.liens)) if (l.lien === 'envoyee' && t - l.le > 20_000) Object.assign(l, { lien: 'amis', le: t, demande: true })
      const amis = visibles().filter((q) => lien(q.id) === 'amis')
      const fil = amis.flatMap((q) => seancesDe(q, t).map((s): DansLeFil => ({ ...s, qui: q.id, bravos: e.bravos.filter((b) => b.seance === s.id).length, moi: e.bravos.some((b) => b.seance === s.id), commentaires: e.mots.filter((x) => x.seance === s.id).length }))).toSorted((a, b) => b.debut - a.debut).slice(0, 25)
      const r: AccueilAmis = {
        moi,
        amis: amis.map((q) => ({ ...personne(q.id), partage: true, depuis: e.liens[q.id]!.le, demande: e.liens[q.id]!.demande })),
        recues: visibles().filter((q) => lien(q.id) === 'recue').map((q) => ({ ...personne(q.id), le: e.liens[q.id]!.le, communs: q.communs })),
        envoyees: visibles().filter((q) => lien(q.id) === 'envoyee').map((q) => ({ ...personne(q.id), le: e.liens[q.id]!.le })),
        suggestions: visibles().filter((q) => !lien(q.id)).map((q) => ({ ...personne(q.id), communs: q.communs })).toSorted((a, b) => b.communs - a.communs),
        bloques: e.bloques.map((id) => ({ id, pseudo: personne(id).pseudo })),
        fil, records: amis.flatMap((q) => recordsDe(seancesDe(q, t)).map((x) => ({ ...x, qui: q.id }))).filter((x) => fil.some((s) => s.id === x.seance)), nouvelles: [],
      }
      const s = miennes[0], x = s && reactions(s.id)
      if (s && x) r.nouvelles = [{ ...personne('d-nora'), genre: 'commentaire', seance: s.id, nom: s.nom, texte: x.texte, le: x.le + 1, neuf: x.le > moi.vu }, { ...personne('d-sam'), genre: 'bravo', seance: s.id, nom: s.nom, le: x.le, neuf: x.le > moi.vu }]
      return fini(r)
    }
    if (quoi === 'images') return ((d.ids as string[]) ?? []).includes('d-moi') && e.photo && !d.grand ? [{ id: 'd-moi', v: moi.v, image: e.photo }] : []
    if (quoi === 'regler') { Object.assign(moi, Object.fromEntries(['pseudo', 'visible', 'partage'].flatMap((k) => (d[k] === undefined ? [] : [[k, d[k]]])))); return fini() }
    if (quoi === 'mascotte') { moi.perso = d.perso === 'rato' ? 'rato' : 'livio'; return fini() }
    if (quoi === 'photo') { e.photo = (d.photo as string | null) ?? null; moi.photo = !!e.photo; moi.v = e.photo ? `p${t}` : ''; return fini() }
    if (quoi === 'vu') { moi.vu = t; return fini() }
    if (quoi === 'quitter') { e = { moi: null, liens: {}, bloques: [], bravos: [], mots: [], photo: null, suite: 1 }; return fini() }
    if (quoi === 'effacer') { e.mots = e.mots.filter((x) => x.numero !== d.numero); return fini() }

    const parCode = d.code === undefined ? undefined : String(d.code).toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (parCode === moi.code) return erreur('soi')
    if (d.qui === moi.id && MIEN.includes(quoi)) {
      const s = miennes.find((x) => x.id === d.seance)
      if (quoi === 'profil') return { ...personne(moi.id), communs: 0, lien: 'moi', partage: moi.partage, ...bilan(miennes, t) } satisfies ProfilAmi
      if (!s) return erreur('seance')
      return quoi === 'seance' ? detail(s, moi.id, miennes) : commenter(s, moi.id)
    }
    const q = GENS.find((x) => (parCode === undefined ? x.id === d.qui : codeDe(x.id) === parCode))
    if (!q || (e.bloques.includes(q.id) && quoi !== 'bloquer')) return erreur(parCode === undefined ? 'inconnu' : 'code')
    const l = lien(q.id)
    const s = d.seance === undefined ? undefined : seancesDe(q, t).find((x) => x.id === d.seance)
    switch (quoi) {
      case 'chercher': return { ...personne(q.id), communs: q.communs, lien: l }
      case 'profil': return { ...personne(q.id), communs: q.communs, lien: l, ...(l === 'amis' && { depuis: e.liens[q.id]!.le, partage: true, ...bilan(seancesDe(q, t), t) }) } satisfies ProfilAmi
      case 'demander': {
        const nouveau: Lien = l === 'recue' || l === 'amis' ? 'amis' : 'envoyee'
        if (l !== nouveau) e.liens[q.id] = { lien: nouveau, le: t, demande: false }
        return fini({ lien: nouveau, pseudo: q.pseudo })
      }
      case 'repondre': if (l !== 'recue') return erreur('inconnu'); if (d.oui) e.liens[q.id] = { lien: 'amis', le: t, demande: false }; else delete e.liens[q.id]; return fini()
      case 'retirer': delete e.liens[q.id]; return fini()
      case 'bloquer': delete e.liens[q.id]; e.bloques = e.bloques.filter((x) => x !== q.id); if (d.oui) e.bloques.push(q.id); return fini()
      case 'signaler': return {}
    }
    if (!s || l !== 'amis') return erreur('seance')
    if (quoi === 'seance') return detail(s, q.id, seancesDe(q, t))
    if (quoi === 'bravo') { e.bravos = e.bravos.filter((b) => b.seance !== s.id); if (d.oui) e.bravos.push({ par: 'd-moi', qui: q.id, seance: s.id, le: t }); return fini() }
    if (quoi === 'commenter') return commenter(s, q.id)
    return erreur('action')
  }
}
