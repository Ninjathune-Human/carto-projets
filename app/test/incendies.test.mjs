import test from "node:test";
import assert from "node:assert/strict";
import { ficheReglement, problemesFiche } from "../reglements.js";

// PPR incendies de forêt des quinze autres communes : chaque document a sa fiche, saine, et chaque nom de zone
// relevé le 31 décembre 2026 dans le service PPR de la Métropole (sous-couche 6) a la sienne.
const CODES_IF = {
  "AS_IF_1996": ["B1", "B1a", "B2", "NCR", "R"],
  "PPRN-IF_2023_0012": ["B1", "B1a", "B2", "NCR", "R"],
  "06DREAL20210003": ["B1", "B1a", "B2", "NCR", "R"],
  "06DREAL20210004": ["B1", "B1a", "B2", "NCR", "R"],
  "CR_IF_1997": ["B1", "B1a", "B2", "R", "R0", "ZNR"],
  "CT_IF_1997": ["B1", "B1a", "B2", "NCR", "R"],
  "CO_IF_2003": ["B1", "B1a", "B2", "R", "ZNR"],
  "GA_IF_2003": ["B1", "B1a", "B2", "R", "R0", "ZNR"],
  "LG_IF_2003": ["B1", "B1a", "B2", "NCR", "R", "R0"],
  "LR_IF_2003": ["B1", "B1a", "B2", "R", "ZNR"],
  "SB_IF_1997": ["B1", "B1a", "B2", "R", "ZNR"],
  "SJ_IF_2003": ["B1", "B1a", "B2", "NCR", "R", "R0"],
  "SL_IF_2003": ["B1", "B1a", "B2", "R", "ZNC"],
  "SM_IF_2003": ["B1", "B1a", "B2", "R", "R0", "ZNR"],
  "06DREAL20140092": ["B0", "B1", "B1a", "B2", "NR", "R"],
};
test("fiches_incendies", () => {
  for (const [id, codes] of Object.entries(CODES_IF)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    assert.match(f.approbation, /^approuvé le \d{1,2} \S+ \d{4}/, `${id} : date`);
    assert.match(f.lien, /^https:\/\/www\.alpes-maritimes\.gouv\.fr\//, id);
    for (const c of codes) assert.ok(f.zones[c], `${id} ${c}`);
  }
  // Vence : le service nomme B0 la zone rose de code R0.
  const vence = ficheReglement("06DREAL20140092");
  assert.equal(vence.zones.B0, vence.zones.R0);
});
