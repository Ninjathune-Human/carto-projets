import test from "node:test";
import assert from "node:assert/strict";
import { partiesLegende, entreesService, adresseLegendeGeorisques, adresseLegendeService, creerLegende } from "../legende.js";
import { CALQUES } from "../calques.js";

// --- DOM factice : ce qu'utilise creerLegende ---

function element(nom, doc) {
  return {
    tagName: nom.toUpperCase(), ownerDocument: doc, enfants: [], attributs: {}, classes: new Set(),
    textContent: "", hidden: false, ecouteurs: {},
    get className() { return [...this.classes].join(" "); },
    set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); },
    append(...e) { this.enfants.push(...e); },
    replaceChildren(...e) { this.enfants = e; },
    replaceWith(e) { this.remplacePar = e; },
    setAttribute(n, v) { this.attributs[n] = String(v); },
    getAttribute(n) { return this.attributs[n] ?? null; },
    addEventListener(type, f) { (this.ecouteurs[type] ??= []).push(f); },
    emettre(type) { for (const f of this.ecouteurs[type] ?? []) f({ type, currentTarget: this }); },
    click() { this.emettre("click"); },
  };
}
const documentFactice = () => { const doc = {}; doc.createElement = (n) => element(n, doc); doc.createElementNS = (_e, n) => element(n, doc); return doc; };
const conteneurFactice = () => element("section", documentFactice());
const chercher = (el, p) => { if (p(el)) return el; for (const e of el.enfants ?? []) { const t = chercher(e, p); if (t) return t; } return null; };
const tous = (el, p, r = []) => { if (p(el)) r.push(el); for (const e of el.enfants ?? []) tous(e, p, r); return r; };
const texte = (el) => [el.textContent, ...(el.enfants ?? []).map(texte)].filter(Boolean).join(" ");
const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
const PLUM = "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer";
const PPR = "https://cartes.nicecotedazur.org/heberge/rest/services/PPR/MapServer";

// --- ce que montre la légende de chaque carte ---

test("legende_adresses", () => {
  assert.equal(adresseLegendeService(PLUM), `${PLUM}/legend?f=json`);
  // Lien de légende annoncé par les capacités du WMS de Géorisques (GetLegendGraphic, SLD 1.1.0).
  assert.equal(adresseLegendeGeorisques("ALEARG_REALISE"),
    "https://www.georisques.gouv.fr/services?language=fre&version=1.3.0&service=WMS&request=GetLegendGraphic&sld_version=1.1.0&layer=ALEARG_REALISE&format=image/png");
});

test("legende_parties", () => {
  // PLUm : le zonage seul ; PPR : les sous-couches de la carte, dans leur ordre.
  assert.deepEqual(partiesLegende(par.plum), [{ service: "https://cartes.nicecotedazur.org/inscrit2/rest/services/PLU/PLUm_Zonages/MapServer", couche: 1 }]);
  assert.deepEqual(partiesLegende(par.ppri), [{ service: PPR, couche: 2 }, { service: PPR, couche: 3 }]);
  // Service entier (cadastre) ; raster de bruit : la sous-couche dessinée (Lden) seule.
  assert.deepEqual(partiesLegende(par.cadastre), [{ service: par.cadastre.services[0].url, couche: null }]);
  assert.deepEqual(partiesLegende(par.bruitroute), [{ service: par.bruitroute.services[0].url, couche: 1 }]);
  // Rendus de l'appli : un aperçu par valeur ou par rendu, avec son libellé.
  assert.deepEqual(partiesLegende(par.peb).map((p) => p.libelle), ["Zone A", "Zone B", "Zone C", "Zone D"]);
  assert.deepEqual(partiesLegende(par.continuite).map((p) => p.libelle),
    ["Corridor à conserver", "Corridor à restaurer", "Réservoir de biodiversité, zone cœur", "Réservoir de biodiversité, zone élargie"]);
  // Trame verte et bleue du PLUm : légende du service pour les lignes et les surfaces, rendu de l'appli pour la bande.
  const TVB = "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/Trame_Verte_et_Bleue_PLUm/MapServer";
  assert.deepEqual(partiesLegende(par.tvbplum).map((p) => p.libelle ?? `${p.service}/${p.couche}`),
    [`${TVB}/0`, "Bande tampon de corridor écologique (50 m de part et d'autre)", `${TVB}/1`]);
  assert.deepEqual(partiesLegende(par.natura2000).map((p) => p.libelle), ["Directive Habitats (ZSC)", "Directive Oiseaux (ZPS)"]);
  assert.deepEqual(partiesLegende(par.sites).map((p) => p.libelle), ["Site classé", "Site inscrit"]);
  assert.deepEqual(partiesLegende(par.electricite).map((p) => p.libelle), ["Zone de servitude (I4)", "Ligne aérienne", "Ligne souterraine"]);
  assert.deepEqual(partiesLegende(par.cavites).map((p) => [p.libelle, p.symbole.type]), [["Cavité recensée", "simple-marker"]]);
  // Images de Géorisques : une par couche du WMS.
  assert.deepEqual(partiesLegende(par.argiles), [{ image: adresseLegendeGeorisques("ALEARG_REALISE") }]);
  assert.equal(partiesLegende(par.solspollues).length, 4);
  // Toute carte a une légende ; tout aperçu dessiné a son libellé.
  for (const c of CALQUES) {
    const parties = partiesLegende(c);
    assert.ok(parties.length, c.id);
    for (const p of parties) if (p.symbole) assert.ok(p.libelle, c.id);
  }
});

