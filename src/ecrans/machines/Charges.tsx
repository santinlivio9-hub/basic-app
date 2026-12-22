import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { cransDe } from '../../catalogue/charges.ts'
import { majReglage } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { charge, genererCrans, nombreFr, type Unite } from '../../domaine/crans.ts'
import type { Charge } from '../../domaine/types.ts'
import { Bouton, BoutonIcone, Champ, EnTete, PageSecondaire, Segments } from '../../ui/base.tsx'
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
      <p className="mb-5 text-encre-2">{m.nomFr}, {d.club.nom}</p>
      <Champ nom="Charge à vide, en kg" inputMode="decimal" valeur={vide} onChange={setVide} placeholder="Inconnue" aide="Poids de la barre ou du chariot sans disque. Laisse vide si tu ne sais pas." />
      <Champ nom="Pas entre deux charges, en kg" inputMode="decimal" valeur={pas} onChange={setPas} aide="Deux fois ton plus petit disque : 2,5 kg avec des disques de 1,25." />
      <Bouton variante="principal" className="w-full" disabled={!p} onClick={async () => { await majReglage(d.club.id, id, { vide: lire(vide) ?? undefined, pas: p! }); void nav(-1) }}>Enregistrer</Bouton>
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
  const [g, setG] = useState({ premier: '10', pas: '15', nombre: '15' })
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
      <p className="mb-1 text-encre-2">{m.nomFr}, {d.club.nom}</p>
      {!r?.crans && <p className="mb-4 text-alerte">Ces crans sont supposés. Compare avec les étiquettes de la pile, puis enregistre.</p>}

      <details className="group mb-5 border-y border-trait">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">Remplir d’un coup<Icone nom="bas" taille={20} className="text-encre-2 transition-transform duration-200 group-open:rotate-180" /></summary>
        <div className="pb-4">
          <Segments nom="Unité des plaques" valeur={unite} options={[{ v: 'lb', nom: 'Plaques en lb' }, { v: 'kg', nom: 'Plaques en kg' }]} onChange={(u) => { setUnite(u); setG(u === 'kg' ? { premier: '5', pas: '5', nombre: '20' } : { premier: '10', pas: '15', nombre: '15' }) }} />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Champ nom={`Première (${unite})`} inputMode="decimal" valeur={g.premier} onChange={(premier) => setG({ ...g, premier })} />
            <Champ nom={`Pas (${unite})`} inputMode="decimal" valeur={g.pas} onChange={(pas) => setG({ ...g, pas })} />
            <Champ nom="Nombre" inputMode="numeric" valeur={g.nombre} onChange={(nombre) => setG({ ...g, nombre })} />
          </div>
          <Bouton className="w-full" disabled={gen.premier === null || !gen.pas || !gen.nombre || gen.nombre > 60} onClick={() => setLignes(versLignes(genererCrans({ unite, premier: gen.premier!, pas: gen.pas!, nombre: gen.nombre! })))}>Remplacer la liste</Bouton>
        </div>
      </details>

      <div className="grid grid-cols-2 gap-3">
        <Champ nom="Poids d’appoint (kg)" inputMode="decimal" valeur={appoint} onChange={setAppoint} placeholder="Aucun" />
        <Champ nom="Combien de fois" inputMode="numeric" valeur={nbAppoint} onChange={setNbAppoint} disabled={!a} />
      </div>

      <h2 className="text-xl">Crans</h2>
      <div className="grid grid-cols-[1fr_1fr_48px] items-center gap-x-2 text-sm text-encre-2"><span>Écrit sur la pile</span><span>Valeur exacte, en kg</span><span /></div>
      {lignes.map((l, i) => (
        <div key={i} className="mt-2 grid grid-cols-[1fr_1fr_48px] items-center gap-x-2">
          <input aria-label={`Cran ${i + 1}, étiquette`} value={l.etiquette} maxLength={6} onChange={(e) => maj(i, { etiquette: e.target.value })} className="chiffres min-h-12 w-full min-w-0 rounded-m border-2 border-trait bg-fond px-3 text-xl focus:border-encre focus:outline-none" />
          <input aria-label={`Cran ${i + 1}, valeur exacte`} inputMode="decimal" value={l.exact} onChange={(e) => maj(i, { exact: e.target.value })} className={`tab min-h-12 w-full min-w-0 rounded-m border-2 bg-fond px-3 focus:border-encre focus:outline-none ${lues[i] ? 'border-trait' : 'border-alerte'}`} />
          <BoutonIcone icone="croix" nom={`Retirer le cran ${l.etiquette}`} onClick={() => setLignes(lignes.filter((_, k) => k !== i))} />
        </div>
      ))}
      <Bouton variante="discret" icone="plus" className="mt-2 -ml-4" onClick={() => setLignes([...lignes, { etiquette: '', exact: '' }])}>Ajouter un cran</Bouton>

      <div className="sticky bottom-0 -mx-5 mt-4 bg-fond px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        <Bouton variante="principal" className="min-h-16 w-full text-lg" disabled={!valides} onClick={() => void garder()}>{valides ? `Enregistrer ${lignes.length} crans` : 'Complète les crans vides'}</Bouton>
      </div>
    </PageSecondaire>
  )
}
