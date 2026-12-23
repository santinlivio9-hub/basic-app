import { describe, expect, it } from 'vitest'
import { IMAGE_MAX, imageValable } from './images.ts'

const image = (genre: string, debut: string, taille = 40) => `data:${genre};base64,${btoa(debut.padEnd(taille, '\0'))}`
const JPEG = '\xff\xd8\xff\xe0', PNG = '\x89PNG\r\n\x1a\n', WEBP = 'RIFF\x20\0\0\0WEBP'

describe('images acceptées', () => {
  it.each([['image/jpeg', JPEG], ['image/png', PNG], ['image/webp', WEBP]])('%s', (g, o) => { expect(imageValable(image(g, o))).toBe(true) })
  it.each([
    ['un autre type', image('image/svg+xml', '<svg onload=1>')],
    ['une page web déguisée', image('image/jpeg', '<html><script>')],
    ['un PNG annoncé JPEG', image('image/jpeg', PNG)],
    ['un son en RIFF', image('image/webp', 'RIFF\x20\0\0\0WAVE')],
    ['un fichier trop lourd', image('image/jpeg', JPEG, IMAGE_MAX + 10)],
    ['du texte', 'bonjour'], ['une adresse web', 'https://exemple.fr/a.jpg'], ['rien', undefined], ['un nombre', 5],
  ])('refuse %s', (_, t) => { expect(imageValable(t)).toBe(false) })
  it('accepte jusqu’à 2 Mo pile', () => { expect(imageValable(image('image/jpeg', JPEG, IMAGE_MAX))).toBe(true) })
})
