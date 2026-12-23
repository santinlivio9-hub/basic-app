import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useDonnees } from '../../db/donnees.tsx'
import { decoder, importerPartage, type Partage as P } from '../../db/partage.ts'
import { Bouton, EnTete, Erreur, PageSecondaire, Zone } from '../../ui/base.tsx'
import { useLimite } from '../boutique/limite.ts'

const estInstallee = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
const estIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent)

export default function Partage() {
  const d = useDonnees()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const limite = useLimite()
  const code = params.get('r')
  const [texte, setTexte] = useState('')
  const [recu, setRecu] = useState<P | null>(null)
  const [erreur, setErreur] = useState('')
  const [copie, setCopie] = useState(false)

  const lire = async (t: string) => {
    const p = await decoder(t)
    setRecu(p)
    setErreur(p ? '' : 'Ce n’est pas une routine Rato Track. Vérifie que le lien est complet.')
  }
  useEffect(() => { if (code) void lire(code) }, [code])

  // Sur iPhone, Safari et l'appli installée ne partagent pas leurs données : un lien s'ouvre toujours dans Safari.
  const dansSafari = !!code && estIphone() && !estInstallee()
  const nom = (id: string) => d.exercice(id)?.nomFr ?? recu?.persos?.find((e) => e.id === id)?.nomFr ?? 'Exercice inconnu'

  return (
    <PageSecondaire>
      <EnTete titre={recu ? recu.nom : 'Routine d’un ami'} retour="/routines" />
      {recu ? (
        <>
          <ol className="carte mb-5 grid gap-2">{recu.exercices.map((e, i) => <li key={i} className="flex items-baseline gap-3"><span className="chiffres w-7 text-xl text-accent-texte">{e.s.replace(/e/g, '').length}×</span>{nom(e.id)}</li>)}</ol>
          {dansSafari && (
            <div className="carte mb-4">
              <p className="font-semibold">Tu as Rato Track sur l’écran d’accueil ?</p>
              <p className="mt-1 mb-3 text-encre-2">Copie le lien, ouvre l’appli, puis « Ajouter la routine d’un ami » et colle-le. Ici, tu es dans Safari : la routine n’irait pas dans l’appli.</p>
              <Bouton icone="copie" className="w-full bg-surface-2" onClick={async () => { await navigator.clipboard.writeText(location.href); setCopie(true) }}>{copie ? 'Lien copié' : 'Copier le lien'}</Bouton>
            </div>
          )}
          <Bouton variante={dansSafari ? 'second' : 'principal'} className="min-h-[60px] w-full text-lg" onClick={async () => { if (!(await limite('routines'))) return; const id = await importerPartage(recu); void nav(`/routines/${id}`, { replace: true }) }}>{dansSafari ? 'Ajouter ici quand même' : 'Ajouter à mes routines'}</Bouton>
        </>
      ) : (
        <>
          <Zone nom="Lien reçu" valeur={texte} onChange={setTexte} placeholder="Colle le lien ici" />
          <Bouton variante="principal" className="w-full" disabled={!texte.trim()} onClick={() => void lire(texte)}>Voir la routine</Bouton>
          <label className="mt-3 flex min-h-12 cursor-pointer items-center justify-center rounded-full touche font-semibold focus-within:outline-3 focus-within:outline-accent-texte active:bg-surface-2">
            Ouvrir un fichier
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) void lire(await f.text()) }} />
          </label>
        </>
      )}
      {erreur && <div className="mt-3 px-1"><Erreur>{erreur}</Erreur></div>}
    </PageSecondaire>
  )
}
