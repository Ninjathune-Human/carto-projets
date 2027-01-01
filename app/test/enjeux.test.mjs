import test from "node:test";
import assert from "node:assert/strict";
import { ENJEUX, syntheseEnjeux } from "../enjeux.js";
import { CALQUES } from "../calques.js";

test("enjeux", () => {
  assert.deepEqual(ENJEUX.map((e) => e.intitule), [
    "Urbanisme", "Biodiversité et milieux naturels", "Ressource en eau", "Risque inondation", "Risque sismique",
    "Sols et autres risques naturels", "Risques incendie et technologique", "Servitudes", "Patrimoine", "Pollutions et nuisances",
  ]);
  const cartes = ENJEUX.flatMap((e) => e.cartes);
  assert.equal(new Set(cartes).size, cartes.length, "une carte dans un seul enjeu");
  // Toute carte lue est dans un enjeu ; le cadastre (contexte) et le potentiel solaire (calque seul) n'y sont pas.
  assert.deepEqual([...cartes].sort(), CALQUES.filter((c) => c.id !== "cadastre" && c.id !== "solaire").map((c) => c.id).sort());
  assert.deepEqual(ENJEUX.find((e) => e.id === "servitudes").cartes, ["aerien", "radio", "gaz", "electricite", "voiesferrees"]);
  // La réserve d'une carte (donnée qui ne couvre pas tout) suit la carte dans la synthèse.
  const lues = syntheseEnjeux(Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]))).flatMap((e) => e.cartes);
  assert.deepEqual(lues.filter((c) => "reserve" in c).map((c) => [c.id, c.reserve]), [["voiesferrees", "hors ligne des Chemins de fer de Provence"]]);
  assert.deepEqual(ENJEUX.find((e) => e.id === "sols").cartes, ["argiles", "cavites", "mvt", "pprmvt", "ppra", "radon"]);
  assert.deepEqual(ENJEUX.find((e) => e.id === "incendie").cartes, ["pprif", "pprt", "icpe"]);
  assert.deepEqual(ENJEUX.find((e) => e.id === "nuisances").cartes, ["solspollues", "bruitroute", "bruitfer", "bruitindustrie", "peb"]);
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

test("synthese_prescriptions_reparties", () => {
  const p = (couche, nom, code = "") => ({ couche, nom, code, details: [], date: null });
  const er = p(5, "Emplacement réservé", "V090");
  const ebc = p(74, "Espaces Boisés Classés");
  const nappes = p(46, "Zone de protection des nappes alluviales");
  const ppri = p(96, "Risques modérés liés aux PPR", "PPRI-B");
  const avalanche = p(95, "Risques majeurs liés aux PPR", "PPRA-R");
  const peb = p(3, "Zones du Plan d'Exposition au Bruit", "Zone C");
  const base = () => {
    const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
    resultat.plum = { zones: [{ code: "UEl", libelle: "", url: null, date: null }], prescriptions: [er, ebc, nappes, ppri, avalanche, peb] };
    return resultat;
  };
  const enjeu = (s, id) => s.find((e) => e.id === id);
  const cartePlum = (s, id) => enjeu(s, id).cartes.find((c) => c.id === "plum");

  let s = syntheseEnjeux(base());
  assert.deepEqual(cartePlum(s, "urbanisme").resultat.prescriptions, [er], "l'urbanisme ne garde que ses prescriptions");
  assert.equal(cartePlum(s, "urbanisme").sansVue, undefined);
  assert.equal(enjeu(s, "biodiversite").etat, "releve", "relevé par la seule prescription du PLUm");
  assert.deepEqual(enjeu(s, "biodiversite").cartes.map((c) => c.id), ["natura2000", "znieff", "continuite", "tvbplum", "plum"], "carte PLUm en dernier");
  assert.deepEqual(cartePlum(s, "biodiversite"), {
    id: "plum", nom: "PLUm", etat: "releve", couverture: null, resultat: { zones: [], prescriptions: [ebc] }, sansVue: true, report: false,
  });
  assert.deepEqual(cartePlum(s, "eau").resultat.prescriptions, [nappes]);
  assert.equal(enjeu(s, "eau").etat, "releve");
  // Reports : cités quand la carte dédiée ne relève rien, ou sans carte dédiée (avalanches).
  assert.deepEqual(cartePlum(s, "inondation").resultat.prescriptions, [ppri]);
  assert.equal(cartePlum(s, "inondation").report, true);
  assert.deepEqual(cartePlum(s, "sols").resultat.prescriptions, [avalanche]);
  assert.deepEqual(cartePlum(s, "nuisances").resultat.prescriptions, [peb]);
  assert.equal(cartePlum(s, "patrimoine"), undefined, "rien à ranger : pas de carte PLUm");

  // Carte dédiée relevée : report omis partout, urbanisme compris.
  const releve = base();
  releve.ppri = { elements: [{ type: "ppri-bleue", numero: "", nom: "B6", detail: "" }] };
  releve.peb = { elements: [{ type: "peb-c", numero: "", nom: "", detail: "" }] };
  s = syntheseEnjeux(releve);
  assert.equal(cartePlum(s, "inondation"), undefined);
  assert.equal(cartePlum(s, "nuisances"), undefined);
  assert.deepEqual(cartePlum(s, "urbanisme").resultat.prescriptions, [er]);
  assert.deepEqual(cartePlum(s, "sols").resultat.prescriptions, [avalanche], "pas de carte dédiée : toujours cité");

  // Carte dédiée injoignable ou absente : report cité.
  const erreur = base();
  erreur.ppri = { erreur: true };
  delete erreur.peb;
  s = syntheseEnjeux(erreur);
  assert.deepEqual(cartePlum(s, "inondation").resultat.prescriptions, [ppri]);
  assert.equal(enjeu(s, "inondation").etat, "releve");
  assert.deepEqual(cartePlum(s, "nuisances").resultat.prescriptions, [peb]);

  // Aérien à vérifier : le PEB reporté au PLUm ne vaut pas la carte du PEB.
  assert.equal(enjeu(syntheseEnjeux(base()), "servitudes").cartes.find((c) => c.id === "aerien").etat, "rien");

  // PLUm injoignable : aucun enjeu ne gagne de carte.
  const sansPlum = base();
  sansPlum.plum = { erreur: true };
  s = syntheseEnjeux(sansPlum);
  assert.equal(enjeu(s, "urbanisme").etat, "injoignable");
  assert.deepEqual(s.flatMap((e) => e.cartes.filter((c) => c.sansVue)), []);
  assert.equal(enjeu(s, "biodiversite").etat, "rien");

  // PLUm sans prescriptions (ou ancienne forme absente) : inchangé.
  assert.equal(syntheseEnjeux({ plum: { zones: [] } })[0].etat, "rien");
  // Urbanisme sans zone ni prescription propre, mais une prescription rangée ailleurs : rien en urbanisme.
  s = syntheseEnjeux({ plum: { zones: [], prescriptions: [ebc] } });
  assert.equal(enjeu(s, "urbanisme").cartes[0].etat, "rien");
  assert.equal(enjeu(s, "biodiversite").etat, "releve");
});
