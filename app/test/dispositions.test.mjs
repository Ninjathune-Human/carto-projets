import test from "node:test";
import assert from "node:assert/strict";
import { DISPOSITIONS, dispositionType } from "../dispositions.js";
import { CONTRAINTES } from "../patrimoine.js";
import { CONTRAINTES_SERVITUDES } from "../servitudes.js";
import { CONTRAINTES_RISQUES } from "../risques.js";
import { CONTRAINTES_NATURE } from "../nature.js";

// Chaque type de contrainte a sa disposition pour la note : une phrase au futur, sans point final (la
// note ponctue ses listes).
test("dispositions_de_tous_les_types", () => {
  const types = [CONTRAINTES, CONTRAINTES_SERVITUDES, CONTRAINTES_RISQUES, CONTRAINTES_NATURE].flatMap(Object.keys);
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
});
