import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { Prise } from '../../db/types.ts'
import { majPrise, recopierVeille, remettrePrise, supprimerPrises } from '../../db/nutrition.ts'
import { dateLongue } from '../../domaine/dates.ts'
import { additionner, decaler, ecartJours, pour, repasDeLHeure, REPAS, tempsDe, type Macros, type TypeRepas } from '../../domaine/nutrition.ts'
import { Avatar } from '../../mascotte/Avatar.tsx'
import { PetiteBulle } from '../../mascotte/PetiteBulle.tsx'
import { Anneau } from '../../ui/Anneau.tsx'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, BoutonIcone, Feuille, Ligne, Segments, Section, Titre, Repere } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { SIGNES_REPAS } from '../../ui/reperes.ts'
import { AjoutAliment } from './AjoutAliment.tsx'
import { GarderRepas } from './GarderRepas.tsx'
import { Quantite } from './Quantite.tsx'
import { CHOIX_REPAS, entier, OBJECTIFS, useNutrition, type Nutrition } from './useNutrition.ts'

const TYPES = Object.keys(REPAS) as TypeRepas[]

export const MACROS = [{ c: 'p', nom: 'Protéines', trait: 'bg-proteines' }, { c: 'g', nom: 'Glucides', trait: 'bg-glucides' }, { c: 'l', nom: 'Lipides', trait: 'bg-lipides' }] as const

export default function Manger() {
  const t = useMaintenant(true, 60_000)
  const x = useNutrition(t)
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [ajout, ajouter] = useState<TypeRepas | null>(null)
  const [prise, modifier] = useState<Prise | null>(null)
  const [aGarder, garder] = useState<TypeRepas | null>(null)
  if (!x) return null
  const voulu = params.get('j')
  const jour = voulu && /^\d{4}-\d{2}-\d{2}$/.test(voulu) && voulu <= x.jour ? voulu : x.jour
  const aller = (n: number) => { const j = decaler(jour, n); setParams(j === x.jour ? {} : { j }, { replace: true }) }
  const recul = ecartJours(jour, x.jour)
  const { l, total } = x.duJour(jour)
  const hier = x.duJour(decaler(jour, -1)).l
  const nomJour = recul === 0 ? 'Aujourd’hui' : recul === 1 ? 'Hier' : dateLongue(tempsDe(jour))

  return (
    <>
      <Titre surtitre={x.besoins ? OBJECTIFS[x.besoins.objectif] : 'Alimentation'} actions={<><div className="touche flex rounded-full"><BoutonIcone nu icone="retour" nom="Jour précédent" onClick={() => aller(-1)} /><BoutonIcone nu icone="suivant" nom="Jour suivant" className="-ml-1" disabled={recul === 0} onClick={() => aller(1)} /></div><Avatar /></>}>
        <span className="inline-block first-letter:uppercase">{nomJour}</span>
      </Titre>

      {x.besoins ? <Bilan total={total} quota={x.besoins} aujourdhui={recul === 0} /> : (
        <section className="heros">
          <h2 className="text-[30px]">Combien manger ?</h2>
          <p className="mt-2 mb-5">Ton âge, ta taille, ton poids et ton objectif suffisent pour calculer tes calories et tes protéines du jour.</p>
          <Bouton variante="heros" className="min-h-[60px] w-full text-xl" onClick={() => void nav('/profil')}>Calculer mon quota</Bouton>
        </section>
      )}

      <Bouton variante={x.besoins ? 'principal' : 'second'} icone="plus" className="mt-4 mb-1.5 min-h-[60px] w-full text-lg" onClick={() => ajouter(recul ? 'dejeuner' : repasDeLHeure(t))}>Ajouter un aliment</Bouton>

      {recul === 0 && <PetiteBulle quoi={x.besoins && total.kcal >= x.besoins.kcal * 0.95 ? 'mangercomplet' : 'manger'} cle={`${jour}${l.length}`} variables={{ pmanque: x.besoins && x.besoins.p - total.p > 5 ? entier(x.besoins.p - total.p) : null, reste: x.besoins && x.besoins.kcal > total.kcal ? entier(x.besoins.kcal - total.kcal) : null }} className="mt-5" />}

      <div className="mt-4 grid gap-3">
        {TYPES.map((r) => <Repas key={r} r={r} l={l.filter((p) => p.repas === r)} hier={hier.some((p) => p.repas === r)} onAjouter={() => ajouter(r)} onPrise={modifier} onHier={() => void recopierVeille(jour, r).then((ids) => annoncer(ids.length > 1 ? `${ids.length} aliments repris d’hier` : 'Un aliment repris d’hier', () => void supprimerPrises(ids)))} onGarder={() => garder(r)} />)}
      </div>

      <Section titre="Pour t’aider">
        <div className="groupe">
          <Ligne vers="/manger/idees" debut={<Repere icone="plats" ton="vert" />} titre="Idées de repas et journées types" detail="Quantités calculées pour ton quota" />
          <Ligne vers="/manger/calcul" debut={<Repere icone="calcul" ton="orange" />} titre="Comprendre mon quota" detail="Le calcul, et comment bien peser" />
          <Ligne vers="/profil" debut={<Repere icone="moi" ton="bleu" />} titre="Mon profil et mon objectif" />
        </div>
      </Section>

      {x.apports.size > 1 && <Semaine x={x} jour={jour} choisir={(j) => setParams(j === x.jour ? {} : { j }, { replace: true })} />}

      {ajout && <AjoutAliment x={x} jour={jour} repas={ajout} onRepas={ajouter} onFermer={() => ajouter(null)} />}
      {aGarder && <GarderRepas nom={REPAS[aGarder].nom} elements={l.filter((p) => p.repas === aGarder).map((p) => ({ alimentId: p.alimentId, g: p.grammes }))} onFermer={() => garder(null)} />}
      {prise && <ModifierPrise prise={prise} x={x} onFermer={() => modifier(null)} />}
    </>
  )
}