const IMAGE = "iVBORw0KGgo=";
const REPONSE = { layers: [
  { layerId: 2, layerName: "Vallons", legend: [{ label: "", imageData: IMAGE, contentType: "image/png" }] },
  { layerId: 3, layerName: "Zonages", legend: [{ label: "Zone rouge", imageData: IMAGE, contentType: "image/png" }, { label: "Zone bleue", imageData: IMAGE, contentType: "image/png" }] },
] };

test("legende_entrees_service", () => {
  assert.deepEqual(entreesService(REPONSE, 3), [
    { libelle: "Zone rouge", image: `data:image/png;base64,${IMAGE}` }, { libelle: "Zone bleue", image: `data:image/png;base64,${IMAGE}` },
  ]);
  // Libellé vide : le nom de la sous-couche.
  assert.deepEqual(entreesService(REPONSE, 2).map((e) => e.libelle), ["Vallons"]);
  assert.equal(entreesService(REPONSE, null).length, 3);
  assert.throws(() => entreesService(REPONSE, 9), "sous-couche absente");
  assert.throws(() => entreesService({ error: { code: 500 } }, 3));
  assert.throws(() => entreesService(null, 3));
});

// --- encart ---

const bouton = (c) => chercher(c, (e) => e.tagName === "BUTTON");
const corps = (c) => chercher(c, (e) => e.id === bouton(c).attributs["aria-controls"]);
const titres = (c) => tous(c, (e) => e.classes?.has("legende-carte")).map((e) => e.textContent);
const libelles = (c) => tous(c, (e) => e.classes?.has("legende-libelle")).map((e) => e.textContent);

test("legende_encart", () => {
  const c = conteneurFactice();
  const l = creerLegende(c, { lire: async () => REPONSE });
  l.afficher([]);
  assert.equal(c.hidden, true, "sans carte allumée, pas d'encart");
  l.afficher(["peb", "natura2000"]);
  assert.equal(c.hidden, false);
  const b = bouton(c);
  assert.equal(texte(b).replace(/\s+/g, " ").trim(), "Légende 2");
  assert.equal(b.attributs["aria-expanded"], "false");
  assert.equal(corps(c).hidden, true, "replié par défaut");
  assert.ok(chercher(b, (e) => e.attributs?.class === "chevron"), "chevron");
  // La commande reste en bas de l'encart, le contenu s'ouvre au-dessus.
  assert.equal(c.enfants.at(-1), b);
  b.click();
  assert.equal(b.attributs["aria-expanded"], "true");
  assert.equal(corps(c).hidden, false);
  // Cartes dans l'ordre de la liste, aperçus dessinés et libellés.
  assert.deepEqual(titres(c), ["Natura 2000", "Bruit de l'aéroport (PEB)"]);
  assert.deepEqual(libelles(c), ["Directive Habitats (ZSC)", "Directive Oiseaux (ZPS)", "Zone A", "Zone B", "Zone C", "Zone D"]);
  assert.equal(tous(c, (e) => e.attributs?.class === "legende-apercu").length, 6);
  // Repliée puis rouverte, elle garde son état d'une carte à l'autre.
  l.afficher(["peb"]);
  assert.equal(corps(c).hidden, false);
  assert.equal(texte(bouton(c)).replace(/\s+/g, " ").trim(), "Légende 1");
  b.click();
  assert.equal(corps(c).hidden, true);
});

