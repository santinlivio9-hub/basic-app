import { useEffect, useMemo, useState } from 'react'
import { ARTICLES, COLLECTIONS, objetBoutique, tarifsDe, type Objet } from '../catalogue/boutique.ts'
import { completerConfig, euros, LIMITES, type ConfigBoutique, type Formule, type ModeArticle } from '../domaine/premium.ts'
import { ImageObjet } from '../ecrans/boutique/ImageObjet.tsx'
import { annoncer } from '../ui/Annonces.tsx'
import { Bouton, Erreur, Interrupteur, PiedDePage, Section, Segments } from '../ui/base.tsx'
import { useFaire, type Rate } from './commun.ts'
import { lireBoutique, regler } from './serveur.ts'

const MODES: [ModeArticle, string][] = [['payant', 'Payant'], ['premium', 'Avec le Premium'], ['gratuit', 'Gratuit'], ['cache', 'Retiré']]
const FORMULES: [Formule, string][] = [['mois', 'Un mois'], ['an', 'Un an'], ['vie', 'À vie']]
const MOIS = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString('fr-FR', { month: 'long' }))
const LISTE = 'creux min-h-12 min-w-0 rounded-m border-2 border-transparent bg-surface px-3 text-[16px] font-semibold focus:border-accent focus:outline-none'

/** Un prix en euros, gardé en centimes. Hors des bornes d'un paiement par carte, il ne s'enregistre pas. */
function Prix({ nom, valeur, onChange }: { nom: string; valeur: number; onChange: (v: number) => void }) {
  const [texte, ecrire] = useState((valeur / 100).toFixed(2).replace('.', ','))
  const lire = (t: string) => { const n = Math.round(Number(t.replace(',', '.').trim() || NaN) * 100); return n >= 50 && n <= 20_000 ? n : null }
  const faux = lire(texte) === null
  return (
    <label className="flex shrink-0 items-center gap-1.5"><span className="sr-only">{nom}</span>
      <input inputMode="decimal" aria-invalid={faux} value={texte} onChange={(e) => { ecrire(e.target.value); const n = lire(e.target.value); if (n !== null) onChange(n) }} onBlur={() => ecrire((valeur / 100).toFixed(2).replace('.', ','))} className={`${LISTE} tab w-[84px] text-right ${faux ? 'border-alerte!' : ''}`} />
      <span className="text-encre-2">€</span>
    </label>
  )
}

