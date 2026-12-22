import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { NOMS_ZONES, type Zone } from '../../catalogue/types.ts'
import { basculerMachine, majClub, majPrefs } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { DISQUES_DEFAUT } from '../../domaine/disques.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { Bouton, Champ, EnTete, Feuille, PageSecondaire, Puce } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

export default function EcranClub() {
  const { id } = useParams()
  const d = useDonnees()
  const nav = useNavigate()
  const c = d.clubs.find((x) => x.id === id)
  const [nom, setNom] = useState(c?.nom ?? '')
  const [sur, setSur] = useState(false)
  if (!c) return <Navigate to="/moi" replace />
  const coche = new Set(c.machines)
  const quitter = () => { if (nom.trim() && nom.trim() !== c.nom) void majClub(c.id, { nom: nom.trim() }) }
  const disques = [...new Set([...DISQUES_DEFAUT, ...c.disques])].sort((a, b) => b - a)
  return (
    <PageSecondaire>
      <EnTete titre="Mon club" retour="/moi" />
      <Champ nom="Nom du club" valeur={nom} onChange={setNom} onBlur={quitter} maxLength={40} />

      <h2 className="mb-2 text-xl">Disques disponibles</h2>
      <div className="mb-6 flex flex-wrap gap-2">
        {disques.map((x) => <Puce key={x} actif={c.disques.includes(x)} onClick={() => void majClub(c.id, { disques: c.disques.includes(x) ? c.disques.filter((y) => y !== x) : [...c.disques, x].sort((a, b) => b - a) })}>{nombreFr(x, 2)} kg</Puce>)}
      </div>

      <h2 className="text-xl">Machines présentes</h2>
      <p className="mb-2 text-encre-2">{c.machines.length} cochées sur {d.machines.length}. Le plus simple : le faire une fois en marchant dans la salle.</p>
      {(Object.keys(NOMS_ZONES) as Zone[]).map((z) => {
        const l = d.machines.filter((m) => m.zone === z)
        const tout = l.every((m) => coche.has(m.id))
        return (
          <section key={z} className="mb-5">
            <div className="flex items-center justify-between border-b border-trait">
              <h3 className="text-[17px]">{NOMS_ZONES[z]}</h3>
              <button type="button" className="min-h-12 pl-4 font-semibold text-accent-texte" onClick={() => void majClub(c.id, { machines: tout ? c.machines.filter((x) => !l.some((m) => m.id === x)) : [...new Set([...c.machines, ...l.map((m) => m.id)])] })}>{tout ? 'Tout décocher' : 'Tout cocher'}</button>
            </div>
            {l.map((m) => (
              <button key={m.id} type="button" role="checkbox" aria-checked={coche.has(m.id)} onClick={() => void basculerMachine(c.id, m.id)} className="flex min-h-[68px] w-full items-center gap-3 border-b border-trait py-1.5 text-left active:bg-surface">
                <VignetteMachine machine={m} className="size-14 bg-surface" />
                <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{m.nomFr}</span><span className="block text-sm text-encre-2">{m.nomEn}</span></span>
                <span className={`grid size-7 place-items-center rounded-s border-2 ${coche.has(m.id) ? 'border-accent bg-accent text-sur-accent' : 'border-encre-2'}`}>{coche.has(m.id) && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
              </button>
            ))}
          </section>
        )
      })}
      {d.clubs.length > 1 && <Bouton variante="danger" icone="corbeille" className="w-full" onClick={() => setSur(true)}>Supprimer ce club</Bouton>}
      {sur && (
        <Feuille ouvert titre={`Supprimer ${c.nom} ?`} onFermer={() => setSur(false)}>
          <p className="mb-4">Les réglages et les crans notés dans ce club seront perdus. Tes séances sont gardées.</p>
          <div className="grid gap-2">
            <Bouton variante="danger" className="bg-surface-2" onClick={async () => {
              await db.transaction('rw', db.clubs, db.reglagesMachine, db.prefs, async () => {
                await db.reglagesMachine.where('clubId').equals(c.id).delete()
                await db.clubs.delete(c.id)
                if (d.club.id === c.id) await majPrefs({ clubActifId: d.clubs.find((x) => x.id !== c.id)!.id })
              })
              void nav('/moi', { replace: true })
            }}>Supprimer</Bouton>
            <Bouton variante="principal" onClick={() => setSur(false)}>Garder</Bouton>
          </div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
