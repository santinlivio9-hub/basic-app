import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, type Aliment, type Categorie } from '../../catalogue/aliments.ts'
import { ajouterPrises, chercherAliments, garderAliment, supprimerAliment, supprimerRepas } from '../../db/nutrition.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { additionner, pour, REPAS, type TypeRepas } from '../../domaine/nutrition.ts'
import { AVerifier, Bouton, BoutonIcone, Champ, Feuille, Ligne, Recherche, Segments, Repere } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { Icone } from '../../ui/icones.tsx'
import { SIGNES_ALIMENTS } from '../../ui/reperes.ts'
import { Quantite } from './Quantite.tsx'
import { CHOIX_REPAS, entier, type Nutrition } from './useNutrition.ts'

/** Recherche, quantité, création : tout dans la même feuille. On enchaîne plusieurs aliments sans la refermer. */
export function AjoutAliment({ x, jour, repas, onRepas, onFermer }: { x: Nutrition; jour: string; repas: TypeRepas; onRepas: (r: TypeRepas) => void; onFermer: () => void }) {
  const [q, setQ] = useState('')
  const [categorie, setCategorie] = useState<Categorie | null>(null)
  const [choisi, choisir] = useState<Aliment | null>(null)
  const [grammes, peser] = useState(100)
  const [creation, creer] = useState<Partial<Aliment> | null>(null)
  const [fait, dire] = useState('')
  const minuterie = useRef(0)
  useEffect(() => () => clearTimeout(minuterie.current), [])
  const requete = useDeferredValue(q)
  const res = useMemo(() => chercherAliments(requete, x.alimentsPerso, x.prises, categorie).slice(0, 60), [requete, x.alimentsPerso, x.prises, categorie])

  const annoncer = (t: string) => { dire(t); clearTimeout(minuterie.current); minuterie.current = window.setTimeout(() => dire(''), 4000) }
  const ouvrir = (a: Aliment) => {
    // La dernière quantité mangée est la meilleure proposition.
    peser(x.prises.findLast((p) => p.alimentId === a.id)?.grammes ?? a.portion.g)
    choisir(a)
  }
  const valider = () => { void ajouterPrises(jour, repas, [{ aliment: choisi!, g: grammes }]); annoncer(`Ajouté : ${choisi!.nom}, ${entier(pour(choisi!, grammes).kcal)} kcal`); choisir(null); setQ('') }

  if (creation) return <CreerAliment depart={creation} onFermer={() => creer(null)} onFait={(a) => { creer(null); ouvrir(a) }} />
  if (choisi) return (
    <Feuille key="quantite" ouvert titre={choisi.nom} onFermer={() => choisir(null)} pied={<Bouton variante="principal" className="min-h-14 w-full text-lg" onClick={valider}>Ajouter {REPAS[repas].vers}</Bouton>}>
      <Quantite macros={choisi} portion={choisi.portion} grammes={grammes} onChange={peser} />
      {choisi.aVerifier && <AVerifier className="mt-4 px-1 text-[15px] text-encre-2">Moyenne des étiquettes. Pour ta marque, crée ton aliment avec les chiffres du paquet.</AVerifier>}
      {choisi.perso && <div className="mt-4 grid grid-cols-2 gap-2"><Bouton icone="crayon" onClick={() => { creer(choisi); choisir(null) }}>Modifier</Bouton><Bouton variante="danger" icone="corbeille" onClick={() => { void supprimerAliment(choisi.id); choisir(null) }}>Supprimer</Bouton></div>}
    </Feuille>
  )
  return (
    <Feuille key="recherche" ouvert titre="Ajouter un aliment" onFermer={onFermer} pied={fait ? <Bouton className="min-h-14 w-full" onClick={onFermer}>Terminer</Bouton> : undefined}>
      <div className="sticky top-0 z-10 -mx-4 bg-feuille px-4 pb-2">
        <Recherche nom="Rechercher un aliment" placeholder="Poulet, riz, skyr…" valeur={q} onChange={setQ} />
        <div className="mt-2.5"><Segments nom="Repas" valeur={repas} options={CHOIX_REPAS} onChange={onRepas} /></div>
      </div>
      <div className="min-h-[56dvh]">
        <p role="status" className={fait ? 'mb-3 flex items-center gap-2 px-1 font-semibold text-accent-texte' : 'sr-only'}>{fait && <Icone nom="valide" taille={20} strokeWidth={3} />}{fait}</p>
        {!q && !categorie && x.repasPerso.length > 0 && (
          <Bloc titre="Mes repas">
            {x.repasPerso.map((r) => {
              const l = r.elements.flatMap((e) => { const a = x.aliment(e.alimentId); return a ? [{ aliment: a, g: e.g }] : [] })
              const m = additionner(l.map((e) => pour(e.aliment, e.g)))
              return (
                <div key={r.id} className="flex items-center">
                  <div className="min-w-0 flex-1"><Ligne onClick={() => { void ajouterPrises(jour, repas, l); annoncer(`Ajouté : ${r.nom}, ${entier(m.kcal)} kcal`) }} debut={<Repere icone="dossier" ton="vert" />} titre={r.nom} detail={`${entier(m.kcal)} kcal, ${entier(m.p)} g de protéines`} droite={<Icone nom="plus" className="shrink-0 text-accent-texte" />} /></div>
                  <BoutonIcone nu icone="corbeille" nom={`Supprimer ${r.nom}`} className="mr-1.5 text-encre-2" onClick={() => void supprimerRepas(r.id)} />
                </div>
              )
            })}
          </Bloc>
        )}
        {res.length > 0 && (
          <Bloc titre={q ? undefined : categorie ? CATEGORIES[categorie] : 'Souvent mangés'}>
            {res.map((a) => <Ligne key={a.id} onClick={() => ouvrir(a)} debut={<Repere {...SIGNES_ALIMENTS[a.categorie]} />} titre={a.nom} detail={`${a.portion.nom}, ${a.portion.g} g`} droite={<span className="tab shrink-0 text-right leading-tight"><b className="chiffres text-[20px]">{entier(pour(a, a.portion.g).kcal)}</b> <span className="text-[14px] text-encre-2">kcal</span><span className="block text-[14px] text-encre-2">{nombreFr(pour(a, a.portion.g).p, 0)} g prot.</span></span>} />)}
          </Bloc>
        )}
        {q && !res.length && <p className="px-1 pt-2 pb-5 text-encre-2">Aucun aliment trouvé. Essaie un mot plus court, ou crée-le avec les chiffres du paquet.</p>}
        {!q && !categorie && (
          <Bloc titre="Parcourir">
            {(Object.keys(CATEGORIES) as Categorie[]).map((c) => <Ligne key={c} onClick={() => setCategorie(c)} debut={<Repere {...SIGNES_ALIMENTS[c]} />} titre={CATEGORIES[c]} />)}
          </Bloc>
        )}
        {categorie && !q && <Bouton icone="retour" className="mb-3 w-full" onClick={() => setCategorie(null)}>Toutes les catégories</Bouton>}
        <Bouton icone="plus" className="mb-2 w-full" onClick={() => creer({ nom: q })}>Créer un aliment</Bouton>
      </div>
    </Feuille>
  )
}

