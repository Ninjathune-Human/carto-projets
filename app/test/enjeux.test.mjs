import test from "node:test";
import assert from "node:assert/strict";
import { ENJEUX, syntheseEnjeux } from "../enjeux.js";
import { CALQUES } from "../calques.js";

test("enjeux", () => {
  assert.deepEqual(ENJEUX.map((e) => e.intitule), [
    "Urbanisme", "Biodiversité et milieux naturels", "Ressource en eau", "Risque inondation", "Risque sismique",
    "Sols et autres risques naturels", "Risques incendie et technologique", "Servitudes", "Patrimoine", "Nuisances",
  ]);
  const cartes = ENJEUX.flatMap((e) => e.cartes);
  assert.equal(new Set(cartes).size, cartes.length, "une carte dans un seul enjeu");
  assert.deepEqual([...cartes].sort(), CALQUES.filter((c) => c.id !== "cadastre").map((c) => c.id).sort());
  assert.deepEqual(ENJEUX.find((e) => e.id === "sols").cartes, ["argiles", "cavites", "mvt", "pprmvt"]);
});

test("synthese", () => {
  const vide = { elements: [] };
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, vide]));
  resultat.plum = { zones: [{ code: "UEl", libelle: "", url: null }], prescriptions: [] };
  resultat.natura2000 = { elements: [{ type: "zsc", numero: "1", nom: "Var", detail: "", proche: true }] };
  resultat.captages = { erreur: true };
  resultat.ppri = { erreur: true };
  resultat.submersion = { elements: [{ type: "submersion", numero: "", nom: "", detail: "" }] };
  const s = syntheseEnjeux(resultat);
  const etat = (id) => s.find((e) => e.id === id).etat;
  assert.equal(etat("urbanisme"), "releve");
  assert.equal(etat("biodiversite"), "releve", "élément proche seul : relevé");
  assert.equal(etat("eau"), "injoignable");
  assert.equal(etat("inondation"), "releve", "une carte relevée l'emporte sur une carte injoignable");
  assert.equal(etat("sismique"), "rien");
  const inondation = s.find((e) => e.id === "inondation");
  assert.deepEqual(inondation.cartes.map((c) => [c.id, c.nom, c.etat]), [["ppri", "PPR inondation", "injoignable"], ["submersion", "Submersion marine", "releve"]]);
  assert.equal(syntheseEnjeux({ plum: { zones: [], prescriptions: [] } })[0].etat, "rien");
  assert.equal(syntheseEnjeux({})[0].etat, "injoignable", "carte absente du résultat : injoignable");
});
