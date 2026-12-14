// Essais de bout en bout : la page réelle (index.html à la racine du dépôt) dans Chromium, pilotée comme par
// un utilisateur. Trois projets : « bureau » et « telephone » (écran étroit et tactile), services simulés
// (simulations.mjs) ; « direct », sans simulation, interroge les services réels depuis une page.
// Lancement : npm ci, npx playwright install chromium, npm test (depuis ce dossier).

import { defineConfig } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "./tests",
  outputDir: "./resultats",
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never", outputFolder: "rapport" }]],
  use: {
    baseURL: `http://localhost:${PORT}/`,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    screenshot: "on",                 // une capture en fin de chaque essai, réussi ou non
    trace: "retain-on-failure",
    // La carte du SDK ArcGIS demande WebGL2 : sans carte graphique, Chromium le rend par logiciel.
    // CHROME : autre Chromium que celui de Playwright (poste sans téléchargement des navigateurs).
    launchOptions: {
      executablePath: process.env.CHROME || undefined,
      args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"],
    },
  },
  projects: [
    { name: "bureau", testIgnore: /(telephone|direct)\.spec\.mjs$/, use: { viewport: { width: 1280, height: 800 } } },
    { name: "telephone", testMatch: /telephone\.spec\.mjs$/, use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } },
    { name: "direct", testMatch: /direct\.spec\.mjs$/, use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `python3 -m http.server ${PORT} --bind 127.0.0.1 --directory ../..`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
  },
});