function Bilan({ total, quota, aujourdhui }: { total: Macros; quota: Macros; aujourdhui: boolean }) {
  const reste = quota.kcal - total.kcal
  return (
    <section aria-label="Bilan du jour" className="carte">
      <div className="flex items-center gap-5">
        <Anneau part={total.kcal / quota.kcal} taille={148} trait={16} nom={`${entier(total.kcal)} kilocalories sur ${entier(quota.kcal)}`}>
          <span className="chiffres block text-[34px]">{entier(Math.abs(reste))}</span>
          <span className="mt-1 block text-[14px] font-semibold text-encre-2">{reste >= 0 ? (aujourdhui ? 'restantes' : 'sous le quota') : 'en plus'}</span>
        </Anneau>
        <dl className="grid min-w-0 flex-1 gap-3">
          {MACROS.map((m) => (
            <div key={m.c}>
              <div className="flex items-baseline justify-between gap-2 text-[15px]"><dt className="font-semibold">{m.nom}</dt><dd className="tab text-encre-2"><b className="text-encre">{entier(total[m.c])}</b> / {entier(quota[m.c])} g</dd></div>
              <div aria-hidden="true" className="creux mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3"><div className={`h-full rounded-full transition-[width] duration-250 ${m.trait}`} style={{ width: `${Math.min(100, (100 * total[m.c]) / Math.max(1, quota[m.c]))}%` }} /></div>
            </div>
          ))}
        </dl>
      </div>
      <p className="tab mt-4 text-center text-[15px] text-encre-2">{entier(total.kcal)} kcal mangées sur {entier(quota.kcal)}</p>
    </section>
  )
}

