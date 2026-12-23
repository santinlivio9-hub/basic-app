/** L'icône de l'appli (la tête de Rato) ou celle de l'administration (celle de Livio) : `npm run icones`. */
export function Logo({ taille = 32, admin = false }: { taille?: number; admin?: boolean }) {
  return <img src={`${import.meta.env.BASE_URL}icones/${admin ? 'admin-180' : 'icone-192'}.png`} width={taille} height={taille} alt={admin ? 'Rato Track, administration' : 'Rato Track'} className="rounded-[22.5%]" />
}
