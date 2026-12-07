import test from "node:test";
import assert from "node:assert/strict";
import { DISPOSITIONS, dispositionType } from "../dispositions.js";
import { CONTRAINTES } from "../patrimoine.js";
import { CONTRAINTES_SERVITUDES } from "../servitudes.js";
import { CONTRAINTES_RISQUES } from "../risques.js";
import { CONTRAINTES_NATURE } from "../nature.js";
import { CONTRAINTES_POLLUTIONS } from "../pollutions.js";
import { CONTRAINTES_BRUIT } from "../bruit.js";

// Chaque type de contrainte a sa disposition pour la note : une phrase au futur, sans point final (la
// note ponctue ses listes).
test("dispositions_de_tous_les_types", () => {
  const types = [CONTRAINTES, CONTRAINTES_SERVITUDES, CONTRAINTES_RISQUES, CONTRAINTES_NATURE, CONTRAINTES_POLLUTIONS, CONTRAINTES_BRUIT].flatMap(Object.keys);
  assert.deepEqual(Object.keys(DISPOSITIONS).sort(), [...types].sort(), "ni type oublié, ni type inconnu");
  for (const t of types) {
    const d = dispositionType(t);
    assert.match(d, /^\p{Lu}/u, t);
    assert.doesNotMatch(d, /[.;\s]$/, t);
    assert.doesNotMatch(d, /\(L\. |\(loi ELAN\)|code de l'urbanisme/, `${t} : citation sous la forme « C. urb., art. … »`);
  }
  assert.equal(dispositionType("inconnu"), null);
});

test("dispositions_regroupees", () => {
  assert.equal(new Set(["captage-rapproche", "captage-eloigne", "captage"].map(dispositionType)).size, 1, "un texte pour les trois périmètres");
  assert.match(dispositionType("peb-d"), /isolation acoustique renforcée \(C\. urb\., art\. L\. 112-12\)$/);
  assert.match(dispositionType("argiles-moyenne"), /\(loi ELAN, art\. 68\)$/);
  assert.match(dispositionType("zps"), /\(C\. env\., art\. L\. 414-4\)$/);
  // Secteur d'information sur les sols : l'obligation ne vaut que pour un terrain du secteur (il peut n'être que voisin).
  assert.match(dispositionType("sis"), /^Sur un terrain compris dans le secteur d'information sur les sols, .*\(C\. env\., art\. L\. 556-2\)$/);
  assert.match(dispositionType("radon-3"), /\(CSP, art\. D\. 1333-32 et R\. 1333-33\)/);
  // Recommandations dites comme telles : la note n'affirme pas d'obligation que le texte cité ne porte pas.
  assert.equal(dispositionType("radon-2"), "Des dispositions constructives limitant l'entrée du radon sont recommandées (étanchéité du plancher bas, ventilation)");
  assert.match(dispositionType("radon-3"), /R\. 1333-33\) ; des dispositions constructives limitant l'entrée du radon sont recommandées/);
  assert.match(dispositionType("casias"), /^Un diagnostic de pollution des sols est conseillé si le projet touche l'ancien site/);
  assert.match(dispositionType("icpe-autorisation"), /des installations classées relevées/);
  // Voies ferrées : les seules distances et obligations que portent les articles cités.
  assert.equal(dispositionType("t1"), "Les constructions respecteront les distances minimales à la voie ferrée (2 m de son emprise, 3 m d'un ouvrage d'art souterrain, "
    + "6 m d'un ouvrage d'art aérien ; C. transp., art. L. 2231-4 et R. 2231-4), les terrassements, excavations et fondations celles des articles L. 2231-5 et R. 2231-5 ; "
    + "SNCF Réseau sera informé du projet dans les cas prévus par l'article L. 2231-7");
  // Carte de bruit non opposable : prise en compte dans la conception, renvoi au classement sonore des voies
  // (seul texte qui fixe un isolement), étude acoustique conseillée au-dessus d'une valeur limite.
  assert.equal(dispositionType("bruit-route"), dispositionType("bruit-fer"), "un texte pour les voies");
  assert.match(dispositionType("bruit-route"), /^Le bruit des voies sera pris en compte .* le classement sonore des voies \(arrêté préfectoral ; C\. env\., art\. L\. 571-10\) sera consulté/);
  assert.equal(dispositionType("bruit-route-limite"), `${dispositionType("bruit-route")} ; une étude acoustique est conseillée`);
  assert.equal(dispositionType("bruit-fer-limite"), dispositionType("bruit-route-limite"));
  assert.doesNotMatch(dispositionType("bruit-industrie"), /classement sonore/);
  assert.equal(dispositionType("bruit-industrie-limite"), `${dispositionType("bruit-industrie")} ; une étude acoustique est conseillée`);
  // Pas d'obligation ajoutée au texte de la fiche : étude d'impact seulement si le projet en doit une,
  // logements nouveaux seuls visés en zone de bruit fort, balisage des seuls obstacles désignés.
  assert.match(dispositionType("znieff2"), /sera pris en compte, le cas échéant, dans l'étude d'impact du projet$/);
  assert.match(dispositionType("peb-a"), /^Aucun logement nouveau ne sera créé, hors exceptions prévues par le texte, .*\(zone de bruit fort ; C\. urb\., art\. L\. 112-10\)$/);
  assert.match(dispositionType("t4"), /^Les obstacles désignés par l'aviation civile seront balisés$/);
});
