import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'block' })

// Pendant une publication, GitHub Pages sert d'abord le code brut du dépôt : la page d'entrée non construite.
const cas = {
  'code brut servi à la place du site': { page: () => readFileSync('index.html', 'utf8'), manque: /\/src\/main\.tsx/ },
  'ancienne page, fichiers déjà remplacés': { page: () => readFileSync('dist/index.html', 'utf8'), manque: /\/assets\/.*\.js/ },
}

for (const [nom, { page: html, manque }] of Object.entries(cas)) {
  test(`publication en cours (${nom}) : un message, puis l’appli revient seule`, async ({ page }) => {
    await page.clock.install()
    await page.route('http://localhost:4173/', (r) => r.fulfill({ contentType: 'text/html', body: html() }))
    await page.route(manque, (r) => r.fulfill({ status: 404, contentType: 'text/html', body: 'absent' }))
    await page.goto('./')
    await expect(page.getByRole('status')).toContainText('Rato Track se met à jour')
    await page.unrouteAll()
    await page.clock.fastForward(15_000)
    await expect(page.getByRole('heading', { level: 1, name: 'Aujourd’hui' })).toBeVisible()
  })
}
