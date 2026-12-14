import { test, expect } from "@playwright/test";
import { simuler } from "../simulations.mjs";

// Libellés coupés : boutons visibles du panneau dont un texte ou une icône sort du cadre (bord du bouton,
// à un demi-pixel près). Le panneau se construit sans la carte : ces essais ne l'attendent pas.
const boutonsCoupes = (page) => page.evaluate(() => [...document.querySelectorAll("#panneau .btn")]
  .filter((b) => b.offsetParent !== null)
  .flatMap((b) => {
    const cadre = b.getBoundingClientRect();
    const sortis = [...b.querySelectorAll("span, svg")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && (r.left < cadre.left - 0.5 || r.right > cadre.right + 0.5);
    });
    return sortis.length ? [`${b.textContent.trim()} (${Math.round(cadre.width)} px)`] : [];
  }));

for (const vue of ["projets", "cartes", "etudes"]) {
  test(`aucun libellé coupé dans la vue ${vue}`, async ({ page }) => {
    await simuler(page);
    await page.goto("./");
    await page.locator(`label[for=vue-${vue}]`).click();
    if (vue === "etudes") {
      await page.locator("#etudes").getByRole("button", { name: "Nouvelle étude" }).click();
      await expect(page.locator("#etudes .etude-modifier")).toHaveText("Dessiner l'emprise");
    }
    expect(await boutonsCoupes(page)).toEqual([]);
  });
}

test("haut du panneau : vues, puis fonds, puis recherche ; champ effaçable", async ({ page }) => {
  await simuler(page);
  await page.goto("./");
  await expect(page).toHaveTitle("Carto Metro");
  await expect(page.locator("#replier")).toHaveText("Carto Metro");
  const y = async (sel) => (await page.locator(sel).boundingBox()).y;
  expect(await y("#vues")).toBeLessThan(await y("#fonds"));
  expect(await y("#fonds")).toBeLessThan(await y("#recherche"));
  // Vues : Études, Cartes, Projets ; fonds : Photo aérienne, Plan.
  expect(await page.locator("#vues label").allTextContents()).toEqual(["Études", "Cartes", "Projets"]);
  expect(await page.locator("#fonds label").allTextContents()).toEqual(["Photo aérienne", "Plan"]);
  // Hiérarchie : les vues pèsent plus que les outils (fonds et recherche, de même hauteur, serrés entre eux),
  // et de l'espace sépare les vues des outils, puis les outils du contenu.
  const champ = page.getByLabel("Chercher une adresse ou une parcelle");
  const boite = async (sel) => page.locator(sel).boundingBox();
  const vues = await boite("#vues"), fonds = await boite("#fonds"), recherche = await boite("#recherche"), contenu = await boite("#import");
  expect(vues.height).toBeGreaterThan(fonds.height);
  expect((await champ.boundingBox()).height).toBe(fonds.height);
  const ecartOutils = recherche.y - (fonds.y + fonds.height);
  expect(fonds.y - (vues.y + vues.height)).toBeGreaterThan(ecartOutils);
  expect(contenu.y - (recherche.y + recherche.height)).toBeGreaterThan(ecartOutils);
  // Bouton d'effacement dans le champ, seulement quand il y a du texte.
  const effacer = page.getByRole("button", { name: "Effacer la recherche" });
  await expect(effacer).toBeHidden();
  await champ.fill("avenue");
  await expect(effacer).toBeVisible();
  const c = await champ.boundingBox(), b = await effacer.boundingBox();
  expect(b.x).toBeGreaterThanOrEqual(c.x);
  expect(b.x + b.width).toBeLessThanOrEqual(c.x + c.width + 0.5);
  expect(b.y).toBeGreaterThanOrEqual(c.y - 0.5);
  expect(b.y + b.height).toBeLessThanOrEqual(c.y + c.height + 0.5);
  await effacer.click();
  await expect(champ).toHaveValue("");
  await expect(effacer).toBeHidden();
  await expect(champ).toBeFocused();
});

test("études : liste repliée à l'ouverture de l'appli, dépliée par une étude ouverte", async ({ page }) => {
  await simuler(page);
  await page.goto("./");
  await page.locator("label[for=vue-etudes]").click();
  const etudes = page.locator("#etudes");
  await expect(etudes.locator(".etudes-section")).toBeHidden();
  await etudes.getByRole("button", { name: "Nouvelle étude" }).click();
  const titre = etudes.locator(".etudes-liste-titre > button");
  await expect(titre).toHaveAttribute("aria-expanded", "true");
  await expect(etudes.locator(".etude-modifier")).toBeVisible();
  // Rouverte, l'appli montre la vue Études, liste repliée : « Études · 1 ».
  await page.reload();
  await expect(titre).toBeVisible();
  await expect(titre).toHaveText(/^Études\s*·?\s*1$/);
  await expect(titre).toHaveAttribute("aria-expanded", "false");
  await expect(etudes.locator(".etudes-liste")).toBeHidden();
  await titre.click();
  await expect(etudes.locator(".etude-ligne")).toHaveCount(1);
  await expect(etudes.locator(".etude-ligne")).toBeVisible();
  expect(await (async () => {
    const b = await titre.boundingBox(), v = await etudes.getByRole("button", { name: "Vos coordonnées" }).boundingBox();
    return b.width === v.width;
  })()).toBe(true);
});
