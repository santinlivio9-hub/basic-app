import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { NOMS_ZONES, type Zone } from '../../catalogue/types.ts'
import { basculerMachine, majClub, supprimerClub } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { DISQUES_DEFAUT } from '../../domaine/disques.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { Bouton, Champ, Coche, EnTete, Feuille, PageSecondaire, Puce, Section } from '../../ui/base.tsx'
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

      <Section titre="Disques disponibles">
      <div className="flex flex-wrap gap-2">
        {disques.map((x) => <Puce key={x} actif={c.disques.includes(x)} onClick={() => void majClub(c.id, { disques: c.disques.includes(x) ? c.disques.filter((y) => y !== x) : [...c.disques, x].sort((a, b) => b - a) })}>{nombreFr(x, 2)} kg</Puce>)}
      </div>
      </Section>

      <Section titre="Machines présentes" droite={`${c.machines.length} sur ${d.machines.length}`}>
      <p className="mb-2 px-1 text-encre-2">Le plus simple : le faire une fois en marchant dans la salle.</p>
      </Section>
      {(Object.keys(NOMS_ZONES) as Zone[]).map((z) => {
        const l = d.machines.filter((m) => m.zone === z)
        const tout = l.every((m) => coche.has(m.id))
        return (
          <section key={z} className="mb-5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[17px]">{NOMS_ZONES[z]}</h3>
              <button type="button" className="min-h-12 pl-4 font-semibold text-accent-texte" onClick={() => void majClub(c.id, { machines: tout ? c.machines.filter((x) => !l.some((m) => m.id === x)) : [...new Set([...c.machines, ...l.map((m) => m.id)])] })}>{tout ? 'Tout décocher' : 'Tout cocher'}</button>
            </div>
            <div className="groupe">
            {l.map((m) => (
              <button key={m.id} type="button" role="checkbox" aria-checked={coche.has(m.id)} onClick={() => void basculerMachine(c.id, m.id)} className="flex min-h-[76px] w-full items-center gap-3 py-2 pr-4 pl-2 text-left active:bg-surface-2">
                <VignetteMachine machine={m} className="h-[60px] w-[72px]" />
                <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{m.nomFr}</span><span className="block text-[15px] leading-snug text-encre-2">{m.nomEn}</span></span>
                <Coche actif={coche.has(m.id)} />
              </button>
            ))}
            </div>
          </section>
        )
      })}
      {d.clubs.length > 1 && <Bouton variante="danger" icone="corbeille" className="w-full" onClick={() => setSur(true)}>Supprimer ce club</Bouton>}
      {sur && (
        <Feuille ouvert titre={`Supprimer ${c.nom} ?`} onFermer={() => setSur(false)}>
          <p className="mb-5 px-1">Les réglages et les crans notés dans ce club seront perdus. Tes séances sont gardées.</p>
          <div className="grid gap-2">
            <Bouton variante="danger" onClick={async () => {
              await supprimerClub(c.id, d.clubs.find((x) => x.id !== c.id)!.id)
              void nav('/moi', { replace: true })
            }}>Supprimer</Bouton>
            <Bouton variante="principal" onClick={() => setSur(false)}>Garder</Bouton>
          </div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
