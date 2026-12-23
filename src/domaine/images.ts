/** Mêmes règles que la base en ligne (`image_valable`) : JPEG, PNG ou WebP, 2 Mo au plus, et un contenu du type annoncé. */
export const IMAGE_MAX = 2 * 1024 * 1024
const ENTETE = /^data:image\/(jpeg|png|webp);base64,/

export function imageValable(t: unknown): t is string {
  if (typeof t !== 'string') return false
  const genre = ENTETE.exec(t)?.[1]
  if (!genre) return false
  const corps = t.slice(t.indexOf(',') + 1)
  if (corps.length < 16 || corps.length > Math.ceil(IMAGE_MAX / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(corps)) return false
  const o = atob(corps.slice(0, 16))
  return genre === 'jpeg' ? o.startsWith('\xff\xd8\xff') : genre === 'png' ? o.startsWith('\x89PNG\r\n\x1a\n') : o.startsWith('RIFF') && o.slice(8, 12) === 'WEBP'
}
