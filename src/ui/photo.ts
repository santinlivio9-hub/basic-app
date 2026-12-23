/** Redessine une photo en plus petit : plus légère, bien tournée, et sans la localisation ni la date que l'iPhone y glisse. */
export async function reduirePhoto(f: Blob, cote: number): Promise<HTMLCanvasElement> {
  const img = await createImageBitmap(f, { imageOrientation: 'from-image' })
  const k = Math.min(1, cote / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k))
  c.height = Math.max(1, Math.round(img.height * k))
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  img.close()
  return c
}
