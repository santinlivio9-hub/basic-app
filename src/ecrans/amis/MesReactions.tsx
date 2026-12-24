import { useCallback, useEffect, useState } from 'react'
import { lireSeanceAmi, useAmis } from '../../amis/amis.ts'
import type { SeanceDetail } from '../../amis/types.ts'
import { useMaintenant } from '../../ui/hooks.ts'
import { Reactions } from './Reactions.tsx'

/** Bravos et commentaires reçus sur ma séance. Rien tant que personne n'a réagi, ou sans réseau : ce n'est pas l'essentiel de la page. */
export default function MesReactions({ seance }: { seance: string }) {
  const { e } = useAmis()
  const moi = e?.moi?.id
  const t = useMaintenant(true, 60_000)
  const [s, poser] = useState<SeanceDetail | null>(null)
  const charger = useCallback(async () => { if (moi) poser(await lireSeanceAmi(moi, seance)) }, [moi, seance])
  useEffect(() => { charger().catch(() => {}) }, [charger])
  return moi && s && (s.bravos.length > 0 || s.commentaires.length > 0) ? <Reactions s={s} moi={moi} t={t} onChange={charger} /> : null
}
