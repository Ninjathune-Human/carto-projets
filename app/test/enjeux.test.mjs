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
  assert.deepEqual(ENJEUX.find((e) => e.id === "sismique").cartes, ["sismicite", "pprsismique"]);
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

test("couverture", () => {
  const vide = { elements: [] };
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, vide]));
  resultat.plum = { zones: [], prescriptions: [] };
  // Parcelles hors de Nice : les cartes limitées à Nice n'y disent rien.
  resultat.cadastre = { parcelles: [{ commune: "06123" }] };
  let s = syntheseEnjeux(resultat);
  const eau = s.find((e) => e.id === "eau");
  assert.equal(eau.etat, "hors-couverture");
  assert.equal(eau.cartes[0].etat, "hors-couverture");
  assert.equal(eau.cartes[0].couverture, "Nice seulement");
  assert.equal(s.find((e) => e.id === "servitudes").etat, "hors-couverture", "Électricité lue, mais trois cartes sur quatre absentes : à vérifier");
  // À Nice, ou communes inconnues : rien à signaler ; la réserve de couverture ne tombe que si tout le site est à Nice.
  resultat.cadastre = { parcelles: [{ commune: "06088" }, { commune: "06123" }] };
  s = syntheseEnjeux(resultat);
  assert.equal(s.find((e) => e.id === "eau").etat, "rien");
  assert.equal(s.find((e) => e.id === "eau").cartes[0].couverture, "Nice seulement", "site à cheval sur Nice : réserve gardée");
  resultat.cadastre = { parcelles: [{ commune: "06088" }] };
  assert.equal(syntheseEnjeux(resultat).find((e) => e.id === "eau").cartes[0].couverture, null, "site à Nice : pas de réserve");
  resultat.cadastre = { erreur: true };
  assert.equal(syntheseEnjeux(resultat).find((e) => e.id === "eau").etat, "rien");
  assert.equal(syntheseEnjeux(resultat).find((e) => e.id === "eau").cartes[0].couverture, "Nice seulement", "communes inconnues : réserve gardée");
});

// Près de l'aéroport (site sous le PEB), une carte Aérien vide n'est pas « rien à signaler » : la donnée de la
// Métropole ne porte pas les surfaces de dégagement ; la hauteur est à vérifier auprès de la DGAC.
test("aerien_a_verifier", () => {
  const vide = { elements: [] };
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, vide]));
  resultat.plum = { zones: [], prescriptions: [] };
  resultat.cadastre = { parcelles: [{ commune: "06088" }] };
  let s = syntheseEnjeux(resultat);
  assert.equal(s.find((e) => e.id === "servitudes").cartes.find((c) => c.id === "aerien").etat, "rien", "loin de l'aéroport : rien");
  resultat.peb = { elements: [{ type: "peb-d", numero: "", nom: "", detail: "" }] };
  s = syntheseEnjeux(resultat);
  const serv = s.find((e) => e.id === "servitudes");
  const aerien = serv.cartes.find((c) => c.id === "aerien");
  assert.equal(aerien.etat, "a-verifier");
  assert.match(aerien.remarque, /aucune servitude dans la donnée de la Métropole.*DGAC/);
  assert.match(aerien.disposition, /^La hauteur des constructions et des grues sera vérifiée auprès de la DGAC/);
  assert.equal(serv.etat, "a-verifier");
  // Une carte injoignable de l'enjeu l'emporte sur « à vérifier » : l'état de l'enjeu invite à relire.
  resultat.radio = { erreur: true };
  const injoignable = syntheseEnjeux(resultat).find((e) => e.id === "servitudes");
  assert.equal(injoignable.etat, "injoignable");
  assert.equal(injoignable.cartes.find((c) => c.id === "aerien").etat, "a-verifier");
  resultat.radio = { elements: [] };
  resultat.aerien = { elements: [{ type: "t5", numero: "", nom: "", detail: "" }] };
  assert.equal(syntheseEnjeux(resultat).find((e) => e.id === "servitudes").cartes.find((c) => c.id === "aerien").etat, "releve");
  resultat.aerien = { erreur: true };
  assert.equal(syntheseEnjeux(resultat).find((e) => e.id === "servitudes").cartes.find((c) => c.id === "aerien").etat, "injoignable");
});
