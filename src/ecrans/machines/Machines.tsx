import { useDeferredValue, useMemo, useState } from 'react'
import { useDonnees } from '../../db/donnees.tsx'
import { pertinence } from '../../domaine/recherche.ts'
import { NOMS_ZONES } from '../../catalogue/types.ts'
import { Champ, Ligne, Vide } from '../../ui/base.tsx'

export function Machines() {
  const { machines } = useDonnees()
  const [q, setQ] = useState('')
  const requete = useDeferredValue(q)
  const res = useMemo(
    () =>
      machines
        .map((m) => ({ m, s: pertinence(requete, [{ texte: m.nomFr, poids: 1 }, { texte: `${m.nomEn} ${m.alias.join(' ')}`, poids: 0.8 }]) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s),
    [machines, requete],
  )
  return (
    <>
      <h1 className="mb-3 text-3xl">Machines</h1>
      <Champ nom="Rechercher" type="search" placeholder="Presse, chest press…" valeur={q} onChange={setQ} />
      {res.map(({ m }) => <Ligne key={m.id} titre={m.nomFr} detail={`${m.nomEn}, ${NOMS_ZONES[m.zone].toLowerCase()}`} droite={null} />)}
      {!res.length && <Vide titre="Aucune machine trouvée">Essaie un mot plus court ou le nom anglais.</Vide>}
    </>
  )
}
