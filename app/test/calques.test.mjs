import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CALQUES, ORDRE_CARTE, indexCalque, CLE_CALQUES, calquesMemorises, memoriserCalques,
  texteCalqueInjoignable, COUCHES_PLUM, MENTION_UDAP, MENTION_SERVITUDE, groupesCalques,
  couchesDessinees,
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
  assert.deepEqual(par.cadastre.services, [{ url: racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer" }]);
  assert.equal(par.cadastre.opacite, 1);
  assert.equal(par.cadastre.attribution, null);
  assert.deepEqual(par.monuments.services, [{ url: SERV, couches: [0, 21], entites: true, etiquettes: { 0: "IDENT" } }]);
  assert.deepEqual(par.spr.services, [{ url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", couches: [0] }]);
  assert.deepEqual(par.electricite.services, [{ url: SERV, couches: [28, 29, 30, 31], entites: true }]);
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
  assert.deepEqual(par.sites.services[0].etiquettes, { 22: "IDENT" });
  for (const id of parEntites.filter((x) => x !== "monuments" && x !== "sites")) assert.equal(par[id].services[0].etiquettes, undefined, id);
});

test("couches_dessinees", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  // de bas en haut : la première couche listée est la plus haute, comme dans la table du service
  assert.deepEqual(couchesDessinees(par.monuments.services[0]), [
    { url: SERV + "/21", etiquette: null }, { url: SERV + "/0", etiquette: "IDENT" },
  ]);
  assert.deepEqual(couchesDessinees(par.electricite.services[0]).map((c) => c.url.slice(SERV.length)), ["/31", "/30", "/29", "/28"]);
  assert.deepEqual(couchesDessinees({ url: "https://x/MapServer", couches: [], entites: true }), []);
});