function Repas({ r, l, hier, onAjouter, onPrise, onHier, onGarder }: { r: TypeRepas; l: Prise[]; hier: boolean; onAjouter: () => void; onPrise: (p: Prise) => void; onHier: () => void; onGarder: () => void }) {
  const total = additionner(l.map((p) => pour(p, p.grammes)))
  const { nom, vers } = REPAS[r]
  return (
    <section aria-label={nom} className="groupe">
      <div className="flex min-h-[68px] items-center gap-3 py-2 pr-2.5 pl-3.5">
        <Repere {...SIGNES_REPAS[r]} />
        <div className="min-w-0 flex-1"><h2 className="text-[20px]">{nom}</h2>{l.length > 0 && <p className="tab text-[15px] text-encre-2">{entier(total.p)} g de protéines</p>}</div>
        {l.length > 0 && <span className="shrink-0"><span className="chiffres text-[24px]">{entier(total.kcal)}</span> <span className="text-[14px] text-encre-2">kcal</span></span>}
        <BoutonIcone icone="plus" nom={`Ajouter ${vers}`} onClick={onAjouter} />
      </div>
      {l.map((p) => (
        <button key={p.id} type="button" onClick={() => onPrise(p)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left active:bg-surface-2">
          <span className="min-w-0 flex-1 leading-snug">{p.nom} <span className="tab text-encre-2">{entier(p.grammes)} g</span></span>
          <span className="tab shrink-0 text-encre-2">{entier(pour(p, p.grammes).kcal)}</span>
        </button>
      ))}
      {(l.length > 1 || (!l.length && hier)) && (
        <button type="button" onClick={l.length ? onGarder : onHier} className="flex min-h-12 w-full items-center gap-2 px-4 py-2 text-left text-[15px] font-semibold text-accent-texte active:bg-surface-2">
          <Icone nom={l.length ? 'dossier' : 'copie'} taille={20} />{l.length ? 'Garder ce repas' : 'Reprendre celui d’hier'}
        </button>
      )}
    </section>
  )
}

function ModifierPrise({ prise, x, onFermer }: { prise: Prise; x: Nutrition; onFermer: () => void }) {
  const [grammes, peser] = useState(prise.grammes)
  const [repas, ranger] = useState(prise.repas)
  return (
    <Feuille ouvert titre={prise.nom} onFermer={onFermer} pied={
      <div className="flex gap-2.5">
        <BoutonIcone icone="corbeille" nom="Supprimer" className="size-[56px]! text-alerte" onClick={() => { void supprimerPrises([prise.id]); annoncer(`Supprimé : ${prise.nom}`, () => void remettrePrise(prise)); onFermer() }} />
        <Bouton variante="principal" className="min-h-14 flex-1" onClick={() => { void majPrise(prise.id, { grammes, repas }); onFermer() }}>Enregistrer</Bouton>
      </div>
    }>
      <Quantite macros={prise} portion={x.aliment(prise.alimentId)?.portion} grammes={grammes} onChange={peser} />
      <div className="mt-5"><Segments nom="Repas" valeur={repas} options={CHOIX_REPAS} onChange={ranger} /></div>
    </Feuille>
  )
}

/** Sept jours : la barre dit ce qui a été mangé, le trait le quota. */
function Semaine({ x, jour, choisir }: { x: Nutrition; jour: string; choisir: (j: string) => void }) {
  const jours = Array.from({ length: 7 }, (_, i) => decaler(x.jour, i - 6))
  const quota = x.besoins?.kcal ?? 0
  const max = Math.max(quota * 1.15, ...jours.map((j) => x.apports.get(j) ?? 0), 1)
  const notes = jours.filter((j) => j !== x.jour && x.apports.get(j)).map((j) => x.apports.get(j)!)
  return (
    <Section titre="Sept derniers jours" droite={notes.length ? `${entier(notes.reduce((a, b) => a + b, 0) / notes.length)} kcal en moyenne` : undefined}>
      <div className="carte relative">
        <div className="relative grid grid-cols-7">
          {quota > 0 && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-encre-2" style={{ top: 132 - (132 * quota) / max }} />}
          {jours.map((j) => {
            const k = x.apports.get(j) ?? 0
            return (
              <button key={j} type="button" aria-pressed={j === jour} aria-label={`${dateLongue(tempsDe(j))}, ${k ? `${entier(k)} kilocalories` : 'rien de noté'}`} onClick={() => choisir(j)} className="grid justify-items-center gap-2">
                <span className="flex h-[132px] w-full items-end px-1"><span className={`w-full rounded-t-[7px] rounded-b-[3px] ${k ? (j === jour ? 'plein' : 'bg-accent opacity-55') : 'bg-surface-3'}`} style={{ height: k ? Math.max(6, (132 * k) / max) : 4 }} /></span>
                <span className={`grid min-h-7 place-items-center text-[13px] font-semibold ${j === jour ? 'text-encre' : 'text-encre-2'}`}>{new Date(tempsDe(j)).toLocaleDateString('fr-FR', { weekday: 'narrow' }).toUpperCase()}</span>
              </button>
            )
          })}
        </div>
        {quota > 0 && <p className="mt-2 text-[14px] text-encre-2">Pointillés : quota de {entier(quota)} kcal</p>}
      </div>
    </Section>
  )
}
