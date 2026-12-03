import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CALQUES, ORDRE_CARTE, indexCalque, CLE_CALQUES, calquesMemorises, memoriserCalques,
  texteCalqueInjoignable,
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
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre", "patrimoine"]);
  const [plum, cadastre, patrimoine] = CALQUES;
  const racine = "https://cartes.nicecotedazur.org/";
  assert.equal(plum.nom, "PLUm");
  assert.deepEqual(plum.services, [{ url: racine + "heberge2/rest/services/PLU/PLUm/MapServer", masquer: [84] }]);
  assert.equal(plum.opacite, 0.8);
  assert.equal(plum.attribution, "Métropole Nice Côte d'Azur");
  assert.equal(cadastre.nom, "Cadastre");
  assert.deepEqual(cadastre.services, [{ url: racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer", masquer: [] }]);
  assert.equal(cadastre.opacite, 1);
  assert.equal(cadastre.attribution, null);
  assert.equal(patrimoine.nom, "Patrimoine");
  assert.deepEqual(patrimoine.services, [
    { url: racine + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer", masquer: [20, 23, 24, 7, 10, 13, 30, 31, 32, 19] },
    { url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", masquer: [] },
  ]);
  assert.equal(patrimoine.opacite, 0.8);
  assert.equal(patrimoine.attribution, "Métropole Nice Côte d'Azur");
  assert.deepEqual(ORDRE_CARTE, ["cadastre", "patrimoine", "plum"]);
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("plum", ["cadastre"]), 1);
  assert.equal(indexCalque("cadastre", ["plum"]), 0);
  assert.equal(indexCalque("patrimoine", ["cadastre", "plum"]), 1);
  assert.equal(indexCalque("plum", ["cadastre", "patrimoine"]), 2);
  assert.equal(indexCalque("cadastre", ["patrimoine", "plum"]), 0);
});

test("memoire_calques", () => {
  const s = stockage();
  memoriserCalques(s, ["cadastre", "plum"]);
  assert.equal(CLE_CALQUES, "carto-projets.calques");
  assert.deepEqual(calquesMemorises(s), ["plum", "cadastre"]);
  const s2 = stockage();
  memoriserCalques(s2, ["patrimoine", "plum"]);
  assert.deepEqual(calquesMemorises(s2), ["plum", "patrimoine"]);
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
  assert.equal(texteCalqueInjoignable("Patrimoine"), "Calque Patrimoine injoignable.");
});
