import { test } from "node:test";
import assert from "node:assert/strict";
import { FONDS, CLE_FOND, fondMemorise, memoriserFond, texteFondInjoignable } from "../fonds.js";

// Stockage minimal façon localStorage.
function stockage(valeurs = {}) {
  const m = new Map(Object.entries(valeurs));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    lire: (k) => m.get(k),
  };
}

// Safari en navigation privée (anciennes versions) ou stockage désactivé : tout appel lève.
const stockageQuiLeve = {
  getItem() { throw new DOMException("refusé", "SecurityError"); },
  setItem() { throw new DOMException("quota", "QuotaExceededError"); },
};

test("fonds_declares", () => {
  assert.deepEqual(FONDS.map((f) => [f.id, f.nom]), [["aerien", "Aérien"], ["plan", "Plan"]]);
  assert.equal(CLE_FOND, "carto-projets.fond");
});

test("fond_memorise", () => {
  assert.equal(fondMemorise(stockage()), "aerien", "stockage vide");
  assert.equal(fondMemorise(stockage({ [CLE_FOND]: "plan" })), "plan");
  assert.equal(fondMemorise(stockage({ [CLE_FOND]: "aerien" })), "aerien");
  assert.equal(fondMemorise(stockage({ [CLE_FOND]: "esri" })), "aerien", "valeur inconnue");
  assert.equal(fondMemorise(stockageQuiLeve), "aerien", "stockage qui lève");
  assert.equal(fondMemorise(undefined), "aerien", "pas de stockage");
});

test("memoriser_fond", () => {
  const s = stockage();
  memoriserFond(s, "plan");
  assert.equal(s.lire(CLE_FOND), "plan");
  assert.equal(fondMemorise(s), "plan");
  assert.doesNotThrow(() => memoriserFond(stockageQuiLeve, "plan"));
  assert.doesNotThrow(() => memoriserFond(undefined, "plan"));
});

test("texte_fond_injoignable", () => {
  assert.equal(texteFondInjoignable("Aérien"), "Fond Aérien injoignable : choisissez l'autre fond.");
  assert.equal(texteFondInjoignable("Plan"), "Fond Plan injoignable : choisissez l'autre fond.");
});
