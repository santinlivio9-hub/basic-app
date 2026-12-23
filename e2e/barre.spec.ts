import { expect, test } from '@playwright/test'

test('la loupe suit le doigt et ouvre l’onglet où on la lâche', async ({ page: p }) => {
  await p.goto('./')
  await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
  const b = (await p.getByRole('navigation').boundingBox())!
  const centre = (i: number) => b.x + 5 + ((b.width - 10) / 5) * (i + 0.5), y = b.y + b.height / 2
  const glisser = async (de: number, a: number) => { await p.mouse.move(centre(de), y); await p.mouse.down(); await p.mouse.move(centre(a), y, { steps: 8 }); await p.mouse.up() }

  await glisser(0, 3)
  await expect(p).toHaveURL(/#\/manger$/)
  await expect(p.getByRole('link', { name: 'Manger' })).toHaveAttribute('aria-current', 'page')
  // La loupe s'est posée sur l'onglet ouvert.
  const ecart = async (i: number) => { const l = (await p.locator('.loupe').boundingBox())!; return Math.abs(l.x + l.width / 2 - centre(i)) }
  await expect.poll(() => ecart(3)).toBeLessThan(1)

  // Lâchée sur « Séance », elle ouvre la feuille et revient à l'onglet d'où elle vient.
  await glisser(3, 2)
  await expect(p.getByRole('dialog', { name: 'Démarrer une séance' })).toBeVisible()
  await expect(p).toHaveURL(/#\/manger$/)
  await p.keyboard.press('Escape')
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await expect.poll(() => ecart(3)).toBeLessThan(1)

  await p.getByRole('navigation').getByRole('link', { name: 'Progrès' }).click()
  await expect(p).toHaveURL(/#\/progres$/)
  await expect.poll(() => ecart(4)).toBeLessThan(1)
})
