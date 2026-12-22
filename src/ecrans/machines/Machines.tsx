import { useDeferredValue, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { GROUPES } from '../../catalogue/muscles.ts'
import { NOMS_ZONES, type Zone } from '../../catalogue/types.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { chercherMachines } from '../../db/recherche.ts'
import { Puce, Vide } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

export function Machines() {
  const d = useDonnees()
  // Les filtres vivent dans l'adresse : on les retrouve en revenant d'une fiche.
  const [p, setP] = useSearchParams()
  const q = p.get('q') ?? ''
  const groupe = p.get('m')
  const zone = p.get('z') as Zone | null
  const clubSeul = p.get('c') === '1'
  const regler = (k: string, v: string | null) => setP((x) => { const n = new URLSearchParams(x); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true })
  const requete = useDeferredValue(q)
  const res = useMemo(() => chercherMachines(d, requete, { groupe, zone, clubSeul }), [d, requete, groupe, zone, clubSeul])
  const nbClub = d.club.machines.length

  return (
    <>
      <header className="mb-3 flex items-center justify-between">
        <h1 className="text-3xl">Machines</h1>
        <Link to="/machines/nouvelle" className="-mr-2 flex min-h-12 items-center gap-1.5 rounded-m px-2 font-semibold active:bg-surface"><Icone nom="plus" taille={22} />Ajouter</Link>
      </header>
      <div className="sticky top-0 z-10 -mx-5 bg-fond px-5 pt-[env(safe-area-inset-top)] pb-2">
        <div className="relative">
          <Icone nom="recherche" className="pointer-events-none absolute top-3 left-3 text-encre-2" />
          <input type="search" aria-label="Rechercher une machine" placeholder="Nom français ou anglais" value={q} onChange={(e) => regler('q', e.target.value)} className="min-h-12 w-full rounded-m border-2 border-trait bg-fond pr-3 pl-11 text-[17px] placeholder:text-encre-2 focus:border-encre focus:outline-none" />
        </div>
        <div className="defile -mx-5 mt-2 flex gap-2 px-5">
          <Puce actif={clubSeul} onClick={() => regler('c', clubSeul ? null : '1')}>Mon club</Puce>
          {GROUPES.map((g) => <Puce key={g.id} actif={groupe === g.id} onClick={() => regler('m', groupe === g.id ? null : g.id)}>{g.nom}</Puce>)}
        </div>
        <div className="defile -mx-5 mt-2 flex gap-2 px-5">
          {(Object.keys(NOMS_ZONES) as Zone[]).map((z) => <Puce key={z} actif={zone === z} onClick={() => regler('z', zone === z ? null : z)}>{NOMS_ZONES[z]}</Puce>)}
        </div>
      </div>
      {!nbClub && !q && <Link to={`/moi/club/${d.club.id}`} className="my-2 flex min-h-14 items-center gap-3 border-y border-trait py-2"><span className="flex-1"><span className="block font-semibold">Coche les machines de ton club</span><span className="block text-[15px] text-encre-2">Elles passeront en premier partout.</span></span><Icone nom="suivant" taille={20} className="text-encre-2" /></Link>}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3">
        {res.map((m) => (
          <li key={m.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_220px]">
            <Link to={`/machines/${m.id}`} className="block active:opacity-80">
              <VignetteMachine machine={m} className="aspect-[5/4] w-full bg-surface" />
              <span className="mt-2 block leading-tight font-semibold">{m.nomFr}</span>
              <span className="mt-0.5 flex items-center gap-1 text-sm text-encre-2">
                {d.machinesClub.has(m.id) ? <><Icone nom="valide" taille={16} strokeWidth={3} className="text-accent-texte" />Dans mon club</> : m.perso ? 'Ajoutée par moi' : m.nomEn}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!res.length && (
        <Vide titre="Aucune machine trouvée">
          {clubSeul ? 'Rien dans ton club avec ces filtres. ' : 'Essaie un mot plus court ou le nom anglais. '}
          <Link to={`/machines/nouvelle?nom=${encodeURIComponent(q)}`} className="inline-flex min-h-12 items-center font-semibold text-accent-texte underline underline-offset-4">Ajouter cette machine</Link>
        </Vide>
      )}
    </>
  )
}