const Bloc = ({ titre, children }: { titre?: string; children: React.ReactNode }) => <section className="mb-5">{titre && <h3 className="mb-2 px-1 text-[17px]">{titre}</h3>}<div className="groupe">{children}</div></section>

function CreerAliment({ depart, onFermer, onFait }: { depart: Partial<Aliment>; onFermer: () => void; onFait: (a: Aliment) => void }) {
  const [nom, nommer] = useState(depart.nom ?? '')
  const [v, setV] = useState({ kcal: depart.kcal ?? null, p: depart.p ?? null, g: depart.g ?? null, l: depart.l ?? null, portion: depart.portion?.g ?? null } as Record<'kcal' | 'p' | 'g' | 'l' | 'portion', number | null>)
  const regler = (k: keyof typeof v) => (n: number | null) => setV((x) => ({ ...x, [k]: n }))
  const pret = nom.trim() && v.kcal !== null && v.p !== null && v.g !== null && v.l !== null
  const calcul = 4 * (v.p ?? 0) + 4 * (v.g ?? 0) + 9 * (v.l ?? 0)
  const douteux = pret && Math.abs(calcul - v.kcal!) > Math.max(40, 0.3 * v.kcal!)
  const garder = async () => onFait(await garderAliment({ id: depart.id, nom: nom.trim(), categorie: depart.categorie ?? 'plats', kcal: v.kcal!, p: v.p!, g: v.g!, l: v.l!, portion: { nom: '1 portion', g: v.portion ?? 100 } }))
  return (
    <Feuille key="creation" ouvert titre={depart.id ? 'Modifier l’aliment' : 'Créer un aliment'} onFermer={onFermer} pied={<Bouton variante="principal" className="min-h-14 w-full" disabled={!pret} onClick={() => void garder()}>Enregistrer</Bouton>}>
      <Champ nom="Nom" valeur={nom} onChange={nommer} placeholder="Barre protéinée chocolat" />
      <p className="mb-3 px-1 text-[15px] text-encre-2">Recopie la colonne « pour 100 g » du paquet.</p>
      <div className="grid grid-cols-2 gap-3">
        <ChampNombre nom="Énergie" unite="kcal" valeur={v.kcal} min={0} max={900} onChange={regler('kcal')} />
        <ChampNombre nom="Protéines" unite="g" valeur={v.p} min={0} max={100} onChange={regler('p')} />
        <ChampNombre nom="Glucides" unite="g" valeur={v.g} min={0} max={100} onChange={regler('g')} />
        <ChampNombre nom="Lipides" unite="g" valeur={v.l} min={0} max={100} onChange={regler('l')} />
        <ChampNombre className="col-span-2" nom="Poids d’une portion (facultatif)" unite="g" valeur={v.portion} min={1} max={2000} vide="100" onChange={regler('portion')} />
      </div>
      {douteux && <AVerifier className="mt-4 px-1 text-[15px]">Ces macros donnent environ {entier(calcul)} kcal, pas {entier(v.kcal!)}. Relis l’étiquette, tu peux quand même enregistrer.</AVerifier>}
    </Feuille>
  )
}
