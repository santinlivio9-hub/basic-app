import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // Sans carte graphique, chaque test 3D occupe plus d'un cœur : à quatre de front, l'écran ne répond plus à temps.
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'off',
    // L'écran de bienvenue ne s'affiche que dans les tests qui le demandent.
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4173', localStorage: [{ name: 'fonte-accueil', value: 'vu' }] }] },
    // Un élément introuvable se signale en 8 s, sans attendre la fin du délai du test.
    actionTimeout: 8000,
  },
  projects: [
    { name: 'appli', testIgnore: /appli-de-test|admin/ },
    // L'administration photographie les mascottes en 3D : à trois de front, la page se fige et les clics n'aboutissent plus.
    { name: 'admin', testMatch: /admin/, workers: 1 },
    // Ce test construit une appli entière : lancé avec les autres, il les ralentit jusqu'à les faire échouer.
    { name: 'essai', testMatch: /appli-de-test/, dependencies: ['appli', 'admin'] },
  ],
  webServer: { command: 'npm run apercu', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI },
})
