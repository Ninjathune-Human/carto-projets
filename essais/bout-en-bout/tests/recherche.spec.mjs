import { test, expect } from "@playwright/test";
import { ouvrir, attendreCarte } from "../commun.mjs";

const champ = (page) => page.getByLabel("Chercher une adresse ou une parcelle");
const etat = (page) => page.locator("#recherche-etat");

test("une adresse à numéro est retenue d'office et lue comme un point touché", async ({ page }) => {
  await ouvrir(page);
  await champ(page).fill("12 avenue de Nice Cagnes");
  await champ(page).press("Enter");
  await expect(etat(page)).toHaveText("12 Avenue de Nice 06800 Cagnes-sur-Mer");
  await expect(page.locator("#recherche-resultats")).toBeHidden();
  await expect(page.locator("#fiche")).toContainText("UBa");
});

test("plusieurs résultats : la liste, puis une voie seulement cadrée", async ({ page }) => {
  await ouvrir(page);
  await champ(page).fill("avenue de la gare");
  await champ(page).press("Enter");
  const resultats = page.locator("#recherche-resultats button");
  await expect(resultats).toHaveCount(2);
  await expect(resultats.nth(1)).toContainText("Avenue de la Gare 06800 Cagnes-sur-Mer");
  await expect(resultats.nth(1)).toContainText("Voie");
  await resultats.nth(1).click();
  await expect(etat(page)).toHaveText("Avenue de la Gare 06800 Cagnes-sur-Mer");
  await expect(page.locator("#recherche-resultats")).toBeHidden();
  await page.waitForTimeout(1000);
  await expect(page.locator("#fiche")).toBeHidden();
});

test("une référence cadastrale mène à la parcelle", async ({ page }) => {
  const appels = await ouvrir(page);
  await champ(page).fill("nice kx 135");
  await champ(page).press("Enter");
  await expect(etat(page)).toHaveText("Nice · section KX n° 135");
  await expect(page.locator("#fiche")).toContainText("section KX n° 135");
  const where = appels.map((a) => new URL(a).searchParams.get("where")).filter(Boolean);
  expect(where).toEqual(["PARCELLE=135 AND SECT_CAD='   KX' AND CCOCOM IN ('088')"]);
});

test("états de la recherche : trop courte, sans résultat, injoignable", async ({ page }) => {
  await ouvrir(page, { injoignables: [/geocodage\/search\?q=panne/] });
  await champ(page).fill("ab");
  await champ(page).press("Enter");
  await expect(etat(page)).toHaveText("Saisissez une adresse, ou une parcelle : Cagnes BK 12.");
  await champ(page).fill("introuvable");
  await champ(page).press("Enter");
  await expect(etat(page)).toHaveText("Aucun résultat dans la Métropole.");
  await champ(page).fill("panne");
  await champ(page).press("Enter");
  await expect(etat(page)).toHaveText("Recherche injoignable, réessayez.");
});

test("la dernière vue du panneau est retrouvée à la réouverture", async ({ page }) => {
  test.setTimeout(240_000);
  await ouvrir(page);
  await page.locator("label[for=vue-cartes]").click();
  await expect(page.locator("#cartes")).toBeVisible();
  await page.reload();
  await attendreCarte(page);
  await expect(page.locator("#vue-cartes")).toBeChecked();
  await expect(page.locator("#cartes")).toBeVisible();
  await expect(page.locator("#projets")).toBeHidden();
});
