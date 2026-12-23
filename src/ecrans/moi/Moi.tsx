import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router'
import { db } from '../../db/base.ts'
import { creerClub, majPrefs } from '../../db/actions.ts'
import { listeCopies } from '../../db/copies.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Theme } from '../../db/types.ts'
import { quand } from '../../domaine/dates.ts'
import { Coche, EnTete, Interrupteur, Ligne, PageSecondaire, Section, Segments, Repere } from '../../ui/base.tsx'
import { useIA } from '../mascotte/ia.ts'
import { ReglageIA } from '../mascotte/ReglageIA.tsx'
import { CarteVersion } from '../../ui/MiseAJour.tsx'
import { LignesPremium } from '../boutique/LignesPremium.tsx'

const THEMES: { v: Theme; nom: string }[] = [{ v: 'sombre', nom: 'Sombre' }, { v: 'clair', nom: 'Clair' }, { v: 'systeme', nom: 'Système' }]

export default function Moi() {
  const { prefs, clubs, club } = useDonnees()
  const compte = useLiveQuery(() => db.compte.get('compte'))
  const copie = useLiveQuery(async () => (await listeCopies()).find((c) => c.cause === 'auto'))
  const nav = useNavigate()
  const ia = useIA()
  const ajouter = async () => {
    const id = await creerClub(`Club ${clubs.length + 1}`)
    void nav(`/moi/club/${id}`)
  }
  return (
    <PageSecondaire>
      <EnTete titre="Réglages" retour="/" />
      <div className="groupe"><Ligne vers="/profil" debut={<Repere icone="moi" ton="bleu" />} titre="Mon profil" detail="Âge, taille, poids, objectif, mensurations" />
        <LignesPremium />
        <Ligne vers="/moi/compte" debut={<Repere icone="nuage" ton="violet" />} titre="Mon compte" detail={compte?.connecte ? (compte.souci === 'session' ? 'Session expirée, reconnecte-toi' : compte.email) : 'Facultatif : garde une copie en ligne'} />
      </div>
      <Section titre={clubs.length > 1 ? 'Mes clubs' : 'Mon club'}>
        <div className="groupe">
          {clubs.map((c) => (
            <div key={c.id} className="flex items-center">
              {clubs.length > 1 && <button type="button" role="radio" aria-checked={c.id === club.id} aria-label={`S’entraîner à ${c.nom}`} onClick={() => void majPrefs({ clubActifId: c.id })} className="ml-1.5 grid size-12 shrink-0 place-items-center"><Coche actif={c.id === club.id} /></button>}
              <div className={`min-w-0 flex-1 ${clubs.length > 1 ? '-ml-2.5' : ''}`}><Ligne vers={`/moi/club/${c.id}`} debut={<Repere icone="epingle" ton="orange" />} titre={c.nom} detail={`${c.machines.length} ${c.machines.length > 1 ? 'machines cochées' : 'machine cochée'}${clubs.length > 1 && c.id === club.id ? ', club actuel' : ''}`} /></div>
            </div>
          ))}
          <Ligne onClick={() => void ajouter()} titre="Ajouter un club" debut={<Repere icone="plus" ton="gris" />} droite={null} />
        </div>
      </Section>

      <Section titre="Apparence">
        <Segments nom="Thème" valeur={prefs.theme} options={THEMES} onChange={(theme) => void majPrefs({ theme })} />
      </Section>

      <Section titre="Pendant la séance">
        <div className="groupe">
          <Interrupteur debut={<Repere icone="horloge" ton="orange" />} titre="Son à la fin du repos" detail="Joue par-dessus ta musique, si le mode silencieux est coupé" actif={prefs.son} onChange={(son) => void majPrefs({ son })} />
          <Interrupteur debut={<Repere icone="son" ton="violet" />} titre="Sons des boutons" detail="Un petit clic à chaque appui, et un son par série validée" actif={prefs.clics} onChange={(clics) => void majPrefs({ clics })} />
          <Interrupteur debut={<Repere icone="jauge" ton="bleu" />} titre="Noter le RIR" detail="Répétitions qu’il te restait en réserve" actif={prefs.rirVisible} onChange={(rirVisible) => void majPrefs({ rirVisible })} />
        </div>
      </Section>

      {ia.pret && <Section titre="Discussion"><div className="groupe"><ReglageIA /></div></Section>}

      <Section titre="Mes données">
        <div className="groupe">
          <Ligne vers="/moi/donnees" debut={<Repere icone="bouclier" ton="vert" />} titre="Sauvegarde et restauration" detail={copie ? `Automatique, dernière ${quand(copie.t)}` : 'Automatique, dès que tu notes quelque chose'} />
          <Ligne vers="/moi/a-propos" debut={<Repere icone="info" ton="gris" />} titre="À propos" />
        </div>
      </Section>

      <Section titre="Mise à jour">
        <CarteVersion />
      </Section>
    </PageSecondaire>
  )
}
