import { test, expect } from "@playwright/test";
import { ouvrir, attendreCarte, toucherCarte } from "../commun.mjs";

test("étude : emprise dessinée, lecture qui part seule, méthode changée sans perte, vue retrouvée", async ({ page }) => {
  test.setTimeout(300_000); // deux chargements de la carte et la lecture des trente-deux cartes
  await ouvrir(page);
  await page.locator("label[for=vue-etudes]").click();
  const etudes = page.locator("#etudes");
  await etudes.getByRole("button", { name: "Nouvelle étude" }).click();

  // La commande de l'emprise dit ce qu'elle fait, à la même place.
  const commande = etudes.locator(".etude-modifier");
  await expect(commande).toHaveText("Dessiner l'emprise");
  const place = await commande.boundingBox();
  await commande.click();
  await expect(commande).toHaveText("Terminer");
  await expect(etudes.getByRole("button", { name: "Retirer le dernier sommet" })).toBeVisible();
  const effacer = etudes.getByRole("button", { name: "Effacer l'emprise" });
  await expect(effacer).toBeVisible();
  const placeEffacer = await effacer.boundingBox();
  expect(await commande.boundingBox()).toEqual(place);

  // Trois sommets sur la carte : pendant le tracé, le toucher n'ouvre pas la fiche.
  const resume = etudes.locator(".etude-resume");
  await expect(resume).toHaveText("Touchez la carte pour poser les sommets");
  await toucherCarte(page, 560, 420);
  await expect(resume).toHaveText("1 sommet posé");
  await toucherCarte(page, 800, 420);
  await expect(resume).toHaveText("2 sommets posés");
  await toucherCarte(page, 680, 640);
  await expect(resume).toHaveText("3 sommets · touchez le premier pour fermer");
  await expect(page.locator("#fiche")).toBeHidden();
  await commande.click();
  await expect(commande).toHaveText("Modifier l'emprise");

  // La lecture part seule ; « Produire la note Word » est la seule action principale.
  const lecture = etudes.locator(".etude-lecture");
  await expect(etudes.getByRole("button", { name: "Relire les cartes" })).toBeVisible({ timeout: 90_000 });
  await expect(lecture).not.toContainText("Lecture des cartes…");
  await expect(lecture).not.toContainText("Cartes non lues");
  await expect(lecture).not.toBeEmpty();
  await expect(etudes.getByRole("button", { name: "Lire l'emprise" })).toHaveCount(0);
  const note = etudes.getByRole("button", { name: "Produire la note Word" });
  await expect(note).toBeVisible();
  await expect(note).not.toHaveAttribute("aria-disabled", "true");

  // Emprise fermée, de nouveau en modification : « Rouvrir le tracé » remplace « Retirer le dernier sommet »,
  // et ni la commande ni « Effacer l'emprise » ne bougent.
  await commande.click();
  await expect(commande).toHaveText("Terminer");
  await expect(etudes.getByRole("button", { name: "Rouvrir le tracé" })).toBeVisible();
  expect(await commande.boundingBox()).toEqual(place);
  expect(await effacer.boundingBox()).toEqual(placeEffacer);
  await commande.click();
  await expect(commande).toHaveText("Modifier l'emprise");

  // Changer de méthode n'efface rien : l'emprise dessinée revient.
  await etudes.locator("label", { hasText: "Parcelles" }).click();
  await expect(commande).toHaveText("Choisir les parcelles");
  await etudes.locator("label", { hasText: "Dessiner" }).click();
  await expect(commande).toHaveText("Modifier l'emprise");

  // À la réouverture : vue Études, étude gardée.
  await page.reload();
  await attendreCarte(page);
  await expect(page.locator("#vue-etudes")).toBeChecked();
  await expect(etudes).toBeVisible();
});

test("sans mémoire de vue, l'appli s'ouvre sur Études dès qu'il en existe une", async ({ page }) => {
  test.setTimeout(240_000);
  await ouvrir(page);
  await page.locator("label[for=vue-etudes]").click();
  await page.locator("#etudes").getByRole("button", { name: "Nouvelle étude" }).click();
  await expect(page.locator("#etudes .etude-modifier")).toHaveText("Dessiner l'emprise");
  await page.evaluate(() => localStorage.removeItem("carto-projets.vue"));
  await page.reload();
  await attendreCarte(page);
  await expect(page.locator("#vue-etudes")).toBeChecked();
});
