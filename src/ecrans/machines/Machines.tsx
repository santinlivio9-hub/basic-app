import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { effortsDe } from '../../catalogue/chefs.ts'
import { GROUPES, type Muscle } from '../../catalogue/muscles.ts'
import { NOMS_ZONES, type Zone } from '../../catalogue/types.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { chercherMachines } from '../../db/recherche.ts'
import { Bouton, BoutonIcone, Feuille, Ligne, PageSecondaire, Puce, Recherche, Titre, Vide } from '../../ui/base.tsx'
import { CarteCorps } from '../../ui/CarteCorps.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

const compter = (n: number) => `${n} ${n > 1 ? 'machines' : 'machine'}`

export default function Machines() {
  const d = useDonnees()
  const nav = useNavigate()
  // Les filtres vivent dans l'adresse : on les retrouve en revenant d'une fiche.
  const [p, setP] = useSearchParams()
  const [filtre, ouvrir] = useState(false)
  const q = p.get('q') ?? ''
  const groupe = p.get('m')
  const zone = p.get('z') as Zone | null
  const clubSeul = p.get('c') === '1'
  const regler = (k: string, v: string | null) => setP((x) => { const n = new URLSearchParams(x); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true })
  const requete = useDeferredValue(q)
  const res = useMemo(() => chercherMachines(d, requete, { groupe, zone, clubSeul }), [d, requete, groupe, zone, clubSeul])
  const muscles = GROUPES.find((g) => g.id === groupe)?.muscles ?? []

  return (
    <PageSecondaire>
      <div className="sticky top-0 z-10 barre -mx-4 px-4 pt-[calc(env(safe-area-inset-top)+6px)] pb-3">
        <div className="flex gap-2">
          <BoutonIcone icone="retour" nom="Retour" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav('/routines', { replace: true }))} />
          <div className="min-w-0 flex-1"><Recherche nom="Rechercher une machine" placeholder="Nom ou référence" valeur={q} onChange={(v) => regler('q', v)} /></div>
          <BoutonIcone icone="filtre" nom="Choisir un muscle ou un type" onClick={() => ouvrir(true)} />
        </div>
        <div className="defile -mx-4 mt-2 flex gap-2 px-4">
          <Puce actif={clubSeul} onClick={() => regler('c', clubSeul ? null : '1')}>Mon club</Puce>
          {zone && <Puce actif onClick={() => regler('z', null)}>{NOMS_ZONES[zone]}</Puce>}
          {GROUPES.map((g) => <Puce key={g.id} actif={groupe === g.id} onClick={() => regler('m', groupe === g.id ? null : g.id)}>{g.nom}</Puce>)}
        </div>
      </div>
      <div className="mt-2"><Titre actions={<BoutonIcone icone="plus" nom="Ajouter une machine" onClick={() => void nav('/machines/nouvelle')} />}>Machines</Titre></div>
      {!d.club.machines.length && !q && <div className="groupe mb-4"><Ligne vers={`/moi/club/${d.club.id}`} debut={<Icone nom="valide" className="shrink-0 text-accent-texte" strokeWidth={2.6} />} titre="Coche les machines de ton club" detail="Elles passeront en premier partout" /></div>}
      {res.length > 0 && <p role="status" className="mb-2.5 px-1 text-[15px] text-encre-2">{compter(res.length)}</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {res.map((m) => (
          <li key={m.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_232px]">
            <Link to={`/machines/${m.id}`} className="relative flex h-full flex-col carte overflow-hidden p-0! active:brightness-110">
              <VignetteMachine nue machine={m} className="aspect-[5/4] w-full" />
              <span className="block px-3.5 pt-1.5 pb-4 leading-tight">
                <span className="block font-semibold">{m.nomFr}</span>
                <span className="mt-1 block text-[15px] text-encre-2">{m.perso ? 'Ajoutée par moi' : m.nomEn}</span>
              </span>
              {d.machinesClub.has(m.id) && <span className="absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-[10px] plein"><Icone nom="valide" taille={18} strokeWidth={3} /><span className="sr-only">Dans mon club</span></span>}
            </Link>
          </li>
        ))}
      </ul>
      {!res.length && (
        <Vide titre="Aucune machine trouvée">
          <p className="mb-4">{clubSeul ? 'Rien dans ton club avec ces filtres.' : 'Essaie un mot plus court ou le nom anglais.'}</p>
          <Bouton icone="plus" className="text-encre" onClick={() => void nav(`/machines/nouvelle?nom=${encodeURIComponent(q)}`)}>Ajouter cette machine</Bouton>
        </Vide>
      )}

      {filtre && (
        <Feuille ouvert titre="Filtrer" onFermer={() => ouvrir(false)} pied={<Bouton variante="principal" className="w-full" disabled={!res.length} onClick={() => ouvrir(false)}>{res.length ? `Voir ${compter(res.length)}` : 'Aucune machine'}</Bouton>}>
          <div className="carte grid place-items-center">
            <CarteCorps
              efforts={effortsDe({ principaux: muscles, secondaires: [] })} className="h-[290px] max-w-full"
              description={muscles.length ? undefined : 'Corps de face et de dos. Touche un muscle, ou choisis dans la liste.'}
              onMuscle={(m: Muscle) => { const g = GROUPES.find((x) => x.muscles.includes(m)); if (g) regler('m', g.id === groupe ? null : g.id) }}
            />
          </div>
          <h3 className="mt-5 mb-2 px-1 text-[17px]">Muscle</h3>
          <div className="flex flex-wrap gap-2">{GROUPES.map((g) => <Puce key={g.id} actif={groupe === g.id} onClick={() => regler('m', groupe === g.id ? null : g.id)}>{g.nom}</Puce>)}</div>
          <h3 className="mt-5 mb-2 px-1 text-[17px]">Type de machine</h3>
          <div className="flex flex-wrap gap-2">{(Object.keys(NOMS_ZONES) as Zone[]).map((z) => <Puce key={z} actif={zone === z} onClick={() => regler('z', zone === z ? null : z)}>{NOMS_ZONES[z]}</Puce>)}</div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
