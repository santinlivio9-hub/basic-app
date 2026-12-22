import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { nombreFr } from '../../domaine/crans.ts'
import { ECARTS, FACTEURS, JOURS_NOTES_MIN, KCAL_PAR_KG, PESEES_MIN } from '../../domaine/nutrition.ts'
import { Bouton, EnTete, PageSecondaire, Section } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { entier, OBJECTIFS, useNutrition } from './useNutrition.ts'

const Etape = ({ titre, valeur, children }: { titre: string; valeur: string; children: ReactNode }) => (
  <div className="px-4 py-3.5"><div className="flex items-baseline justify-between gap-3"><h3 className="text-[17px]">{titre}</h3><span className="chiffres shrink-0 text-[20px]">{valeur}</span></div><p className="mt-1 text-[15px] leading-snug text-encre-2">{children}</p></div>
)
const signe = (n: number, d: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${nombreFr(Math.abs(n), d)}`

export default function Calcul() {
  const x = useNutrition(useMaintenant(true, 60_000))
  const nav = useNavigate()
  if (!x) return null
  const { besoins: b, profil, poids, graisse, observation } = x
  return (
    <PageSecondaire>
      <EnTete titre="Comprendre mon quota" retour="/manger" />
      {b ? (
        <div className="groupe">
          <Etape titre="Métabolisme de base" valeur={`${entier(b.base)} kcal`}>Ce que ton corps brûle au repos. {b.methode === 'mifflin' ? <>10 × {nombreFr(poids!, 1)} kg + 6,25 × {nombreFr(profil.tailleCm!, 0)} cm − 5 × {b.age} ans {profil.sexe === 'homme' ? '+ 5' : '− 161'} (Mifflin-St Jeor).</> : <>370 + 21,6 × {nombreFr(poids! * (1 - graisse! / 100), 1)} kg de masse maigre (Katch-McArdle).</>}</Etape>
          <Etape titre="Dépense de la journée" valeur={`${entier(b.formule)} kcal`}>× {nombreFr(FACTEURS[profil.activite].facteur, 3)}, le facteur « {FACTEURS[profil.activite].nom.toLowerCase()} ». Tes séances sont déjà dedans : ne les ajoute pas en plus.</Etape>
          {b.observation
            ? <Etape titre="Corrigée par tes résultats" valeur={`${entier(b.depense)} kcal`}>Sur 28 jours, ton poids a bougé de {signe(b.observation.kgParSemaine, 2)} kg par semaine pour ce que tu as mangé. Ta dépense réelle ressort à {entier(b.observation.depense)} kcal.</Etape>
            : <Etape titre="Pas encore corrigée" valeur="–">{profil.recalage ? `Il faut ${PESEES_MIN} pesées étalées sur deux semaines et ${JOURS_NOTES_MIN} jours de repas notés. Le quota se corrigera alors tout seul.` : `Correction coupée dans ton profil${observation ? `. Elle donnerait ${entier(observation.depense)} kcal` : ''}.`}</Etape>}
          <Etape titre={b.manuel ? 'Quota choisi par toi' : `Objectif : ${OBJECTIFS[b.objectif].toLowerCase()}`} valeur={`${entier(b.kcal)} kcal`}>{b.manuel ? 'Il remplace le calcul.' : ECARTS[b.objectif][profil.rythme] ? `${signe(ECARTS[b.objectif][profil.rythme] * 100, 0)} % de ta dépense.` : 'Égal à ta dépense.'} Évolution attendue : {signe(b.kgParSemaine, 2)} kg par semaine (1 kg vaut environ {entier(KCAL_PAR_KG)} kcal).</Etape>
          <Etape titre="Protéines, lipides, glucides" valeur={`${b.p} / ${b.l} / ${b.g} g`}>Protéines : {b.objectif === 'seche' ? '2,2' : '1,8'} g par kg, pour garder ou prendre du muscle. Lipides : un quart de l’énergie. Glucides : tout le reste.</Etape>
        </div>
      ) : <div className="carte"><p className="mb-4">Remplis ton profil pour voir le calcul avec tes chiffres.</p><Bouton variante="principal" className="mb-1 w-full" onClick={() => void nav('/profil')}>Remplir mon profil</Bouton></div>}

      <Section titre="Bien noter">
        <ul className="carte grid gap-3.5">
          {[
            ['Cru ou cuit', 'Prends la ligne qui correspond : 70 g de riz cru donnent environ 180 g cuit.'],
            ['L’huile compte', 'Une cuillère à soupe, 10 g, vaut 90 kcal. C’est l’oubli le plus fréquent.'],
            ['Se peser', 'Le matin à jeun, trois ou quatre fois par semaine. D’un jour à l’autre, 1 kg d’écart n’est que de l’eau.'],
            ['Regarder deux semaines', 'Le quota est une estimation, à 10 % près environ. C’est la courbe de poids qui tranche.'],
          ].map(([t, d]) => <li key={t}><b className="block">{t}</b><span className="text-encre-2">{d}</span></li>)}
        </ul>
      </Section>
      <p className="mt-6 px-1 text-[15px] text-encre-2">Valeurs des aliments : table Ciqual 2020 de l’Anses. Ces repères sont pour un adulte en bonne santé. En cas de maladie, de grossesse ou de rapport difficile à la nourriture, vois un médecin ou un diététicien.</p>
    </PageSecondaire>
  )
}
