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
  // Journal du géocodage, et requêtes vers data.geopf.fr en cours à son départ (les tuiles du fond Aérien
  // viennent du même hôte).
  const debut = Date.now();
  const t = () => `${((Date.now() - debut) / 1000).toFixed(1)} s`;
  let enCours = 0;
  const geopf = (r) => new URL(r.url()).host === "data.geopf.fr";
  const geocodage = (r) => r.url().includes("/geocodage/");
  page.on("request", (r) => {
    if (!geopf(r)) return;
    enCours++;
    if (geocodage(r)) console.log(`${t()} géocodage parti, ${enCours - 1} autres requêtes data.geopf.fr en cours : ${r.url()}`);
  });
  page.on("requestfinished", async (r) => {
    if (!geopf(r)) return;
    enCours--;
    if (geocodage(r)) console.log(`${t()} géocodage reçu : HTTP ${(await r.response())?.status()}, timing ${JSON.stringify(r.timing())}`);
  });
  page.on("requestfailed", (r) => {
    if (!geopf(r)) return;
    enCours--;
    if (geocodage(r)) console.log(`${t()} géocodage en échec : ${r.failure()?.errorText}, timing ${JSON.stringify(r.timing())}`);
  });
  page.on("console", (m) => { if (m.type() === "error") console.log(`${t()} console : ${m.text()}`); });
  await page.goto("./");
  const champ = page.getByLabel("Chercher une adresse ou une parcelle");
  await champ.fill("12 avenue de Nice Cagnes-sur-Mer");
  await champ.press("Enter");
  await expect(page.locator("#recherche-etat")).toContainText("Avenue de Nice", { timeout: 30_000 });
});

// Légendes réelles : celle du zonage du PLUm en couleurs (PLUm_Zonages, sous-couche 1, une entrée par zone)
// et celle des PPR, lues depuis une page (CORS) ;
// images de légende du WMS de Géorisques (GetLegendGraphic) pour chaque couche dessinée en image.
test("légendes réelles : services de la Métropole", async ({ page }) => {
  await page.goto("./");
  for (const [service, couches] of [["inscrit2/rest/services/PLU/PLUm_Zonages/MapServer", [1]], ["heberge/rest/services/PPR/MapServer", [2, 3, 4, 5, 6, 7, 9, 10]]]) {
    const lu = await page.evaluate(async (a) => {
      try {
        const j = await (await fetch(a)).json();
        // Journal : sous-couche, nom, nombre d'entrées, images présentes, premiers libellés.
        return { couches: (j.layers ?? []).map((l) => [l.layerId, (l.legend ?? []).length, (l.legend ?? []).every((e) => e.imageData && e.contentType),
          l.layerName, (l.legend ?? []).slice(0, 4).map((e) => e.label)]) };
      } catch (e) {
        return { erreur: String(e) };
      }
    }, `https://cartes.nicecotedazur.org/${service}/legend?f=json`);
    console.log(`${service} : ${JSON.stringify(lu)}`);
    expect(lu.erreur).toBeUndefined();
    for (const id of couches) {
      const c = lu.couches.find(([l]) => l === id);
      expect(c, `sous-couche ${id}`).toBeTruthy();
      expect(c[1]).toBeGreaterThan(0);
      expect(c[2]).toBe(true);
    }
  }
});

// Données réelles du PLUm par parcelle (Métropole), lues depuis une page (CORS) : à un sommet de la parcelle
// AA 326 de Cagnes-sur-Mer (zone UFc1, relevée le 19 décembre 2026), la parcelle est rendue et lisible.
test("données réelles du PLUm par parcelle", async ({ page }) => {
  await page.goto("./");
  const { requeteParcellesPlumPoint, lireParcellesPlum } = await import("../../../app/parcelles-plum.js");
  const json = await page.evaluate(async (a) => {
    try { return await (await fetch(a)).json(); } catch (e) { return { erreur: String(e) }; }
  }, requeteParcellesPlumPoint([1033483.98, 6295049.96]));
  const parcelles = lireParcellesPlum(json);
  console.log(`parcelles : ${JSON.stringify(parcelles)}`);
  const aa = parcelles.find((p) => p.section === "AA" && p.numero === 326);
  expect(aa, "parcelle AA 326").toBeTruthy();
  expect(aa.zonage).toMatch(/^UFc1/);
  expect(aa.insee).toBe("06027");
  expect(aa.hauteur).toBe("7");
});

test("légendes réelles : images du WMS de Géorisques", async ({ page }) => {
  await page.goto("./");
  const { adresseLegendeGeorisques } = await import("../../../app/legende.js");
  for (const couche of ["ALEARG_REALISE", "RADON", "risq_zonage_sismique", "SSP_ETABLISSEMENT", "SSP_INSTRUCTION", "SSP_CLASSIFICATION_SIS", "SSP_CLASSIFICATION_SUP"]) {
    const lu = await page.evaluate((src) => new Promise((r) => {
      const img = new Image();
      img.onload = () => r({ largeur: img.naturalWidth, hauteur: img.naturalHeight });
      img.onerror = () => r({ erreur: true });
      img.src = src;
    }), adresseLegendeGeorisques(couche));
    console.log(`${couche} : ${JSON.stringify(lu)}`);
    expect(lu.erreur).toBeUndefined();
    expect(lu.largeur).toBeGreaterThan(10);
  }
});
