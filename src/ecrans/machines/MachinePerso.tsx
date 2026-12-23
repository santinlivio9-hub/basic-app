import { reduirePhoto } from '../../ui/photo.ts'
import { useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { GROUPES, MUSCLES, type Muscle } from '../../catalogue/muscles.ts'
import type { ReglesCharge, TypeMachine, Zone } from '../../catalogue/types.ts'
import { basculerMachine } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { ExercicePerso, MachinePerso as M } from '../../db/types.ts'
import { uid } from '../../domaine/seance.ts'
import { FOURCHETTE_DEFAUT } from '../../domaine/types.ts'
import { Bouton, Champ, EnTete, Erreur, PageSecondaire, Puce } from '../../ui/base.tsx'
import { useReste } from '../boutique/limite.ts'
import { usePhoto } from '../../ui/Vignette.tsx'

const TYPES: { v: TypeMachine; nom: string; zone: Zone; pas: string }[] = [
  { v: 'pile', nom: 'Pile de plaques', zone: 'guidees', pas: '5' },
  { v: 'disques', nom: 'À disques', zone: 'disques', pas: '2,5' },
  { v: 'poulie', nom: 'Poulie', zone: 'poulies', pas: '5' },
  { v: 'libre', nom: 'Poids libre', zone: 'libres', pas: '2' },
  { v: 'corps', nom: 'Poids du corps', zone: 'corps', pas: '2,5' },
  { v: 'cardio', nom: 'Cardio', zone: 'cardio', pas: '' },
]

function regles(type: TypeMachine, pas: number): ReglesCharge {
  if (type === 'cardio') return { mode: 'aucune' }
  if (type === 'corps') return { mode: 'corps', pas, max: 80 }
  if (type === 'disques') return { mode: 'disques', vide: null, pas, max: 400 }
  return { mode: 'pile', regles: { unite: 'kg', premier: pas, pas, nombre: Math.min(60, Math.ceil(150 / pas)) } }
}

/** Réduit la photo avant de l'enregistrer : 900 px suffisent et la base reste légère. */
async function reduire(f: File): Promise<Blob> {
  const c = await reduirePhoto(f, 900)
  return new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error('photo'))), 'image/jpeg', 0.82))
}

export default function MachinePerso() {
  const { id } = useParams()
  const d = useDonnees()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const existante = id ? (d.machine(id) as M | undefined) : undefined
  const [nom, setNom] = useState(existante?.nomFr ?? params.get('nom') ?? '')
  const [type, setType] = useState<TypeMachine>(existante?.type ?? 'pile')
  const [pas, setPas] = useState('5')
  const [principaux, setPrincipaux] = useState<Muscle[]>(existante?.muscles.principaux ?? [])
  const [photo, setPhoto] = useState<Blob | undefined>(existante?.photo)
  const [erreur, setErreur] = useState('')
  const entree = useRef(false)
  const apercu = usePhoto(photo)
  const n = Number(pas.replace(',', '.'))
  const reste = useReste('exercices')
  const pret = nom.trim() && principaux.length && (type === 'cardio' || n > 0 || existante)

  const garder = async () => {
    const t = TYPES.find((x) => x.v === type)!
    const muscles = { principaux, secondaires: existante?.muscles.secondaires.filter((m) => !principaux.includes(m)) ?? [] }
    if (existante) {
      await db.machinesPerso.update(existante.id, { nomFr: nom.trim(), muscles, photo })
      await db.exercicesPerso.where('machineId').equals(existante.id).modify({ nomFr: nom.trim(), muscles })
      return void nav(-1)
    }
    const machine: M = {
      id: uid(), nomFr: nom.trim(), nomEn: '', alias: [], zone: t.zone, type, statut: 'a_verifier', muscles, reglages: type === 'cardio' ? ['Résistance'] : type === 'pile' || type === 'disques' ? ['Siège', 'Dossier'] : [],
      charges: regles(type, n), consignes: [], erreurs: [], modele3d: null, perso: true, creeLe: Date.now(), ...(photo ? { photo } : {}),
    }
    const exo: ExercicePerso = {
      id: uid(), nomFr: nom.trim(), nomEn: '', alias: [], machineId: machine.id, avec: [], muscles, mesure: type === 'cardio' ? 'cardio' : 'charge', facteurVolume: 1, parCote: false,
      reposS: type === 'cardio' ? 0 : 90, fourchette: FOURCHETTE_DEFAUT, perso: true, creeLe: Date.now(),
    }
    await db.transaction('rw', db.machinesPerso, db.exercicesPerso, async () => { await db.machinesPerso.add(machine); await db.exercicesPerso.add(exo) })
    await basculerMachine(d.club.id, machine.id)
    void nav(`/machines/${machine.id}`, { replace: true })
  }

  // La place se vérifie en arrivant : la machine qu'on vient d'ajouter ne doit pas fermer la page.
  if (!existante && !entree.current) { if (!reste) return null; if (!reste.place) return <Navigate to="/premium?pour=exercices" replace />; entree.current = true }

  return (
    <PageSecondaire>
      <EnTete titre={existante ? 'Modifier la machine' : 'Ajouter une machine'} retour="/machines" />
      <Champ nom="Nom" valeur={nom} onChange={setNom} maxLength={60} placeholder="Pull-over à la machine" autoFocus={!existante} />
      {!existante && (
        <fieldset className="mb-4">
          <legend className="mb-1.5 px-1 text-[15px] font-semibold">Type</legend>
          <div className="flex flex-wrap gap-2">{TYPES.map((t) => <Puce key={t.v} actif={type === t.v} onClick={() => { setType(t.v); setPas(t.pas) }}>{t.nom}</Puce>)}</div>
        </fieldset>
      )}
      <fieldset className="mb-4">
        <legend className="mb-1.5 px-1 text-[15px] font-semibold">Muscles principaux</legend>
        <div className="grid gap-2">
          {GROUPES.map((g) => (
            <div key={g.id} className="flex flex-wrap gap-2">{g.muscles.map((m) => <Puce key={m} actif={principaux.includes(m)} onClick={() => setPrincipaux(principaux.includes(m) ? principaux.filter((x) => x !== m) : [...principaux, m])}>{MUSCLES[m]}</Puce>)}</div>
          ))}
        </div>
      </fieldset>
      {!existante && type !== 'cardio' && <Champ nom="Pas de charge, en kg" inputMode="decimal" valeur={pas} onChange={setPas} aide="Écart entre deux crans. Tu pourras noter les crans exacts ensuite, dans la fiche." />}
      <div className="mb-5">
        <p className="mb-1.5 px-1 text-[15px] font-semibold">Photo, facultative</p>
        {apercu && <img src={apercu} alt="Aperçu" className="mb-2 max-h-52 rounded-l object-cover" />}
        <div className="flex gap-2">
          <label className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full touche font-semibold focus-within:outline-3 focus-within:outline-accent-texte active:bg-surface-2">
            {apercu ? 'Changer la photo' : 'Prendre ou choisir une photo'}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setPhoto(await reduire(f)); setErreur('') } catch { setErreur('Cette image ne peut pas être lue. Essaie une photo JPEG.') } }} />
          </label>
          {photo && <Bouton variante="danger" onClick={() => setPhoto(undefined)}>Retirer</Bouton>}
        </div>
        {erreur && <Erreur>{erreur}</Erreur>}
      </div>
      <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={!pret} onClick={() => void garder()}>{existante ? 'Enregistrer' : 'Ajouter à mon club'}</Bouton>
    </PageSecondaire>
  )
}
