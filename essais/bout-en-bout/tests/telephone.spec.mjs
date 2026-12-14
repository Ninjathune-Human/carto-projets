import { test, expect } from "@playwright/test";
import { ouvrir } from "../commun.mjs";

// Écran étroit et tactile (390 × 844) dans Chromium : la mise en page du téléphone, pas le moteur de Safari.

test("téléphone : ouverture", async ({ page }) => {
  await ouvrir(page);
  await expect(page.getByLabel("Chercher une adresse ou une parcelle")).toBeVisible();
  await expect(page.locator("#replier")).toHaveAttribute("aria-expanded", "true");
  // Rien ne déborde en largeur.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("téléphone : un lieu retenu replie le panneau et ouvre la fiche en bas", async ({ page }) => {
  await ouvrir(page);
  const champ = page.getByLabel("Chercher une adresse ou une parcelle");
  await champ.fill("nice kx 135");
  await champ.press("Enter");
  const fiche = page.locator("#fiche");
  await expect(fiche).toContainText("section KX n° 135");
  await expect(page.locator("#replier")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#corps")).toBeHidden();
  // Volet du bas : la fiche est posée en bas de l'écran et n'en couvre pas plus de la moitié.
  const boite = await fiche.boundingBox();
  expect(boite.y + boite.height).toBeGreaterThan(844 - 40);
  expect(boite.height).toBeLessThanOrEqual(844 / 2 + 1);
  await expect(fiche.getByRole("switch", { name: "Lire toutes les cartes" })).toBeVisible();
});

test("téléphone : toucher la carte, panneau replié", async ({ page }) => {
  await ouvrir(page);
  await page.locator("#replier").click();
  await page.touchscreen.tap(195, 420);
  await expect(page.locator("#fiche")).toContainText("UBa");
});
