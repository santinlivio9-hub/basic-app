import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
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
    // Un élément introuvable se signale en 8 s, sans attendre la fin du délai du test.
    actionTimeout: 8000,
  },
  webServer: { command: 'npm run apercu', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI },
})
