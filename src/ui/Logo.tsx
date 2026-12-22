/** Un F dont les barres sont des plaques de fonte, retenues par une goupille. */
export function Logo({ taille = 32 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" role="img" aria-label="FONTE">
      <path d="M14 8h9v48h-9z" fill="var(--encre)" />
      <path d="M26 8h26v11H26zM26 23h26v11H26z" fill="var(--encre)" />
      <path d="M26 38h11v11H26z" fill="var(--accent)" />
      <circle cx="31.5" cy="28.5" r="2.6" fill="var(--fond)" />
    </svg>
  )
}
