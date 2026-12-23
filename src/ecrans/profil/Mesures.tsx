import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useAcces } from '../../db/acces.tsx'
import { noterMesure, supprimerMesure } from '../../db/nutrition.ts'
import { MESURES, type TypeMesure } from '../../db/types.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { dateLongue } from '../../domaine/dates.ts'
import { decaler, graisseMetreRuban, jourDe, pente, tempsDe } from '../../domaine/nutrition.ts'
import { debutCourbe, MESURES_LIBRES } from '../../domaine/premium.ts'
import { Bouton, BoutonIcone, EnTete, PageSecondaire, Puce, Section, Segments } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { Courbe } from '../../ui/Courbe.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { CartePremium } from '../boutique/Verrou.tsx'
import { useNutrition } from '../manger/useNutrition.ts'

const OU: Partial<Record<TypeMesure, string>> = {
  poids: 'Le matin à jeun, toujours dans les mêmes conditions.', cou: 'Sous la pomme d’Adam, ruban légèrement incliné vers l’avant.', epaules: 'Au plus large, bras le long du corps.', poitrine: 'Au niveau des mamelons, en fin d’expiration.',
  bras: 'Au plus gros du biceps, bras contracté.', avantbras: 'Au plus gros, poing fermé.', ventre: 'Au nombril, sans rentrer le ventre.', hanches: 'Au plus large des fessiers.', cuisse: 'En haut, sous le pli de la fesse.', mollet: 'Au plus gros, debout.',
}
type Periode = '30' | '90' | 'tout'

export default function Mesures() {
  const x = useNutrition(useMaintenant(true, 60_000))
  const a = useAcces()
  const nav = useNavigate()
  const [p, setP] = useSearchParams()
  const [periode, voir] = useState<Periode>('90')
  const [saisie, saisir] = useState<number | null>(null)
  const [version, relancer] = useState(0)
  if (!x) return null
  const type = (p.get('t') ?? 'poids') in MESURES ? ((p.get('t') ?? 'poids') as TypeMesure) : 'poids'
  const { nom, unite, min, max } = MESURES[type]
  const tout = x.serie(type)
  const ferme = !a.libre && !MESURES_LIBRES.has(type)
  const debut = debutCourbe(a, tempsDe(x.jour))
  const depuis = periode === 'tout' ? (debut ? jourDe(debut) : '') : decaler(x.jour, -Number(periode))
  const points = tout.filter((m) => m.jour >= depuis)
  const dernier = tout.at(-1)
  const rythme = points.length >= 3 ? pente(points) * 7 : null
  const cou = x.serie('cou').at(-1)?.valeur, ventre = x.serie('ventre').at(-1)?.valeur
  const { sexe, tailleCm } = x.profil
  const estimee = sexe && tailleCm && cou && ventre ? graisseMetreRuban({ sexe, tailleCm, cou, ventre, hanches: x.serie('hanches').at(-1)?.valeur }) : null
  const manque = [!sexe && 'ton sexe', !tailleCm && 'ta taille', !cou && 'le tour de cou', !ventre && 'le tour de ventre', sexe === 'femme' && !x.serie('hanches').length && 'le tour de hanches'].filter(Boolean)
  const garder = async (v: number) => { await noterMesure(type, x.jour, Math.round(v * 10) / 10); saisir(null); relancer(version + 1) }

  return (
    <PageSecondaire>
      <EnTete titre="Mensurations" retour="/profil" />
      <div ref={(e) => { e?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }} className="defile -mx-4 mb-4 flex gap-2 px-4">
        {(Object.keys(MESURES) as TypeMesure[]).map((k) => <Puce key={k} actif={k === type} onClick={() => { setP(k === 'poids' ? {} : { t: k }, { replace: true }); saisir(null) }}>{!a.libre && !MESURES_LIBRES.has(k) && <Icone nom="cadenas" taille={15} strokeWidth={2.6} className="-ml-0.5 text-or" />}{MESURES[k].nom}</Puce>)}
      </div>

      <section aria-label={nom} className="carte">
        {points.length > 1 ? <Courbe key={type + periode} points={points} unite={unite} nom={nom} /> : <p>{dernier ? <><span className="chiffres text-[34px]">{nombreFr(dernier.valeur, 1)}</span> <span className="text-encre-2">{unite}</span><span className="mt-1 block text-[15px] text-encre-2">{tout.length > 1 ? 'Une seule valeur sur cette période.' : 'Une deuxième mesure, un autre jour, tracera la courbe.'}</span></> : <span className="text-encre-2">Rien de noté. Ajoute ta première mesure en dessous.</span>}</p>}
        {rythme !== null && <p className="mt-2 text-[15px] text-encre-2">Tendance : {Math.abs(rythme) < 0.05 ? 'stable' : <b className="tab text-encre">{rythme > 0 ? '+' : '−'}{nombreFr(Math.abs(rythme), 2)} {unite} par semaine</b>}</p>}
      </section>
      {tout.length > 2 && <div className="mt-3"><Segments<Periode> nom="Période" valeur={periode} options={[{ v: '30', nom: '30 jours' }, { v: '90', nom: '3 mois' }, { v: 'tout', nom: 'Tout' }]} onChange={(v) => { if (v === 'tout' && debut) void nav('/premium?pour=courbes'); else voir(v) }} /></div>}

      {ferme ? <div className="mt-4"><CartePremium pour="mesures" titre={`${nom} : avec le Premium`}>Ce que tu as déjà noté reste ici.</CartePremium></div> : (
        <div className="mt-4 flex items-end gap-2.5">
          <ChampNombre key={type + version} className="flex-1" nom={`${nom} aujourd’hui`} unite={unite} valeur={saisie} vide={dernier ? nombreFr(dernier.valeur, 1) : undefined} min={min} max={max} onChange={saisir} />
          <Bouton variante="principal" className="min-h-[52px]" disabled={saisie === null} onClick={() => void garder(saisie!)}>Noter</Bouton>
        </div>
      )}
      {!ferme && OU[type] && <p className="mt-2 px-1 text-[15px] text-encre-2">{OU[type]}</p>}
      {type === 'graisse' && (
        <div className="carte mt-4">
          <h2 className="text-[20px]">Au mètre ruban</h2>
          {estimee ? <><p className="mt-1.5 mb-4 text-encre-2">Avec ton cou à {nombreFr(cou!, 1)} cm et ton ventre à {nombreFr(ventre!, 1)} cm : <b className="text-encre">{nombreFr(estimee, 1)} %</b>, à 3 ou 4 points près.</p><Bouton className="mb-1 w-full" onClick={() => void garder(estimee)}>Noter {nombreFr(estimee, 1)} %</Bouton></> : <p className="mt-1.5 text-encre-2">{manque.length ? `Pour l’estimer, il me manque : ${manque.join(', ')}.` : 'Ces mesures ne donnent pas un résultat plausible. Vérifie le cou et le ventre.'}</p>}
        </div>
      )}

      {tout.length > 0 && (
        <Section titre="Historique">
          <ul className="groupe">
            {tout.toReversed().map((m) => (
              <li key={m.id} className="flex min-h-14 items-center gap-3 pr-1.5 pl-4">
                <span className="flex-1 first-letter:uppercase">{dateLongue(tempsDe(m.jour))}</span>
                <span className="tab font-semibold">{nombreFr(m.valeur, 1)} {unite}</span>
                <BoutonIcone nu icone="corbeille" nom={`Supprimer la mesure du ${dateLongue(tempsDe(m.jour))}`} className="text-encre-2" onClick={() => void supprimerMesure(m.id)} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </PageSecondaire>
  )
}
