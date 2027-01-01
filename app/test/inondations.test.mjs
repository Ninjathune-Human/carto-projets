import test from "node:test";
import assert from "node:assert/strict";
import { ficheReglement, problemesFiche } from "../reglements.js";

// PPR inondation des communes de la Tinée, de la Vésubie, de Levens et de La Trinité : chaque document a sa fiche,
// saine, et chaque nom de zone relevé le 1er janvier 2027 dans le service PPR de la Métropole (sous-couche 3) a la
// sienne. L'entrée « R » sert aussi aux vallons (sous-couche 2).
const CODES_IN = {
  "IS_IN_2001": ["B", "NR", "R"],
  "LE_IN_2005": ["I", "PA", "R", "T", "VEV"],
  "LT_IN_1985": ["B", "R"],
  "SD_IN_2002": ["B", "NR", "R"],
  "SE_IN_2002": ["B", "R", "RM"],
  "ST_IN_2003": ["R", "T"],
  "SV_IN_2002": ["B", "NR", "R", "T", "T*"],
  "VA_IN_2003": ["PA", "R", "T"],
};
test("fiches_inondation_communes", () => {
  for (const [id, codes] of Object.entries(CODES_IN)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    assert.match(f.lien, /^https:\/\/www\.alpes-maritimes\.gouv\.fr\//, id);
    for (const c of codes) assert.ok(f.zones[c], `${id} « ${c} »`);
  }
});
