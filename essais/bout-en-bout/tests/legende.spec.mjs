import { test, expect } from "@playwright/test";
import { ouvrir } from "../commun.mjs";

// Légende des cartes allumées : encart en bas à droite, à gauche des boutons de zoom, replié par défaut ;
// sa commande ne bouge pas quand il s'ouvre.
test("légende : encart replié, ouvert au-dessus de sa commande, à côté du zoom", async ({ page }) => {
  await ouvrir(page);
  const legende = page.locator("#legende");
  await expect(legende).toBeHidden();
  await page.locator("label[for=vue-cartes]").click();
  await page.locator("#cartes").getByRole("button", { name: "Servitudes" }).click();
  const electricite = page.getByRole("switch", { name: "Électricité", exact: true });
  await electricite.click();
  await expect(electricite).toHaveAttribute("aria-checked", "true");
  await expect(legende).toBeVisible();
  const commande = legende.getByRole("button", { name: /^Légende/ });
  await expect(commande).toHaveText(/Légende\s*·?\s*1/);
  await expect(commande).toHaveAttribute("aria-expanded", "false");
  await expect(legende.getByText("Ligne aérienne")).toBeHidden();
  const avant = await commande.boundingBox();

  await commande.click();
  await expect(commande).toHaveAttribute("aria-expanded", "true");
  await expect(legende.getByText("Ligne aérienne")).toBeVisible();
  await expect(legende.getByText("Zone de servitude (I4)")).toBeVisible();
  expect(await commande.boundingBox()).toEqual(avant);

  // Aucun chevauchement avec les boutons de zoom du SDK ; bas de l'encart aligné sur le leur.
  const zoom = page.locator("#carte").getByRole("button", { name: /zoom/i });
  await expect(zoom.first()).toBeVisible();
  const boites = await Promise.all((await zoom.all()).map((b) => b.boundingBox()));
  const encart = await legende.boundingBox();
  console.log(`encart ${JSON.stringify(encart)} ; zoom ${JSON.stringify(boites)}`);
  const secantes = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  for (const b of boites) expect(secantes(encart, b), JSON.stringify({ encart, b })).toBe(false);
  const basZoom = Math.max(...boites.map((b) => b.y + b.height));
  expect(Math.abs(encart.y + encart.height - basZoom)).toBeLessThanOrEqual(4);

  // Éteinte, la dernière carte emporte l'encart.
  await electricite.click();
  await expect(legende).toBeHidden();
});
