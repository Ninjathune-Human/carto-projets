import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FONDS, CLE_FOND, fondMemorise, memoriserFond, texteFondInjoignable, texteChargementFond,
  issueChoixFond, sousDelai, DELAI_FOND_MS,
} from "../fonds.js";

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
  assert.deepEqual(FONDS.map((f) => [f.id, f.nom]), [["aerien", "Photo aérienne"], ["plan", "Plan"]]);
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

test("texte_chargement_fond", () => {
  assert.equal(texteChargementFond("Aérien"), "Chargement du fond Aérien…");
  assert.equal(texteChargementFond("Plan"), "Chargement du fond Plan…");
});

test("issue_choix_fond_reussi", () => {
  assert.deepEqual(issueChoixFond("aerien", "plan", true), { affiche: "plan", memoriser: "plan" });
  assert.deepEqual(issueChoixFond(null, "aerien", true), { affiche: "aerien", memoriser: "aerien" }, "démarrage");
});

test("issue_choix_fond_refuse", () => {
  // Bascule vers un fond injoignable : celui qui est affiché reste, rien n'est mémorisé.
  assert.deepEqual(issueChoixFond("aerien", "plan", false), { affiche: "aerien", memoriser: null });
  assert.deepEqual(issueChoixFond("plan", "aerien", false), { affiche: "plan", memoriser: null });
  // Démarrage sans fond qui marche : aucun fond.
  assert.deepEqual(issueChoixFond(null, "aerien", false), { affiche: null, memoriser: null });
  assert.deepEqual(issueChoixFond(null, "plan", false), { affiche: null, memoriser: null });
  // Le fond affiché lui-même échoue (vue de la couche impossible) : plus de fond.
  assert.deepEqual(issueChoixFond("plan", "plan", false), { affiche: null, memoriser: null });
});

test("delai_fond", () => {
  assert.equal(DELAI_FOND_MS, 15000);
});

test("sous_delai_tenu", async () => {
  let recu = null;
  const v = await sousDelai(signal => { recu = signal; return Promise.resolve(42); }, 1000);
  assert.equal(v, 42);
  assert.ok(recu instanceof AbortSignal, "le chargement reçoit un signal");
  assert.equal(recu.aborted, false);
});

test("sous_delai_depasse", async () => {
  let recu = null;
  const debut = Date.now();
  // Chargement qui ne répond jamais : rejet au bout du délai, signal interrompu.
  await assert.rejects(sousDelai(signal => { recu = signal; return new Promise(() => {}); }, 40), /délai/);
  assert.ok(Date.now() - debut >= 35, "pas avant le délai");
  assert.equal(recu.aborted, true, "signal interrompu");
});

test("sous_delai_echec_avant", async () => {
  await assert.rejects(sousDelai(() => Promise.reject(new Error("refusé")), 1000), /refusé/);
});

test("sous_delai_sans_minuterie_restante", async () => {
  // Le délai est annulé dès que le chargement est tenu : rien ne retient Node à la fin.
  const avant = process.getActiveResourcesInfo().filter(r => r === "Timeout").length;
  await sousDelai(() => Promise.resolve(1), 60000);
  await assert.rejects(sousDelai(() => Promise.reject(new Error("x")), 60000));
  await assert.rejects(sousDelai(() => { throw new Error("levée"); }, 60000), /levée/, "exception : un rejet");
  assert.equal(process.getActiveResourcesInfo().filter(r => r === "Timeout").length, avant);
});
