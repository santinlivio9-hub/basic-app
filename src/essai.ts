/**
 * L'appli de test (« Rato Test ») : même code, construit avec `ESSAI=1` et servi sous `admin/test/`.
 * Elle a sa propre base sur le téléphone et ne fait que lire en ligne : un essai raté n'abîme aucun carnet.
 */
export const ESSAI: boolean = __ESSAI__

/** Les deux applis sont sur le même site, donc dans le même stockage : chacune a ses noms. */
export const nomLocal = (nom: string, essai = ESSAI): string => (essai ? `${nom}-essai` : nom)

const LECTURES = [/^\/rest\/v1\/rpc\/mes_droits$/, /^\/auth\/v1\/(token|logout)\?/, /^\/functions\/v1\/ia$/]
/** Actions de la fonction `compte` qui ne changent rien. Une action nouvelle est refusée tant qu'elle n'est pas ajoutée ici. */
const ACTIONS = ['connexion', ...['liste', 'seances', 'mascottes', 'routines', 'droits', 'demandes', 'boutique', 'chiffres', 'annonces', 'journal'].map((a) => `admin:${a}`)]

/** Cet appel peut-il partir de l'appli de test ? */
export function lectureSeule(chemin: string, corps?: unknown): boolean {
  if (/^\/rest\/v1\/(membres|documents)\?/.test(chemin)) return corps === undefined
  if (chemin === '/functions/v1/compte') return ACTIONS.includes(String((corps as { action?: unknown } | undefined)?.action))
  return LECTURES.some((r) => r.test(chemin))
}
