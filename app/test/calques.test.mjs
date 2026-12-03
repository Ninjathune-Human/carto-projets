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
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre"]);
  const [plum, cadastre] = CALQUES;
  assert.equal(plum.nom, "PLUm");
  assert.equal(plum.url, "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer");
  assert.deepEqual(plum.masquer, [84]);
  assert.equal(plum.opacite, 0.8);
  assert.equal(plum.attribution, "Métropole Nice Côte d'Azur");
  assert.equal(cadastre.nom, "Cadastre");
  assert.equal(cadastre.url, "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer");
  assert.deepEqual(cadastre.masquer, []);
  assert.equal(cadastre.opacite, 1);
  assert.equal(cadastre.attribution, null);
  assert.deepEqual(ORDRE_CARTE, ["cadastre", "plum"]);
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("plum", ["cadastre"]), 1);
  assert.equal(indexCalque("cadastre", ["plum"]), 0);
});

test("memoire_calques", () => {
  const s = stockage();
  memoriserCalques(s, ["cadastre", "plum"]);
  assert.equal(CLE_CALQUES, "carto-projets.calques");
  assert.deepEqual(calquesMemorises(s), ["plum", "cadastre"]);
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
});
