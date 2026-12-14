import { test, expect } from "@playwright/test";

// Sans simulation : les services de la recherche répondent-ils à une page web (en-tête CORS compris) ?
// Indicatif : dépend du réseau et des services du jour ; lancé à part, sans bloquer.

const SERVICES = {
  "géocodage de la Géoplateforme": "https://data.geopf.fr/geocodage/search?q=12+avenue+de+Nice+Cagnes-sur-Mer&limit=10&depcode=06",
  "communes des Alpes-Maritimes": "https://geo.api.gouv.fr/departements/06/communes?fields=nom,code",
  "cadastre de la Métropole par référence": "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer/8/query?where=PARCELLE%3D135+AND+SECT_CAD%3D%27+++KX%27&outFields=CODEIDENT&returnGeometry=false&f=json",
};

for (const [nom, adresse] of Object.entries(SERVICES)) {
  test(`service réel lu depuis une page : ${nom}`, async ({ page }) => {
    await page.goto("./");
    const lu = await page.evaluate(async (a) => {
      try {
        const reponse = await fetch(a);
        return { statut: reponse.status, taille: (await reponse.text()).length };
      } catch (e) {
        return { erreur: String(e) };
      }
    }, adresse);
    console.log(`${nom} : ${JSON.stringify(lu)}`);
    expect(lu.erreur).toBeUndefined();
    expect(lu.statut).toBe(200);
    expect(lu.taille).toBeGreaterThan(20);
  });
}

test("recherche réelle d'une adresse, de bout en bout", async ({ page }) => {
  await page.goto("./");
  const champ = page.getByLabel("Chercher une adresse ou une parcelle");
  await champ.fill("12 avenue de Nice Cagnes-sur-Mer");
  await champ.press("Enter");
  await expect(page.locator("#recherche-etat")).toContainText("Avenue de Nice", { timeout: 30_000 });
});
