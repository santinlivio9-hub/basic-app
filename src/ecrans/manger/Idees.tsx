import { useState } from 'react'
import { useNavigate } from 'react-router'
import { EXEMPLES } from '../../catalogue/aliments.ts'
import { ajouterPrises } from '../../db/nutrition.ts'
import { adapter, journeeType, type RepasAdapte } from '../../domaine/menus.ts'
import { additionner, REPAS, repasDeLHeure, type TypeRepas } from '../../domaine/nutrition.ts'
import { Bouton, EnTete, PageSecondaire, PiedDePage, Puce, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { CHOIX_REPAS, entier, useNutrition, type Nutrition } from './useNutrition.ts'

const VARIANTES = 5
/** Sans profil, un exemple parlant plutôt qu'un écran vide. */
const QUOTA_EXEMPLE = { kcal: 2200, p: 130 }

const noter = (x: Nutrition, l: RepasAdapte[]) => Promise.all(l.map((r) => ajouterPrises(x.jour, r.exemple.repas, r.elements.map((e) => ({ aliment: x.aliment(e.alimentId)!, g: e.g })))))

export default function Idees() {
  const [maintenant] = useState(Date.now)
  const x = useNutrition(maintenant)
  const nav = useNavigate()
  const [vue, voir] = useState<'repas' | 'journee'>('repas')
  const [repas, choisir] = useState<TypeRepas>(() => repasDeLHeure(maintenant))
  const [sansViande, filtrer] = useState(false)
  const [variante, varier] = useState(0)
  if (!x) return null
  const quota = x.besoins ?? QUOTA_EXEMPLE
  const exemples = EXEMPLES.filter((e) => !sansViande || e.sansViande)
  const part = { kcal: quota.kcal * REPAS[repas].part, p: quota.p * REPAS[repas].part }
  const idees = exemples.filter((e) => e.repas === repas).flatMap((e) => adapter(e, part, x.aliment) ?? [])
  const journee = journeeType(exemples, quota, variante, x.aliment)
  const total = additionner(journee.map((r) => r.total))
  const ajouter = async (l: RepasAdapte[]) => { await noter(x, l); void nav('/manger') }

  return (
    <PageSecondaire>
      <EnTete titre="Idées de repas" retour="/manger" />
      <p className="-mt-2 mb-4 px-1 text-encre-2">Quantités réglées pour {entier(quota.kcal)} kcal et {entier(quota.p)} g de protéines par jour{x.besoins ? '.' : ', un exemple. Remplis ton profil pour les tiennes.'}</p>
      <Segments nom="Affichage" valeur={vue} options={[{ v: 'repas', nom: 'Un repas' }, { v: 'journee', nom: 'Une journée' }]} onChange={voir} />
      {vue === 'repas' && <div className="mt-2.5"><Segments nom="Repas" valeur={repas} options={CHOIX_REPAS} onChange={choisir} /></div>}
      <div className="mt-3 mb-3 flex">
        <Puce actif={sansViande} onClick={() => { filtrer(!sansViande); varier(0) }}>Sans viande ni poisson</Puce>
      </div>
      <div className="grid gap-3">
        {(vue === 'repas' ? idees : journee).map((r) => <Carte key={r.exemple.id} r={r} x={x} surtitre={vue === 'journee' ? REPAS[r.exemple.repas].nom : undefined} onAjouter={vue === 'repas' ? () => void ajouter([r]) : undefined} />)}
      </div>
      {vue === 'journee' && (
        <PiedDePage>
          <p className="tab mb-2.5 text-center text-[15px]">Total : <b>{entier(total.kcal)} kcal</b>, {entier(total.p)} g de protéines, {entier(total.g)} g de glucides, {entier(total.l)} g de lipides</p>
          <div className="grid grid-cols-2 gap-2.5"><Bouton icone="retablir" className="min-h-14" onClick={() => varier((variante + 1) % VARIANTES)}>Une autre</Bouton><Bouton variante="principal" className="min-h-14" onClick={() => void ajouter(journee)}>Noter ce menu</Bouton></div>
        </PiedDePage>
      )}
    </PageSecondaire>
  )
}

function Carte({ r, x, surtitre, onAjouter }: { r: RepasAdapte; x: Nutrition; surtitre?: string; onAjouter?: () => void }) {
  return (
    <article className="carte">
      {surtitre && <p className="mb-1 text-[15px] font-semibold text-accent-texte">{surtitre}</p>}
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[20px]">{r.exemple.nom}</h2>
        <p className="shrink-0 text-right leading-none"><span className="chiffres text-[24px]">{entier(r.total.kcal)}</span> <span className="text-[14px] text-encre-2">kcal</span><span className="tab mt-1.5 block text-[14px] text-encre-2">{entier(r.total.p)} g prot.</span></p>
      </div>
      <ul className="mt-3 grid gap-1.5">
        {r.elements.map((e) => { const a = x.aliment(e.alimentId)!; return <li key={e.alimentId} className="flex justify-between gap-3 leading-snug"><span>{a.nom}</span><span className="tab shrink-0 text-encre-2">{e.g} g</span></li> })}
      </ul>
      {onAjouter && <Bouton className="mt-4 mb-1 w-full" onClick={onAjouter}><Icone nom="plus" taille={20} />Ajouter à aujourd’hui</Bouton>}
    </article>
  )
}
