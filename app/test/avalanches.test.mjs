import test from "node:test";
import assert from "node:assert/strict";
import { ficheReglement, problemesFiche } from "../reglements.js";

// PPR avalanches des communes de la Tinée et de la Vésubie : chaque document a sa fiche, saine, et chaque nom de
// zone relevé le 1er janvier 2027 dans le service PPR de la Métropole (sous-couche 0) a la sienne. Belvédère
// (BL_AV_2001) n'a pas de règlement publié par la préfecture.
const CODES_AV = {
  "06DDTM20060052": ["A", "AMV", "B", "HZ", "NR", "R", "V"],
  "IS_AV_2001": ["A", "B", "NE", "NR", "R"],
  "SD_AV_2002": ["A", "B", "NE", "NR", "R", "V"],
  "SV_AV_2006": ["A", "B", "NE", "NR", "R", "V"],
  "VA_AV_2003": ["A", "AMV", "NE", "NR", "R", "V"],
};
test("fiches_avalanches", () => {
  for (const [id, codes] of Object.entries(CODES_AV)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    assert.match(f.lien, /^https:\/\/www\.alpes-maritimes\.gouv\.fr\//, id);
    for (const c of codes) assert.ok(f.zones[c], `${id} « ${c} »`);
  }
});