test("legende_service_lu_une_fois", async () => {
  const c = conteneurFactice();
  const lus = [];
  let repondre;
  const l = creerLegende(c, { lire: (url) => { lus.push(url); return new Promise((r) => { repondre = r; }); } });
  l.afficher(["ppri", "pprmvt"]);
  bouton(c).click();
  assert.deepEqual(lus, [adresseLegendeService(PPR)], "même service : une seule lecture");
  assert.match(texte(corps(c)), /Chargement…/);
  repondre({ layers: [...REPONSE.layers, { layerId: 4, layerName: "Mouvements", legend: [{ label: "Zone R", imageData: IMAGE, contentType: "image/png" }] },
    { layerId: 5, layerName: "Cavités", legend: [{ label: "", imageData: IMAGE, contentType: "image/png" }] }] });
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(!texte(corps(c)).includes("Chargement…"));
  assert.deepEqual(libelles(c), ["Vallons", "Zone rouge", "Zone bleue", "Zone R", "Cavités"]);
  const img = chercher(c, (e) => e.tagName === "IMG");
  assert.equal(img.src, `data:image/png;base64,${IMAGE}`);
  assert.equal(img.alt, "");
  l.afficher(["ppri"]);
  assert.equal(lus.length, 1, "légende gardée");
});

test("legende_indisponible", async () => {
  const c = conteneurFactice();
  const lus = [];
  const l = creerLegende(c, { lire: async (url) => { lus.push(url); throw new Error("réseau"); } });
  l.afficher(["ppri"]);
  assert.deepEqual(lus, [], "rien n'est lu tant que la légende est repliée");
  bouton(c).click();
  await new Promise((r) => setTimeout(r, 0));
  assert.match(texte(corps(c)), /Légende indisponible/);
  // Image de Géorisques qui ne se charge pas : la même mention à sa place.
  l.afficher(["argiles"]);
  const img = chercher(c, (e) => e.tagName === "IMG");
  assert.equal(img.src, adresseLegendeGeorisques("ALEARG_REALISE"));
  assert.equal(img.alt, "Légende : Argiles (retrait-gonflement)");
  img.emettre("error");
  assert.equal(img.remplacePar.textContent, "Légende indisponible");
});

test("legende_apercus", () => {
  const c = conteneurFactice();
  creerLegende(c, { lire: async () => REPONSE }).afficher(["voiesferrees", "electricite", "znieff", "cavites"]);
  const apercus = tous(c, (e) => e.attributs.class === "legende-apercu");
  // Ordre de la liste : ZNIEFF (2, puis 1), cavités, électricité (zone, lignes), voies ferrées.
  // Trame croisée : des traits ; ligne en tirets ; contour en tirets (ZNIEFF 2) ; point en cercle.
  const [znieff2, , cavite, zone, aerien, souterrain, t1] = apercus;
  assert.ok(tous(t1, (e) => e.tagName === "LINE").length >= 4, "trame croisée");
  assert.equal(chercher(zone, (e) => e.tagName === "RECT").attributs.fill, "rgba(190, 232, 255, 0.4)");
  assert.equal(chercher(aerien, (e) => e.tagName === "LINE").attributs["stroke-dasharray"], undefined);
  assert.ok(chercher(souterrain, (e) => e.tagName === "LINE").attributs["stroke-dasharray"]);
  assert.ok(tous(znieff2, (e) => e.tagName === "RECT").some((r) => r.attributs["stroke-dasharray"]), "contour en tirets");
  assert.ok(chercher(cavite, (e) => e.tagName === "CIRCLE"));
});