export function Reglages({ rate }: { rate: Rate }) {
  const [garde, garder] = useState<ConfigBoutique | null>(null)
  const [c, poser] = useState<ConfigBoutique | null>(null)
  const [stripe, setStripe] = useState(false)
  const [vue, voir] = useState<'tenues' | 'articles'>('tenues')
  const [tour, refaire] = useState(0)
  const { occupe, erreur, faire } = useFaire(rate)
  const recevoir = (r: { config: Partial<ConfigBoutique>; stripe: boolean }) => { const x = completerConfig(r.config); garder(x); poser(x); setStripe(r.stripe); refaire((n) => n + 1) }
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void faire(async () => recevoir(await lireBoutique())) }, [])
  const change = useMemo(() => !!c && !!garde && JSON.stringify({ ...c, tarifs: 0 }) !== JSON.stringify({ ...garde, tarifs: 0 }), [c, garde])
  if (!c) return erreur ? <Erreur>{erreur}</Erreur> : <p role="status" className="py-10 text-encre-2">Lecture de la boutique…</p>
  const changer = (o: Objet, x: { mode?: ModeArticle; prix?: number }) => poser({ ...c, articles: { ...c.articles, [o.id]: { ...c.articles[o.id], ...x } } })
  const enregistrer = () => faire(async () => { recevoir(await regler({ ...c, tarifs: tarifsDe(c) })); annoncer('Boutique enregistrée') })
  const mois = Array.from({ length: 12 }, (_, i) => c.mois[i] ?? COLLECTIONS[i % COLLECTIONS.length]!.tenue.id)
  const compte = (mode: ModeArticle) => [...COLLECTIONS, ...ARTICLES].filter((o) => objetBoutique(o.id, c)!.mode === mode).length
  return (
    <>
      <div className="groupe">
        <Interrupteur actif={c.limites} onChange={(limites) => poser({ ...c, limites })} titre="Limites du gratuit" detail={`${LIMITES.routines} routines, ${LIMITES.exercices} machines ajoutées, ${LIMITES.moisCourbes} mois de courbes. Coupées : tout le monde a tout, sauf Coach, bilan et tenues.`} />
        {stripe
          ? <Interrupteur actif={c.paiement} onChange={(paiement) => poser({ ...c, paiement })} titre="Paiement par carte" detail="Fermé : les gens te demandent, et tu offres." />
          : <div className="px-4 py-3"><p className="font-semibold">Paiement par carte : fermé</p><p className="text-[15px] leading-snug text-encre-2">Les gens te demandent et tu offres. Pour encaisser, il faudra tes deux clés Stripe dans Supabase.</p></div>}
      </div>

      <Section titre="Prix du Premium">
        <div className="groupe">{FORMULES.map(([f, nom]) => <div key={f} className="flex min-h-15 items-center gap-3 px-4 py-1.5"><span className="flex-1 font-semibold">{nom}</span><Prix key={tour} nom={`Prix : ${nom}`} valeur={c.prix[f]} onChange={(n) => poser({ ...c, prix: { ...c.prix, [f]: n } })} /></div>)}</div>
      </Section>

      <Section titre="Tenues et articles" droite={`${compte('payant')} payants, ${compte('premium')} Premium`}>
        <Segments nom="Montrer" valeur={vue} options={[{ v: 'tenues', nom: 'Tenues entières' }, { v: 'articles', nom: 'Articles seuls' }]} onChange={voir} />
        <ul className="groupe mt-3">
          {(vue === 'tenues' ? COLLECTIONS : ARTICLES).map((x) => {
            const o = objetBoutique(x.id, c)!
            return (
              <li key={`${x.id}/${tour}`} className="flex items-center gap-3 py-2 pr-4 pl-2.5">
                <span className="vitrine grid w-14 shrink-0 place-items-center overflow-hidden rounded-m p-1"><ImageObjet o={{ ...o, tenue: x.tenue }} perso="livio" className="w-full" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold break-words">{o.nom}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2">
                    <select aria-label={`Accès : ${o.nom}`} value={o.mode} onChange={(e) => changer(o, { mode: e.target.value as ModeArticle })} className={`${LISTE} flex-1`}>{MODES.map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}</select>
                    {o.mode === 'payant' && <Prix nom={`Prix : ${o.nom}`} valeur={o.prix} onChange={(prix) => changer(o, { prix })} />}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section titre="Tenue du mois">
        <p className="mb-3 px-1 text-[15px] text-encre-2">Offerte aux abonnés qui ouvrent l’appli ce mois-là. Ils la gardent.</p>
        <div className="groupe">{MOIS.map((nom, i) => <label key={nom} className="flex min-h-15 items-center gap-3 px-4 py-1.5"><span className={`w-24 first-letter:uppercase ${i === new Date().getMonth() ? 'font-bold text-accent-texte' : 'font-semibold'}`}>{nom}</span><select value={mois[i]} onChange={(e) => poser({ ...c, mois: mois.map((m, j) => (j === i ? e.target.value : m)) })} className={`${LISTE} flex-1`}>{COLLECTIONS.map((t) => <option key={t.id} value={t.tenue.id}>{t.nom}</option>)}</select></label>)}</div>
      </Section>

      {(change || erreur) && (
        <PiedDePage>
          {erreur && <Erreur>{erreur}</Erreur>}
          <div className="grid grid-cols-2 gap-2"><Bouton onClick={() => { poser(garde); refaire((n) => n + 1) }}>Annuler</Bouton><Bouton variante="principal" disabled={occupe} onClick={() => void enregistrer()}>{occupe ? 'Un instant…' : 'Enregistrer'}</Bouton></div>
        </PiedDePage>
      )}
      <p className="mt-5 px-1 text-[15px] text-encre-2">Un article retiré reste à ceux qui l’ont déjà. Vendu {euros(50)} au moins : c’est le minimum d’un paiement par carte.</p>
    </>
  )
}
