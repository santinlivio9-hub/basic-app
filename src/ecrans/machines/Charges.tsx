import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { cransDe } from '../../catalogue/charges.ts'
import { majReglage } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { charge, genererCrans, nombreFr, type Unite } from '../../domaine/crans.ts'
import type { Charge } from '../../domaine/types.ts'
import { AVerifier, Bouton, BoutonIcone, CHAMP, Champ, EnTete, PageSecondaire, PiedDePage, Section, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

const lire = (t: string): number | null => { const n = Number(t.trim().replace(',', '.')); return t.trim() && Number.isFinite(n) && n >= 0 ? n : null }

export default function Charges() {
  const { id = '' } = useParams()
  const d = useDonnees()
  const m = d.machine(id)
  if (!m || m.charges.mode === 'aucune' || m.charges.mode === 'corps') return <Navigate to={`/machines/${id}`} replace />
  return m.charges.mode === 'disques' ? <ADisques id={id} /> : <Pile id={id} />
}

function ADisques({ id }: { id: string }) {
  const d = useDonnees()
  const nav = useNavigate()
  const m = d.machine(id)!
  const r = d.reglage(id)
  const c = m.charges as { vide: number | null; pas: number }
  const [vide, setVide] = useState(() => { const v = r?.vide ?? c.vide; return v === null ? '' : nombreFr(v, 2) })
  const [pas, setPas] = useState(nombreFr(r?.pas ?? c.pas, 2))
  const p = lire(pas)
  return (
    <PageSecondaire>
      <EnTete titre="Charges" />
      <p className="-mt-2 mb-5 px-1 text-encre-2">{m.nomFr}, {d.club.nom}</p>
      <Champ nom="Charge à vide, en kg" inputMode="decimal" valeur={vide} onChange={setVide} placeholder="Inconnue" aide="Poids de la barre ou du chariot sans disque. Laisse vide si tu ne sais pas." />
      <Champ nom="Pas entre deux charges, en kg" inputMode="decimal" valeur={pas} onChange={setPas} aide="Deux fois ton plus petit disque : 2,5 kg avec des disques de 1,25." />
      <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={!p} onClick={async () => { await majReglage(d.club.id, id, { vide: lire(vide) ?? undefined, pas: p! }); void nav(-1) }}>Enregistrer</Bouton>
    </PageSecondaire>
  )
}

interface LigneCran { etiquette: string; exact: string }
const versLignes = (c: Charge[]): LigneCran[] => c.map((x) => ({ etiquette: x.etiquette, exact: nombreFr(x.exact, 2) }))

function Pile({ id }: { id: string }) {
  const d = useDonnees()
  const nav = useNavigate()
  const m = d.machine(id)!
  const r = d.reglage(id)
  const [lignes, setLignes] = useState(() => versLignes(cransDe(m, r && { ...r, appoint: null })))
  const [appoint, setAppoint] = useState(r?.appoint ? nombreFr(r.appoint.exact, 2) : '')
  const [nbAppoint, setNbAppoint] = useState(String(r?.appoint?.nombre ?? 1))
  const [unite, setUnite] = useState<Unite>('lb')
  const [g, setG] = useState({ premier: '10', pas: '15', nombre: '20' })
  const maj = (i: number, p: Partial<LigneCran>) => setLignes(lignes.map((l, k) => (k === i ? { ...l, ...p } : l)))
  const lues = lignes.map((l) => { const e = lire(l.exact) ?? lire(l.etiquette); return e === null ? null : charge(e, l.etiquette.trim() || undefined) })
  const valides = lues.every((x) => x !== null) && lues.length > 0
  const gen = { unite, premier: lire(g.premier), pas: lire(g.pas), nombre: lire(g.nombre) }
  const a = lire(appoint)

  const garder = async () => {
    const crans = (lues as Charge[]).sort((x, y) => x.exact - y.exact)
    await majReglage(d.club.id, id, { crans, appoint: a ? { exact: a, nombre: Math.max(1, Math.round(lire(nbAppoint) ?? 1)) } : null })
    void nav(-1)
  }

  return (
    <PageSecondaire>
      <EnTete titre="Charges" />
      <p className="-mt-2 mb-3 px-1 text-encre-2">{m.nomFr}, {d.club.nom}</p>
      {!r?.crans && <AVerifier className="carte mb-3">Crans supposés, avec de la marge en haut. Corrige-les si la pile de ton club est différente.</AVerifier>}

      <details className="groupe group mb-5">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 font-semibold [&::-webkit-details-marker]:hidden">Remplir d’un coup<Icone nom="bas" taille={20} className="text-encre-2 transition-transform duration-200 group-open:rotate-180" /></summary>
        <div className="px-4 pt-4 pb-4 [&_input]:bg-surface-2 [&_[role=radiogroup]]:bg-surface-2">
          <Segments nom="Unité des plaques" valeur={unite} options={[{ v: 'lb', nom: 'Plaques en lb' }, { v: 'kg', nom: 'Plaques en kg' }]} onChange={(u) => { setUnite(u); setG(u === 'kg' ? { premier: '5', pas: '5', nombre: '25' } : { premier: '10', pas: '15', nombre: '20' }) }} />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Champ nom={`Première (${unite})`} inputMode="decimal" valeur={g.premier} onChange={(premier) => setG({ ...g, premier })} />
            <Champ nom={`Pas (${unite})`} inputMode="decimal" valeur={g.pas} onChange={(pas) => setG({ ...g, pas })} />
            <Champ nom="Nombre" inputMode="numeric" valeur={g.nombre} onChange={(nombre) => setG({ ...g, nombre })} />
          </div>
          <Bouton className="w-full bg-surface-2" disabled={gen.premier === null || !gen.pas || !gen.nombre || gen.nombre > 60} onClick={() => setLignes(versLignes(genererCrans({ unite, premier: gen.premier!, pas: gen.pas!, nombre: gen.nombre! })))}>Remplacer la liste</Bouton>
        </div>
      </details>

      <div className="grid grid-cols-2 gap-3">
        <Champ nom="Poids d’appoint (kg)" inputMode="decimal" valeur={appoint} onChange={setAppoint} placeholder="Aucun" />
        <Champ nom="Combien de fois" inputMode="numeric" valeur={nbAppoint} onChange={setNbAppoint} disabled={!a} />
      </div>

      <Section titre="Crans" droite={`${lignes.length} plaques`} className="mt-4!">
      <div className="grid grid-cols-[1fr_1fr_48px] items-center gap-x-2 px-1 text-[15px] text-encre-2"><span>Écrit sur la pile</span><span>Exact, en kg</span><span /></div>
      {lignes.map((l, i) => (
        <div key={i} className="mt-2 grid grid-cols-[1fr_1fr_48px] items-center gap-x-2">
          <input aria-label={`Cran ${i + 1}, étiquette`} value={l.etiquette} maxLength={6} onChange={(e) => maj(i, { etiquette: e.target.value })} className={`chiffres ${CHAMP} min-w-0 text-xl`} />
          <input aria-label={`Cran ${i + 1}, valeur exacte`} inputMode="decimal" value={l.exact} onChange={(e) => maj(i, { exact: e.target.value })} aria-invalid={!lues[i]} className={`tab ${CHAMP} min-w-0 aria-invalid:border-alerte`} />
          <BoutonIcone nu icone="croix" nom={`Retirer le cran ${l.etiquette}`} onClick={() => setLignes(lignes.filter((_, k) => k !== i))} />
        </div>
      ))}
      <Bouton icone="plus" className="mt-3 w-full" onClick={() => setLignes([...lignes, { etiquette: '', exact: '' }])}>Ajouter un cran</Bouton>
      </Section>

      <PiedDePage>
        <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={!valides} onClick={() => void garder()}>{valides ? `Enregistrer ${lignes.length} crans` : 'Complète les crans vides'}</Bouton>
      </PiedDePage>
    </PageSecondaire>
  )
}
