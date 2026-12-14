import { test, expect } from "@playwright/test";
import { ouvrir, attendreCarte, toucherCarte } from "../commun.mjs";

test("étude : emprise de deux polygones, dessinée, retouchée sur la carte, lue seule, méthode changée sans perte", async ({ page }) => {
  test.setTimeout(300_000); // deux chargements de la carte et la lecture des trente-deux cartes
  page.on("pageerror", (e) => console.log(`DIAG erreur de page : ${e.message}\n${e.stack}`));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log(`DIAG console ${m.type()} : ${m.text()}`); });
  await ouvrir(page);
  await page.locator("label[for=vue-etudes]").click();
  const etudes = page.locator("#etudes");
  await etudes.getByRole("button", { name: "Nouvelle étude" }).click();

  // La commande de l'emprise dit ce qu'elle fait, à la même place ; aucune autre commande du tracé.
  const commande = etudes.locator(".etude-modifier");
  await expect(commande).toHaveText("Dessiner l'emprise");
  const place = await commande.boundingBox();
  await commande.click();
  await expect(commande).toHaveText("Terminer");
  expect(await commande.boundingBox()).toEqual(place);
  for (const nom of ["Retirer le dernier sommet", "Effacer l'emprise", "Rouvrir le tracé"]) {
    await expect(etudes.getByRole("button", { name: nom })).toHaveCount(0);
  }

  // Trois sommets ; toucher le premier ferme le polygone. Le toucher n'ouvre pas la fiche.
  const resume = etudes.locator(".etude-resume");
  const supprimer = page.locator("#supprimer-selection");
  await expect(resume).toHaveText("Touchez la carte pour poser les sommets");
  await toucherCarte(page, 560, 420);
  await expect(resume).toHaveText("1 sommet posé");
  await toucherCarte(page, 800, 420);
  await expect(resume).toHaveText("2 sommets posés");
  await toucherCarte(page, 680, 640);
  await expect(resume).toHaveText("3 sommets · touchez le premier pour fermer");
  await toucherCarte(page, 560, 420);
  await expect(resume).toHaveText(/ m² · 3 sommets/);
  await expect(page.locator("#fiche")).toBeHidden();
  await expect(supprimer).toBeHidden();

  // Le milieu d'un côté devient un sommet, sélectionné ; Suppr le retire.
  await toucherCarte(page, 680, 420);
  await expect(resume).toHaveText(/ m² · 4 sommets/);
  await expect(supprimer).toHaveText("Supprimer le sommet");
  const placeSupprimer = await supprimer.boundingBox();
  // En bas de la carte, au centre.
  expect(placeSupprimer.y + placeSupprimer.height).toBeGreaterThan(800 - 40);
  expect(Math.abs(placeSupprimer.x + placeSupprimer.width / 2 - 640)).toBeLessThan(1);
  await page.keyboard.press("Delete");
  await expect(resume).toHaveText(/ m² · 3 sommets/);
  await expect(supprimer).toBeHidden();

  // Un sommet glissé suit la souris : la surface change, la carte ne bouge pas (les autres sommets restent).
  const avant = await resume.textContent();
  await page.waitForTimeout(1500);
  console.log(`DIAG avant le premier glisser : « ${await resume.textContent()} »`);
  await page.mouse.move(800, 420);
  await page.mouse.down();
  await page.mouse.move(830, 410, { steps: 5 });
  console.log(`DIAG pendant le premier glisser : sélection ${await supprimer.isVisible() ? await supprimer.textContent() : "aucune"}`);
  await page.mouse.move(860, 400, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  console.log(`DIAG après le premier glisser : « ${await resume.textContent()} », sélection ${await supprimer.isVisible() ? await supprimer.textContent() : "aucune"}`);
  await expect(resume).not.toHaveText(avant);
  await expect(resume).toHaveText(/ m² · 3 sommets/);
  await toucherCarte(page, 560, 420);
  await expect(supprimer).toHaveText("Supprimer le sommet");

  // Trois sommets au moins : la suppression est refusée, le message le dit.
  await supprimer.click();
  await expect(resume).toHaveText(/ m² · 3 sommets/);
  await expect(page.locator("#messages")).toContainText("Un polygone garde au moins trois sommets");

  // L'intérieur sélectionne l'emprise ; le bouton garde sa place ; Suppr l'efface, le bandeau la rétablit.
  await toucherCarte(page, 700, 487);
  await expect(supprimer).toHaveText("Supprimer l'emprise");
  expect(await supprimer.boundingBox()).toEqual(placeSupprimer);
  await page.keyboard.press("Delete");
  await expect(resume).toHaveText("Touchez la carte pour poser les sommets");
  await page.locator("#bandeau").getByRole("button", { name: "Annuler" }).click();
  await expect(resume).toHaveText(/ m² · 3 sommets/);

  // Un toucher hors de l'emprise commence un autre polygone ; toucher son premier sommet le ferme.
  await expect(resume).toContainText("touchez ailleurs pour un autre polygone");
  await toucherCarte(page, 950, 450);
  await expect(resume).toHaveText(/ m² · 1 sommet posé$/);
  await toucherCarte(page, 1100, 450);
  await toucherCarte(page, 1025, 600);
  await expect(resume).toHaveText(/ m² · 3 sommets · touchez le premier pour fermer$/);
  await toucherCarte(page, 950, 450);
  // (les parcelles coupées, relevées ensuite, s'ajoutent à la ligne : on n'en compare que le début)
  const deux = / m² · 2 polygones · 6 sommets/;
  await expect(resume).toHaveText(deux);

  // Un sommet tiré dans l'autre polygone : retouche refusée, le message le dit, rien ne change. (Pas le sommet
  // touché à l'instant pour fermer : appuyer au même endroit aussitôt après serait pour le SDK un double toucher.)
  await page.mouse.move(1100, 450);
  await page.mouse.down();
  await page.mouse.move(900, 465, { steps: 5 });
  console.log(`DIAG pendant le second glisser : sélection ${await supprimer.isVisible() ? await supprimer.textContent() : "aucune"}`);
  await page.mouse.move(700, 480, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("#messages")).toContainText("retouche annulée");
  await expect(supprimer).toHaveText("Supprimer le sommet");
  await expect(resume).toHaveText(deux);

  // L'intérieur du second le sélectionne seul : « Supprimer le polygone », à la même place ; le bandeau le rétablit.
  await toucherCarte(page, 1025, 500);
  await expect(supprimer).toHaveText("Supprimer le polygone");
  expect(await supprimer.boundingBox()).toEqual(placeSupprimer);
  await page.keyboard.press("Delete");
  await expect(resume).toHaveText(/ m² · 3 sommets/);
  await expect(resume).not.toContainText("polygones");
  await page.locator("#bandeau").getByRole("button", { name: "Annuler" }).click();
  await expect(resume).toHaveText(deux);

  // Terminer : la lecture part seule ; « Produire la note Word » est la seule action principale.
  await commande.click();
  await expect(commande).toHaveText("Modifier l'emprise");
  await expect(resume).toHaveText(/ m² · 2 polygones/);
  await expect(supprimer).toBeHidden();
  const lecture = etudes.locator(".etude-lecture");
  await expect(etudes.getByRole("button", { name: "Relire les cartes" })).toBeVisible({ timeout: 90_000 });
  await expect(lecture).not.toContainText("Lecture des cartes…");
  await expect(lecture).not.toContainText("Cartes non lues");
  await expect(lecture).not.toBeEmpty();
  await expect(etudes.getByRole("button", { name: "Lire l'emprise" })).toHaveCount(0);
  const note = etudes.getByRole("button", { name: "Produire la note Word" });
  await expect(note).toBeVisible();
  await expect(note).not.toHaveAttribute("aria-disabled", "true");
  expect(await commande.boundingBox()).toEqual(place);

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
