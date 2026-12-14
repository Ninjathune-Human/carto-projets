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
