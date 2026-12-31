import test from "node:test";
import assert from "node:assert/strict";
import { cleZone, ficheReglement, problemesFiche } from "../reglements.js";

// Un même nom de zone peut être rouge (zone R) et bleu (ravinement R) dans un PPR : la variante bleue
// « R (zone bleue) » de la fiche sert aux zones bleues ; sans variante, le nom seul.
test("cle_zone_bleue", () => {
  const fiche = { zones: { R: {}, "R (zone bleue)": {}, G: {} } };
  assert.equal(cleZone(fiche, { type: "pprmvt-rouge", nom: "R" }), "R");
  assert.equal(cleZone(fiche, { type: "pprmvt-bleue", nom: "R" }), "R (zone bleue)");
  assert.equal(cleZone(fiche, { type: "pprmvt-bleue", nom: "G" }), "G");
  assert.equal(cleZone(null, { type: "pprmvt-bleue", nom: "R" }), "R");
});

// PPR mouvements de terrain des autres communes : chaque document a sa fiche, saine, et chaque nom de zone
// relevé le 31 décembre 2026 dans le service PPR de la Métropole (sous-couche 4) a la sienne.
const CODES_MT = {
  "AS_MT_2002": ["???", "EbEp", "EbEpG", "Ep", "EpEbG", "EpEbGR", "EpEbRG", "EpG", "G", "LG", "NR", "R", "RG"],
  "BM_MT_1985": ["R", "S", "SEb", "SG", "SR", "SRG"],
  "CA_MT_2001": ["A", "Eb", "G", "GEb", "GR", "NE", "R", "R*"],
  "CO_MT_2008": ["Ep*Eb", "Ep*EbSRl", "Ep*Rl", "G*SRl", "NE", "SRl"],
  "CR_MT_1999": ["E", "Eb", "EbR", "G", "NE", "R", "RG"],
  "CT_MT_2001": ["E", "Eb", "EbG", "G", "GE", "NR", "R", "RC", "RCEb", "RCEbG", "RG"],
  "CT_MT_2015": ["Eb", "NR", "R", "RC"],
  "EZ_MT_2012": ["A", "E", "EB", "Eb", "G", "GEb", "NE", "R", "RS"],
  "FA_MT_2008": ["Eb", "Eb*", "EbG*Rl", "G", "G*Ra", "G*Rl", "GRl", "NR", "R", "R*", "Ra"],
  "GA_MT_2006": ["A", "Eb", "EbG", "NE", "R", "R*", "REb", "RG"],
  "GI_MT_2002": ["EG*R", "EGR", "Eb", "EbE", "EbG", "EbG*", "EbG*E", "EbG*R", "EbG*RE", "EbGR", "EbGRE", "EbR", "G", "G*", "G*E", "G*R", "G*RE", "GE", "GR", "NE", "R", "R*"],
  "IS_MT_2001": ["Eb", "EbG", "EbGR", "EbR", "G", "GR", "NE", "R", "R*", "RG"],
  "LA_MT_1985": ["A", "AE", "AEG", "AG", "E", "EG", "ERG", "Eb", "G", "NE", "R", "S", "SEb", "SG"],
  "LB_MT_1999": ["E", "Eb", "EbG", "EbGE", "G", "GE", "NE", "R", "R*", "REb", "RLE", "RlS", "RlSG", "RlSGE", "RlSGEEb"],
  "LE_MT_2001": ["", "E", "EBG", "EG", "EG*", "Eb", "EbE", "EbG", "EbG*", "EbG*E", "EbG*R", "EbGR", "EbR", "G", "G*", "G*E", "G*R", "GE", "GR", "NE", "R", "R*", "RE"],
  "LR_MT_2014": ["E", "E*A*G*", "EG*", "Eb", "Eb*", "Eb*EG*", "Eb*G*", "Eb*G*E", "Eb*G*E*A*", "EbE", "Ep*Eb", "Ep*Eb*", "EpEb", "EpRI", "G", "G*", "G*E", "GAEbr5", "GAEbr5E4", "GE", "NE", "R", "R*", "R*Eb*G*", "Rl", "RlS", "RlSE"],
  "LT_MT_1985": ["E", "EA", "Eb", "EbG", "EbR", "G", "GR", "GREb", "NE", "R"],
  "SA_MT_2001": ["A", "Eb", "Eb(P)", "Eb*", "G", "G*", "G*Eb*", "G*R", "G*R*", "G*R*Eb(P)", "G*Rb(P)", "G*S* RL", "GS R", "GS RL", "NR", "R1", "R2", "S RL"],
  "SB_MT_2008": ["", "E", "E*G", "Eb", "Eb*", "Ep*Rl", "G*E", "G*E Eb", "G*Eb", "G*Rl", "G*SRl", "GE", "GE Eb", "GR", "R", "R*", "Rl", "SRl"],
  "SD_MT_2001": ["E", "Eb", "EbGR", "GR", "GRE", "NE", "R", "R*"],
  "SE_MT_2002": ["A", "AS", "E", "Eb", "EbR", "EbRS", "EbS", "G", "GEb", "GEbR", "GR", "GRFS", "GRS", "GS", "NE", "R*", "R1", "R2", "RS", "S"],
  "SJ_MT_2001": ["A", "E", "Eb", "EbSRl", "G", "GEb", "GEbSRl", "GR", "GRl", "GSRl", "NE", "R", "R*", "Rl", "SRl"],
  "SM_MT_2014": ["A", "E*G", "EA", "Eb", "Eb*", "Eb*G*", "Eb*GEA", "Eb*R", "EbEA", "EbGEA", "G", "G*E", "G*EbrE", "GE*A*", "GEA", "GEAEb", "GEb*E*A*", "GEbr", "NR", "R", "R*", "R*Eb*G"],
  "ST_MT_2008": ["Eb", "Eb*", "Eb*R", "Eb*RG", "EbG*", "EbR", "EbRG", "EbRG*", "G", "NR", "R", "R*", "RG", "RG*"],
  "TL_MT_2003": ["", "Eb", "EbE", "EbES", "EbG", "EbGS", "EbR", "EbS", "Ebs", "G", "GS", "GSR", "NR", "R", "R*", "RG", "S"],
  "TL_MT_2015": ["", "EbS", "R*"],
  "UT_MT_2003": ["", "E", "EEb", "EEbG", "EG", "Eb", "EbG", "EbGR", "EbR", "G", "GR", "NE", "R", "R*"],
  "VA_MT_2003": ["Eb", "EbG", "EbGR", "G", "G*", "G*Eb", "G*R", "G*REb", "GEb", "GR", "R", "R*", "REb", "REbG", "RG"],
  "VE_MT_1996": ["A", "AE", "AEb", "AG", "E", "EA", "Eb", "EbG", "EbGA", "EbGE", "EbRIS", "G", "GA", "GE", "GEEb", "GEb", "NE", "R*", "RG", "RI", "RIS", "S", "SG"],
  "VE_MT_2015": ["RM*"],
  "VM_MT_1985": ["Eb", "Eb*", "EbG", "G", "G*", "G*Eb", "G*R*", "G*Rµ", "GA", "GEb", "GR", "NE", "R", "R*", "R*Eb", "RG", "RR*"],
};
// Noms servis à la fois en zone rouge et en zone bleue : la fiche a une variante « (zone bleue) » (sauf le nom
// vide, zone sans code au règlement).
const ROUGES_ET_BLEUS = {
  "CA_MT_2001": ["R"],
  "CR_MT_1999": ["R"],
  "EZ_MT_2012": ["R"],
  "GA_MT_2006": ["R"],
  "IS_MT_2001": ["R"],
  "LE_MT_2001": ["R"],
  "LR_MT_2014": ["R"],
  "LT_MT_1985": ["R"],
  "SJ_MT_2001": ["R"],
  "SM_MT_2014": ["R"],
  "TL_MT_2003": ["R"],
  "UT_MT_2003": ["R"],
  "VA_MT_2003": ["R"],
  "VM_MT_1985": ["R*"],
};
test("fiches_mouvements", () => {
  for (const [id, codes] of Object.entries(CODES_MT)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    assert.match(f.lien, /^https:\/\/www\.alpes-maritimes\.gouv\.fr\//, id);
    for (const c of codes) assert.ok(f.zones[c], `${id} « ${c} »`);
  }
  for (const [id, codes] of Object.entries(ROUGES_ET_BLEUS)) {
    for (const c of codes) assert.ok(ficheReglement(id).zones[`${c} (zone bleue)`], `${id} « ${c} (zone bleue) »`);
  }
});
