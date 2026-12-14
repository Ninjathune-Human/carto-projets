import { test, expect } from "@playwright/test";
import { ouvrir, toucherCarte } from "../commun.mjs";

test("ouverture : carte prête, recherche et trois vues", async ({ page }) => {
  await ouvrir(page);
  await expect(page.getByRole("search")).toBeVisible();
  await expect(page.getByLabel("Chercher une adresse ou une parcelle")).toBeVisible();
  await expect(page.getByRole("button", { name: "Me localiser" })).toBeVisible();
  await expect(page.locator("#vue-projets")).toBeChecked();
  await expect(page.locator("#carte canvas").first()).toBeVisible();
  await expect(page.locator("#fiche")).toBeHidden();
});

test("toucher sans carte allumée : PLUm et cadastre lus par défaut", async ({ page }) => {
  await ouvrir(page);
  await toucherCarte(page);
  const fiche = page.locator("#fiche");
  await expect(fiche).toBeVisible();
  await expect(fiche).toContainText("UBa");
  await expect(fiche).toContainText("section KX n° 135");
  await expect(fiche).toContainText("Aucune carte allumée : le PLUm et le cadastre sont lus par défaut.");
});

test("« Lire toutes les cartes » lit tout, puis revient à la règle ordinaire", async ({ page }) => {
  await ouvrir(page);
  await toucherCarte(page);
  const fiche = page.locator("#fiche");
  await expect(fiche).toContainText("UBa");
  const tout = fiche.getByRole("switch", { name: "Lire toutes les cartes" });
  const place = await tout.boundingBox();

  await tout.click();
  await expect(tout).toHaveAttribute("aria-checked", "true");
  await expect(fiche).toContainText("Rien de relevé ici");
  await expect(fiche).toContainText("UBa");
  await expect(fiche).toContainText("section KX n° 135");
  await expect(fiche).not.toContainText("Aucune carte allumée");
  // L'interrupteur n'a pas bougé.
  expect(await tout.boundingBox()).toEqual(place);

  await tout.click();
  await expect(tout).toHaveAttribute("aria-checked", "false");
  await expect(fiche).toContainText("Aucune carte allumée");
  await expect(fiche).not.toContainText("Rien de relevé ici");
});

test("une carte allumée est lue seule ; éteinte, la fiche revient au PLUm et au cadastre", async ({ page }) => {
  await ouvrir(page);
  await page.locator("label[for=vue-cartes]").click();
  // Groupes repliés au premier lancement : on ouvre Patrimoine, puis on allume les monuments historiques.
  await page.locator("#cartes").getByRole("button", { name: "Patrimoine" }).click();
  const monuments = page.getByRole("switch", { name: "Monuments historiques" });
  await monuments.click();
  await expect(monuments).toHaveAttribute("aria-checked", "true");
  await toucherCarte(page);
  const fiche = page.locator("#fiche");
  await expect(fiche).toContainText("Monuments historiques");
  await expect(fiche).not.toContainText("UBa");
  await monuments.click();
  await expect(fiche).toContainText("UBa");
  await expect(fiche).toContainText("Aucune carte allumée");
});

test("Échap ferme la fiche", async ({ page }) => {
  await ouvrir(page);
  await toucherCarte(page);
  await expect(page.locator("#fiche")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#fiche")).toBeHidden();
});

test("règlement à l'écran : principales règles de la zone, repliées sous sa ligne", async ({ page }) => {
  await ouvrir(page, { zonePlum: "UBe", commune: "06027" });
  await toucherCarte(page);
  const fiche = page.locator("#fiche");
  await expect(fiche).toContainText("UBe");
  const regles = fiche.getByRole("button", { name: "Principales règles" });
  await expect(regles).toHaveAttribute("aria-expanded", "false");
  await expect(fiche.getByText("Hauteur", { exact: true })).toBeHidden();
  await regles.click();
  await expect(regles).toHaveAttribute("aria-expanded", "true");
  await expect(fiche.getByText("Hauteur", { exact: true })).toBeVisible();
  await expect(fiche).toContainText("À Cagnes-sur-Mer");
  await expect(fiche).toContainText("Obligations");
  await expect(fiche).not.toContainText("Spécificités locales de la commune non reprises");
  await regles.click();
  await expect(fiche.getByText("Hauteur", { exact: true })).toBeHidden();
});
