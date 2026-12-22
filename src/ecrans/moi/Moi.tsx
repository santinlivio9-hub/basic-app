import { useNavigate } from 'react-router'
import { majPrefs } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Theme } from '../../db/types.ts'
import { DISQUES_DEFAUT } from '../../domaine/disques.ts'
import { uid } from '../../domaine/seance.ts'
import { Bouton, Interrupteur, Ligne, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

const THEMES: { v: Theme; nom: string }[] = [{ v: 'sombre', nom: 'Sombre' }, { v: 'clair', nom: 'Clair' }, { v: 'systeme', nom: 'Système' }]

export default function Moi() {
  const { prefs, clubs, club } = useDonnees()
  const nav = useNavigate()
  const ajouter = async () => {
    const id = uid()
    await db.clubs.add({ id, nom: `Club ${clubs.length + 1}`, machines: [], disques: DISQUES_DEFAUT })
    await majPrefs({ clubActifId: id })
    void nav(`/moi/club/${id}`)
  }
  return (
    <>
      <h1 className="mb-3 flex min-h-12 items-center text-3xl">Moi</h1>
      <section>
        <h2 className="border-b border-trait pb-1.5 text-xl">{clubs.length > 1 ? 'Mes clubs' : 'Mon club'}</h2>
        {clubs.map((c) => (
          <div key={c.id} className="flex items-center gap-2 border-b border-trait">
            {clubs.length > 1 && (
              <button type="button" role="radio" aria-checked={c.id === club.id} aria-label={`S’entraîner à ${c.nom}`} onClick={() => void majPrefs({ clubActifId: c.id })} className="grid size-12 shrink-0 place-items-center">
                <span className={`grid size-7 place-items-center rounded-full border-2 ${c.id === club.id ? 'border-accent bg-accent text-sur-accent' : 'border-encre-2'}`}>{c.id === club.id && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
              </button>
            )}
            <div className="min-w-0 flex-1 [&>a]:border-0"><Ligne vers={`/moi/club/${c.id}`} titre={c.nom} detail={`${c.machines.length} ${c.machines.length > 1 ? 'machines cochées' : 'machine cochée'}${clubs.length > 1 && c.id === club.id ? ', club actuel' : ''}`} /></div>
          </div>
        ))}
        <Bouton variante="discret" icone="plus" className="-ml-4" onClick={() => void ajouter()}>Ajouter un club</Bouton>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-xl">Préférences</h2>
        <Segments nom="Thème" valeur={prefs.theme} options={THEMES} onChange={(theme) => void majPrefs({ theme })} />
        <div className="mt-3 border-t border-trait">
          <Interrupteur titre="Son à la fin du repos" detail="Joue par-dessus ta musique, si le mode silencieux est coupé" actif={prefs.son} onChange={(son) => void majPrefs({ son })} />
          <Interrupteur titre="Noter le RIR" detail="Répétitions qu’il te restait en réserve" actif={prefs.rirVisible} onChange={(rirVisible) => void majPrefs({ rirVisible })} />
        </div>
      </section>

      <section className="mt-6 border-t border-trait">
        <Ligne vers="/moi/donnees" titre="Sauvegarde et restauration" detail={prefs.derniereSauvegarde ? `Dernière le ${new Date(prefs.derniereSauvegarde).toLocaleDateString('fr-FR')}` : 'Aucune sauvegarde pour l’instant'} />
        <Ligne vers="/moi/a-propos" titre="À propos" />
      </section>
    </>
  )
}
