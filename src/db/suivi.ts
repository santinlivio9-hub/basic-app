import type { DBCore, DBCoreMutateRequest, Middleware } from 'dexie'

/** Tables copiées en ligne. La discussion, les portraits et la session n'y sont pas. */
export const SUIVIES = ['prefs', 'clubs', 'machinesPerso', 'exercicesPerso', 'reglagesMachine', 'reglagesExercice', 'dossiers', 'routines', 'seances', 'profil', 'mesures', 'prises', 'alimentsPerso', 'repasPerso', 'mascotte', 'tenues', 'programmes'] as const
export type Suivie = (typeof SUIVIES)[number]
const LISTE: ReadonlySet<string> = new Set(SUIVIES)
export const estSuivie = (t: string): t is Suivie => LISTE.has(t)

/** Clé d'une ligne en texte. Une clé composée devient sa liste JSON ; nos identifiants ne commencent jamais par « [ ». */
export const versId = (cle: unknown): string => (typeof cle === 'string' ? cle : JSON.stringify(cle))
export const versCle = (id: string): string | [string, string] => (id.startsWith('[') ? JSON.parse(id) as [string, string] : id)

let ecrit = 0
/** Heure de la dernière écriture du carnet depuis l'ouverture ; 0 s'il n'y en a pas eu. */
export const dernierEcrit = () => ecrit

/**
 * Note chaque ligne écrite ou supprimée dans `attente`, dans la même transaction que l'écriture :
 * si l'appli se ferme, on a soit les deux, soit aucune des deux.
 */
export const suivi: Middleware<DBCore> = {
  stack: 'dbcore',
  name: 'suivi',
  create: (coeur) => ({
    ...coeur,
    transaction: (tables, mode, options) => coeur.transaction(mode === 'readwrite' && tables.some(estSuivie) && !tables.includes('attente') ? [...tables, 'attente'] : tables, mode, options),
    table: (nom) => {
      const t = coeur.table(nom)
      if (!LISTE.has(nom)) return t
      const { primaryKey } = t.schema
      const noter = (trans: DBCoreMutateRequest['trans'], cles: readonly unknown[]) => {
        const quand = (ecrit = Date.now())
        return coeur.table('attente').mutate({ type: 'put', trans, values: cles.map((c) => ({ table: nom, id: versId(c), t: quand })) })
      }
      return {
        ...t,
        mutate: (req) => {
          if (req.type === 'deleteRange') return t.query({ trans: req.trans, values: false, query: { index: primaryKey, range: req.range } }).then(({ result }) => t.mutate(req).then((r) => (result.length ? noter(req.trans, result).then(() => r) : r)))
          const cles = req.type === 'delete' ? req.keys : req.values.map((v) => primaryKey.extractKey!(v))
          return t.mutate(req).then((r) => {
            const bonnes = r.numFailures ? cles.filter((_, i) => !(i in r.failures)) : cles
            return bonnes.length ? noter(req.trans, bonnes).then(() => r) : r
          })
        },
      }
    },
  }),
}
