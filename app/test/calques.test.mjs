import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CALQUES, ORDRE_CARTE, indexCalque, CLE_CALQUES, calquesMemorises, memoriserCalques,
  texteCalqueInjoignable, COUCHES_PLUM, MENTION_UDAP, MENTION_SERVITUDE, groupesCalques,
  couchesDessinees, couchesTraits,
} from "../calques.js";

// Stockage minimal façon localStorage.
function stockage(valeurs = {}) {
  const m = new Map(Object.entries(valeurs));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
  };
}

test("calques_descriptions", () => {
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre", "monuments", "sites", "spr", "electricite",
    "gaz", "aerien", "forets", "captages", "ppr-paillon"]);
  const racine = "https://cartes.nicecotedazur.org/";
  const SERV = racine + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  assert.deepEqual(par.plum.services, [{ url: racine + "heberge2/rest/services/PLU/PLUm/MapServer", couches: COUCHES_PLUM }]);
  assert.equal(COUCHES_PLUM.length, 86);
  assert.deepEqual(COUCHES_PLUM.slice(-3), [83, 95, 96]);
  assert.equal(par.cadastre.services[0].url, racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer");
  assert.equal(par.cadastre.services[0].couches, undefined);
  assert.equal(par.cadastre.opacite, 1);
  assert.equal(par.cadastre.attribution, null);
  assert.deepEqual(par.monuments.services[0].couches, [0, 21]);
  assert.equal(par.monuments.services[0].url, SERV);
  assert.deepEqual(par.spr.services, [{ url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", couches: [0] }]);
  assert.deepEqual(par.electricite.services[0].couches, [28, 29, 30, 31]);
  assert.equal(par.electricite.nom, "Électricité et radioélectricité");
  assert.equal(par["ppr-paillon"].tolerance, 95);
  assert.equal(par.monuments.mention, MENTION_UDAP);
  assert.equal(par.gaz.mention, MENTION_SERVITUDE);
  assert.equal(par["ppr-paillon"].mention, "PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur");
  for (const c of CALQUES) {
    assert.ok(c.nom && c.groupe, c.id);
    if (c.id !== "cadastre") assert.equal(c.attribution, "Métropole Nice Côte d'Azur", c.id);
    if (c.id === "plum" || c.id === "cadastre") { assert.equal(c.classer, undefined); continue; }
    assert.equal(typeof c.classer, "function", c.id);
    assert.equal(c.services.length, 1, c.id);
    assert.ok(c.vide && c.mention, c.id);
    assert.equal(c.opacite, 0.8, c.id);
  }
  assert.deepEqual([...ORDRE_CARTE].sort(), CALQUES.map((c) => c.id).sort());
  assert.deepEqual(ORDRE_CARTE, ["cadastre", "spr", "sites", "monuments", "forets", "captages", "gaz",
    "ppr-paillon", "aerien", "electricite", "plum"]);
});

test("groupes_calques", () => {
  assert.deepEqual(groupesCalques().map((g) => [g.nom, g.calques.map((c) => c.id)]), [
    ["Urbanisme", ["plum", "cadastre"]],
    ["Patrimoine", ["monuments", "sites", "spr"]],
    ["Servitudes", ["electricite", "gaz", "aerien", "forets", "captages", "ppr-paillon"]],
  ]);
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("cadastre", ["plum", "monuments"]), 0);
  assert.equal(indexCalque("monuments", ["cadastre", "plum"]), 1);
  assert.equal(indexCalque("plum", ["cadastre", "electricite", "monuments"]), 3);
  assert.equal(indexCalque("electricite", ["cadastre", "monuments", "plum"]), 2);
});

test("memoire_calques", () => {
  const s = stockage();
  memoriserCalques(s, ["cadastre", "plum"]);
  assert.equal(CLE_CALQUES, "carto-projets.calques");
  assert.deepEqual(calquesMemorises(s), ["plum", "cadastre"]);
  const s2 = stockage();
  memoriserCalques(s2, ["monuments", "plum"]);
  assert.deepEqual(calquesMemorises(s2), ["plum", "monuments"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["patrimoine","gaz"]' })), ["gaz"]);
  assert.deepEqual(calquesMemorises(stockage()), [], "absent");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: "{" })), [], "JSON illisible");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '"plum"' })), [], "pas une liste");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["inconnu","plum","plum"]' })), ["plum"]);
  assert.deepEqual(calquesMemorises(undefined), []);
  const quiLeve = { getItem() { throw new DOMException("refusé", "SecurityError"); }, setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.deepEqual(calquesMemorises(quiLeve), []);
  assert.doesNotThrow(() => memoriserCalques(quiLeve, ["plum"]));
  assert.doesNotThrow(() => memoriserCalques(undefined, ["plum"]));
});

