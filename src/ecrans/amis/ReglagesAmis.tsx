import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { agir, useAmis } from '../../amis/amis.ts'
import { photoCarree } from '../../amis/images.ts'
import { Visage } from '../../amis/Visage.tsx'
import { Bouton, Champ, EnTete, Feuille, Interrupteur, Ligne, PageSecondaire, Repere, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { annoncer } from '../../ui/Annonces.tsx'
import { compte, tenter } from './morceaux.tsx'
import { ChoixVisible } from './Rejoindre.tsx'

export default function ReglagesAmis() {
  const { pret, connecte, e } = useAmis()
  const nav = useNavigate()
  const fichier = useRef<HTMLInputElement>(null)
  const moi = e?.moi
  const [nom, setNom] = useState('')
  const [occupe, occuper] = useState(false)
  const [quitter, setQuitter] = useState(false)
  useEffect(() => { if (moi) setNom(moi.pseudo) }, [moi?.pseudo]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!pret) return null
  if (!connecte || !e || !moi) return <Navigate to="/amis" replace />
  const photo = async (f: File | undefined) => {
    if (!f) return
    occuper(true)
    let p = ''
    try { p = await photoCarree(f) } catch { annoncer('Cette image ne peut pas être lue. Essaie une photo JPEG.') }
    if (p) await tenter(() => agir('photo', { photo: p }), 'Photo changée. Seuls tes amis la voient.')
    occuper(false)
  }
  return (
    <PageSecondaire>
      <EnTete titre="Réglages des amis" retour="/amis" />
      <div className="carte flex items-center gap-4">
        <Visage p={moi} className="size-[92px]" />
        <div className="grid min-w-0 flex-1 gap-2">
          <Bouton icone="photo" disabled={occupe} onClick={() => fichier.current?.click()}>{occupe ? 'Un instant…' : moi.photo ? 'Changer la photo' : 'Mettre ma photo'}</Bouton>
          {moi.photo && <Bouton icone="cintre" disabled={occupe} onClick={() => void tenter(() => agir('photo', { photo: null }), 'Ta mascotte est de retour')}>Remettre ma mascotte</Bouton>}
          <input ref={fichier} type="file" accept="image/*" aria-label="Choisir ma photo" className="hidden" onChange={(x) => { void photo(x.target.files?.[0]); x.target.value = '' }} />
        </div>
      </div>
      <p className="mt-2 mb-5 px-1 text-[15px] leading-snug text-encre-2">Ta photo se montre à tes amis et à ceux à qui tu envoies une demande. Les autres voient ta mascotte.</p>
      <form onSubmit={(x) => { x.preventDefault(); if (nom.trim() && nom.trim() !== moi.pseudo) void tenter(() => agir('regler', { pseudo: nom.trim() }), 'Nom changé') }}>
        <Champ nom="Nom affiché" maxLength={30} valeur={nom} onChange={setNom} enterKeyHint="done" />
        {nom.trim() && nom.trim() !== moi.pseudo && <Bouton type="submit" variante="principal" className="w-full">Enregistrer ce nom</Bouton>}
      </form>

      <Section titre="Qui peut me trouver" ton="violet" icone="recherche"><ChoixVisible valeur={moi.visible} onChange={(visible) => void tenter(() => agir('regler', { visible }))} /></Section>
      <Section titre="Ce que voient mes amis" ton="violet" icone="oeil">
        <div className="groupe">
          <Interrupteur debut={<Repere icone="seance" ton="orange" />} titre="Mes séances" detail="Exercices, charges, records et régularité" actif={moi.partage} onChange={(partage) => void tenter(() => agir('regler', { partage }))} />
          <Ligne vers={`/amis/${moi.id}`} debut={<Repere icone="moi" ton="violet" />} titre="Voir mon profil comme eux" />
        </div>
        <p className="mt-2 px-1 text-[15px] leading-snug text-encre-2">Jamais ton poids, tes mensurations, tes repas, tes notes, ton club ni ton nom de famille.</p>
      </Section>
      {e.bloques.length > 0 && <Section titre={compte(e.bloques.length, 'personne bloquée', 'personnes bloquées')}><ul className="groupe">{e.bloques.map((b) => <li key={b.id} className="flex min-h-14 items-center gap-3 py-1 pr-2 pl-4"><span className="min-w-0 flex-1 truncate font-semibold">{b.pseudo}</span><Bouton variante="discret" className="px-3!" aria-label={`Débloquer ${b.pseudo}`} onClick={() => void tenter(() => agir('bloquer', { qui: b.id, oui: false }), `Tu as débloqué ${b.pseudo}`)}>Débloquer</Bouton></li>)}</ul></Section>}
      <Section><div className="groupe"><Ligne onClick={() => setQuitter(true)} debut={<span className="repere text-alerte"><Icone nom="sortie" taille={23} /></span>} titre={<span className="text-alerte">Quitter les amis</span>} detail="Ton compte et ton carnet restent" /></div></Section>
      <Feuille ouvert={quitter} titre="Quitter les amis ?" onFermer={() => setQuitter(false)} pied={<Bouton variante="danger" className="w-full" onClick={async () => { setQuitter(false); if (await tenter(() => agir('quitter'), 'Tu as quitté les amis')) void nav('/', { replace: true }) }}>Quitter les amis</Bouton>}>
        <p>Ta liste d’amis, tes bravos, tes commentaires, ta photo et ton code sont effacés, et plus personne ne voit tes séances. Ton compte et ton carnet ne changent pas.</p>
      </Feuille>
    </PageSecondaire>
  )
}