test("texte_injoignable", () => {
  assert.equal(texteCalqueInjoignable("PLUm"), "Calque PLUm injoignable.");
  assert.equal(texteCalqueInjoignable("Monuments historiques"), "Calque Monuments historiques injoignable.");
});

// Le serveur PLU_Servitudes dessine toutes ses couches quel que soit le filtre demandé : ses cartes
// sont dessinées par le navigateur, une couche d'entités par sous-couche.
test("cartes_dessinees_par_entites", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const parEntites = CALQUES.filter((c) => c.services[0].url === SERV).map((c) => c.id);
  assert.deepEqual(parEntites, ["monuments", "sites", "electricite", "gaz", "aerien", "forets", "captages", "ppr-paillon"]);
  for (const c of CALQUES) assert.equal(c.services[0].entites === true, parEntites.includes(c.id), c.id);
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const champs = (id) => Object.fromEntries(Object.entries(par[id].services[0].etiquettes ?? {}).map(([k, e]) => [k, e.champ]));
  assert.deepEqual(champs("monuments"), { 0: "IDENT" });
  assert.deepEqual(champs("sites"), { 22: "IDENT" });
  assert.deepEqual(champs("electricite"), { 30: "LIBELLE", 31: "LIBELLE" });
  assert.equal(par.electricite.services[0].etiquettes[30].echelleMax, 60000);
  assert.equal(par.electricite.services[0].etiquettes[31].echelleMax, 60000);
  for (const id of ["gaz", "aerien", "forets", "captages", "ppr-paillon"]) assert.equal(par[id].services[0].etiquettes, undefined, id);
});

test("couches_dessinees", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  // de bas en haut : la première couche listée est la plus haute, comme dans la table du service
  const monuments = couchesDessinees(par.monuments.services[0]);
  assert.deepEqual(monuments.map((c) => [c.url, c.etiquette?.champ ?? null, c.style]), [
    [SERV + "/21", null, null], [SERV + "/0", "IDENT", null],
  ]);
  assert.deepEqual(couchesDessinees(par.electricite.services[0]).map((c) => c.url.slice(SERV.length)), ["/31", "/30", "/29", "/28"]);
  assert.deepEqual(couchesDessinees({ url: "https://x/MapServer", couches: [], entites: true }), []);
});

// Styles réglés par l'appli (le reste vient du service) : trames lisibles en superposition de la
// trame orange en diagonale descendante du site patrimonial remarquable (image du service AVAP_SPR).
test("styles_cartes", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const style = (id, couche) => par[id].services[0].styles?.[couche];
  const sites = style("sites", 22).rendu;
  assert.equal(sites.type, "unique-value");
  assert.equal(sites.field, "TYPE_");
  const classe = sites.uniqueValueInfos.find((i) => i.value === "C").symbol;
  const inscrit = sites.uniqueValueInfos.find((i) => i.value === "I").symbol;
  assert.equal(classe.style, "forward-diagonal");
  assert.equal(classe.outline.style, "solid");
  assert.equal(inscrit.style, "forward-diagonal");
  assert.equal(inscrit.outline.style, "dash");
  assert.deepEqual(sites.defaultSymbol, inscrit);
  const forets = style("forets", 20).rendu;
  assert.equal(forets.type, "simple");
  assert.equal(forets.symbol.style, "vertical");
  assert.ok(!["backward-diagonal", "forward-diagonal", "diagonal-cross"].includes(forets.symbol.style));
  assert.ok(forets.symbol.color[3] > 0);
  // électricité : épaisseur selon l'échelle, contours des zones PT1 et PT2
  assert.equal(style("electricite", 28).surfacique, false);
  assert.equal(style("electricite", 30).surfacique, true);
  assert.equal(style("electricite", 31).surfacique, true);
  for (const n of [28, 30, 31]) {
    const p = style("electricite", n).paliers;
    assert.ok(p.length >= 2, n);
    for (let i = 1; i < p.length; i++) assert.ok(p[i][0] > p[i - 1][0] && p[i][1] <= p[i - 1][1], `${n} : paliers croissants en échelle, décroissants en taille`);
  }
  assert.equal(style("electricite", 29), undefined);
});

test("couches_traits", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const CADASTRE = "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer";
  assert.deepEqual(par.cadastre.services[0].traits, { couches: [5, 7, 8, 10], facteur: 2 });
  // de bas en haut, commune au-dessus
  assert.deepEqual(couchesTraits(par.cadastre.services[0]), [
    { url: CADASTRE + "/10", facteur: 2 }, { url: CADASTRE + "/8", facteur: 2 },
    { url: CADASTRE + "/7", facteur: 2 }, { url: CADASTRE + "/5", facteur: 2 },
  ]);
  assert.deepEqual(couchesTraits({ url: CADASTRE }), []);
  for (const c of CALQUES.filter((x) => x.id !== "cadastre")) assert.equal(c.services[0].traits, undefined, c.id);
});
