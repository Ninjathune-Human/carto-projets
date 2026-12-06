import test from "node:test";
import assert from "node:assert/strict";
import { REFERENCE, ficheReglement, problemesFiche, tableauxDocument } from "../reglements.js";

// Fiche d'essai : deux familles, une zone sans disposition (NR), « Espaces verts » rempli en B3 seulement.
const FICHE = {
  id: "ESSAI_IN", nom: "Plan de prévention des risques d'inondation d'essai", nomCourt: "PPRi d'essai",
  approbation: "approuvé le 1er janvier 2020", lien: "https://exemple.fr/ppri.pdf",
  sujets: ["Nouveaux projets interdits", "Emprise au sol", "Cote d'implantation", "Espaces verts"],
  familles: {
    R: { libelle: "zones R0 à R3", dispositions: { "Nouveaux projets interdits": "Toute construction nouvelle (art. 1)" } },
    B: { libelle: "zones B1 à B6", dispositions: { "Nouveaux projets interdits": "Les sous-sols (art. 2)", "Cote d'implantation": "Définie par zone (art. 2.1)" } },
  },
  zones: {
    R1: { famille: "R", sens: "aléa fort", dispositions: { "Cote d'implantation": "Cote de référence + 0,50 m (art. 8)" }, obligations: [] },
    B1: { famille: "B", sens: "aléa faible", dispositions: { "Emprise au sol": "Libre (art. 3)" }, obligations: [] },
    B2: { famille: "B", sens: "aléa faible", dispositions: { "Emprise au sol": "30 % (art. 4)" }, obligations: [] },
    B3: { famille: "B", sens: "aléa modéré", dispositions: { "Espaces verts": "Sans obstacle à l'écoulement (art. 5)" }, obligations: [] },
    B5: { famille: "B", sens: "aléa modéré", dispositions: { "Cote d'implantation": "Cote de référence + 0,20 m (art. 6)" }, obligations: [] },
    B6: {
      famille: "B", sens: "aléa modéré", dispositions: { "Cote d'implantation": "Cote de référence + 0,30 m (art. 7)" },
      obligations: ["Le premier plancher sera calé au-dessus de la cote d'implantation (art. 7)"],
    },
    NR: { famille: null, sens: "zone non réglementée", dispositions: {}, obligations: [] },
  },
};

test("reference", () => {
  assert.match("Texte (art. 2.3)", REFERENCE);
  assert.match("Texte (titre II, chap. 3)", REFERENCE);
  assert.doesNotMatch("Texte (voir règlement)", REFERENCE);
  assert.doesNotMatch("Texte", REFERENCE);
});

test("tableaux_une_zone", () => {
  const [t, ...reste] = tableauxDocument(FICHE, ["B6"]);
  assert.equal(reste.length, 0);
  assert.equal(t.titre, "Principales dispositions réglementaires de la zone B6 du PPRi d'essai");
  assert.deepEqual(t.entetes, ["Sujet", "Dispositions générales (zones B1 à B6)", "Dispositions particulières (zone B6)"]);
  assert.ok(t.lignes.every((l) => l.length === 3 && l.slice(1).some(Boolean)), "lignes vides retirées");
  assert.ok(!t.lignes.some((l) => l[0] === "Espaces verts"));
  assert.deepEqual(t.lignes.map((l) => l[0]), ["Nouveaux projets interdits", "Cote d'implantation"]);
});

test("tableaux_deux_zones", () => {
  const t = tableauxDocument(FICHE, ["B5", "B6"]);
  assert.equal(t.length, 1);
  assert.equal(t[0].titre, "Principales dispositions réglementaires des zones B5 et B6 du PPRi d'essai");
  assert.equal(t[0].entetes.length, 4);
});

test("tableaux_trois_zones", () => {
  const t = tableauxDocument(FICHE, ["B1", "B2", "B3"]);
  assert.deepEqual(t.map((x) => x.entetes.length), [4, 3]);
  assert.ok(t[1].lignes.some((l) => l[0] === "Espaces verts"));
  assert.equal(t[1].entetes[1], "Dispositions générales (zones B1 à B6)", "générales répétées");
});

test("tableaux_familles", () => {
  const t = tableauxDocument(FICHE, ["R1", "B6"]);
  assert.deepEqual(t.map((x) => x.entetes[1]), ["Dispositions générales (zones R0 à R3)", "Dispositions générales (zones B1 à B6)"]);
  assert.deepEqual(tableauxDocument(FICHE, ["B6", "R1", "B6"]).map((x) => x.entetes[2]),
    ["Dispositions particulières (zone B6)", "Dispositions particulières (zone R1)"], "ordre d'apparition, sans doublon");
});

test("tableaux_sans_tableau", () => {
  assert.deepEqual(tableauxDocument(FICHE, ["NR"]), []);
  assert.deepEqual(tableauxDocument(FICHE, ["X9"]), []);
});

test("tableaux_sans_generales", () => {
  const f = structuredClone(FICHE);
  f.familles.B.dispositions = {};
  const [t] = tableauxDocument(f, ["B6"]);
  assert.deepEqual(t.entetes, ["Sujet", "Dispositions particulières (zone B6)"]);
});

test("problemes_fiche", () => {
  assert.deepEqual(problemesFiche(FICHE), []);
  const sans = structuredClone(FICHE); sans.zones.B6.obligations = ["Le plancher sera surélevé"];
  assert.match(problemesFiche(sans).join("|"), /B6.*référence/);
  const famille = structuredClone(FICHE); famille.zones.B6.famille = "Z";
  assert.match(problemesFiche(famille).join("|"), /B6.*famille/);
  const sujet = structuredClone(FICHE); sujet.zones.B6.dispositions["Inconnu"] = "x (art. 1)";
  assert.match(problemesFiche(sujet).join("|"), /Inconnu/);
  const gen = structuredClone(FICHE); gen.familles.B.dispositions["Emprise au sol"] = "Libre";
  assert.match(problemesFiche(gen).join("|"), /B.*référence/);
  const tiret = structuredClone(FICHE); tiret.zones.B1.sens = "aléa faible — constructible";
  assert.match(problemesFiche(tiret).join("|"), /B1.*tiret/);
  const lien = structuredClone(FICHE); lien.lien = "http://exemple.fr";
  assert.match(problemesFiche(lien).join("|"), /lien/);
  const sens = structuredClone(FICHE); sens.zones.B2.sens = "";
  assert.match(problemesFiche(sens).join("|"), /B2.*sens/);
});

test("fiche_inconnue", () => {
  assert.equal(ficheReglement("INCONNU"), null);
  assert.equal(ficheReglement(""), null);
});

// Fiches réelles du lot 4a : chaque document a sa fiche, saine, et chaque code de zone relevé le
// 6 décembre 2026 dans le service PPR de la Métropole a la sienne.
const CODES_4A = {
  BVV_IN_2013: ["R0", "R1", "R2", "R3", "B1", "B2", "B3", "B4", "B5", "B6", "B5GA", "B6GA", "IGA", "NR"],
  NI_IN_1986: ["R", "B"], NI_IN_2023: ["B"], CM_IN_2001: ["R", "B"],
};
test("fiches_reelles", () => {
  for (const [id, codes] of Object.entries(CODES_4A)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    for (const c of codes) assert.ok(f.zones[c], `${id} ${c}`);
  }
  const pac = ficheReglement("NI_IN_2023");
  assert.equal(pac.lienLibelle, "Cahier de recommandations");
  assert.equal(pac.reserve, "Seul le document de l'État fait foi.");
  assert.doesNotMatch(pac.nom, /plan de prévention/i, "le PAC n'est pas un PPR");
});

// Corrections de la revue finale : règles fidèles aux textes.
test("fiches_fideles", () => {
  const bvv = ficheReglement("BVV_IN_2013");
  for (const c of ["B5GA", "B6GA", "IGA"]) {
    const o = bvv.zones[c].obligations.join("\n");
    assert.doesNotMatch(o, /^Le premier niveau aménageable sera calé/m, `${c} : la cote ne s'impose qu'aux habitations`);
    assert.match(o, /habitation/, c);
    assert.match(bvv.zones[c].dispositions["Nouveaux projets interdits"], /mobilité réduite/, c);
  }
  for (const c of ["B5", "B6"]) {
    assert.match(bvv.zones[c].dispositions["Parkings souterrains"], /1\.2\)$/, `${c} : l'alerte relève de l'art. 1.2`);
    assert.ok(bvv.zones[c].obligations.some((o) => /alerte.*1\.2\)$/.test(o)), c);
  }
  for (const c of ["R1", "R2"]) assert.match(bvv.zones[c].dispositions["Nouveaux projets interdits"], /citernes/, c);
  const pac = ficheReglement("NI_IN_2023").zones.B;
  assert.match(pac.dispositions["Nouveaux projets interdits"], /services publics/);
  assert.match(pac.dispositions["Nouveaux projets interdits"], /modifications non substantielles/);
  assert.match(pac.sens, /R\. 111-2/);
  assert.match(pac.sens, /PPRi/);
  for (const id of ["NI_IN_1986", "CM_IN_2001"]) {
    const b = ficheReglement(id).zones.B.dispositions;
    for (const s of ["Emprise au sol", "Cote d'implantation"]) {
      assert.match(b[s], /peuvent être adaptées/, `${id} ${s}`);
      assert.doesNotMatch(b[s], /sans limitation \(/, `${id} ${s}`);
    }
  }
  assert.match(ficheReglement("NI_IN_1986").zones.B.dispositions["Emprise au sol"], /absence d'autre implantation|accessibilité/);
});

// Une colonne particulière entièrement vide est retirée (zones dont toutes les règles sont celles de leur groupe).
test("tableaux_colonne_vide", () => {
  const f = structuredClone(FICHE);
  f.zones.B6.dispositions = {};
  const [t] = tableauxDocument(f, ["B6"]);
  assert.deepEqual(t.entetes, ["Sujet", "Dispositions générales (zones B1 à B6)"]);
  assert.ok(t.lignes.every((l) => l.length === 2));
  const [u] = tableauxDocument(f, ["B5", "B6"]);
  assert.deepEqual(u.entetes, ["Sujet", "Dispositions générales (zones B1 à B6)", "Dispositions particulières (zone B5)"]);
  assert.equal(u.titre, "Principales dispositions réglementaires des zones B5 et B6 du PPRi d'essai");
});

// Fiches réelles du lot 4b.
const CODES_4B = {
  NI_MT_2020: ["R", "R*", "RR*", "C", "Eb", "EbERa", "EbG", "EbGRa", "EbRa", "EbpEGRa", "EbpERa", "EbpG", "EbpGRa", "EbpRa", "G", "GRa", "Ra"],
  NI_MT_2005: ["R*", "B1", "B2"],
  NI_IF_2019: ["R", "B1", "B1a", "B2", "ZNCR"],
  CM_IF_2003: ["R", "R0", "B1", "B1a", "B2", "NR"],
};
test("fiches_reelles_4b", () => {
  for (const [id, codes] of Object.entries(CODES_4B)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    for (const c of codes) assert.ok(f.zones[c], `${id} ${c}`);
  }
  const mt = ficheReglement("NI_MT_2020");
  if (mt) {
    assert.equal(mt.zones.EbG.famille, mt.zones.EbGRa.famille, "GEb du règlement = EbG du service");
    assert.equal(mt.zones.EbpG.famille, mt.zones.EbpGRa.famille);
    assert.equal(mt.zones.EbpEGRa.famille, mt.zones.EbERa.famille, "art. 8");
    assert.equal(mt.zones.C.famille, null);
    assert.deepEqual(tableauxDocument(mt, ["C"]), []);
  }
  for (const [id, code] of [["NI_IF_2019", "ZNCR"], ["CM_IF_2003", "NR"]]) {
    const f = ficheReglement(id);
    if (f) assert.equal(f.zones[code].famille, null, `${id} ${code}`);
  }
});

test("dispositions_majuscule", () => {
  for (const id of [...Object.keys(CODES_4A), ...Object.keys(CODES_4B), "NI_SISM_2019"]) {
    const f = ficheReglement(id);
    const blocs = [...Object.values(f.familles), ...Object.values(f.zones)];
    for (const b of blocs) for (const [s, t] of Object.entries(b.dispositions)) {
      assert.ok(!t || /^[A-ZÀ-Ý]/.test(t), `${id} ${s} : ${t.slice(0, 30)}`);
    }
  }
});

test("fiches_fideles_4b", () => {
  const mt = ficheReglement("NI_MT_2020");
  for (const c of ["R*", "RR*", "EbERa", "G", "EbG"]) {
    const z = mt.zones[c];
    const t = [mt.familles[z.famille]?.dispositions["Rejets d'eaux"], z.dispositions["Rejets d'eaux"]].filter(Boolean).join(" ");
    assert.ok(t, `${c} : rejets`);
    assert.doesNotMatch(t, /pas d'infiltration/, c);
    assert.match(t, /bonne infiltration/, c);
  }
  const cz = ficheReglement("NI_MT_2005").zones;
  assert.match(cz["R*"].dispositions["Étude géotechnique"], /^Toute extension, tout changement de destination de plus de 100 m²/);
  assert.ok(cz["R*"].obligations.some((o) => /^Toute extension, et tout changement de destination de plus de 100 m²/.test(o)));
  assert.match(cz.B2.dispositions["Étude géotechnique"], /^Tout projet de construction ou d'extension, et tout changement de destination de plus de 100 m²/);
  const cm = ficheReglement("CM_IF_2003");
  for (const f of ["B1", "B2"]) assert.match(cm.familles[f].dispositions["Accès et voirie"], /impasse de moins de 60 m et terminée par une aire ou un té/, f);
  for (const c of ["B1a", "B1", "B2"]) assert.ok(cm.zones[c].obligations.some((o) => /impasse d'opération groupée aura moins de 60 m et/.test(o)), c);
});

test("tableaux_zones_sans_dispositions_propres", () => {
  const mt = ficheReglement("NI_MT_2020");
  const t = tableauxDocument(mt, ["G", "Ra", "GRa"]);
  assert.equal(t.length, 1);
  assert.match(t[0].titre, /des zones G, Ra et GRa du /);
  const f = structuredClone(FICHE);
  f.zones.R2 = { famille: "R", sens: "s", dispositions: {}, obligations: [] };
  const u = tableauxDocument(f, ["R1", "R2"]);
  assert.equal(u.length, 1);
  assert.match(u[0].titre, /des zones R1 et R2 du /);
});

test("fiche_sismique_nice", () => {
  const f = ficheReglement("NI_SISM_2019");
  assert.ok(f, "fiche NI_SISM_2019");
  assert.deepEqual(problemesFiche(f), []);
  assert.deepEqual(Object.keys(f.zones), ["B0", "B1", "B2", "B3", "B4"]);
  assert.match(f.approbation, /28 janvier 2019/);
  const S = { B0: "1", B1: "1,71", B2: "2,25", B3: "2,06", B4: "1,4" };
  const T = { B0: "0,03 s, TC = 0,20 s, TD = 2,5 s", B1: "0,05 s, TC = 0,23 s, TD = 1,79 s", B2: "0,08 s, TC = 0,33 s, TD = 0,8 s",
    B3: "0,08 s, TC = 0,39 s, TD = 1,44 s", B4: "0,03 s, TC = 0,20 s, TD = 2,5 s" };
  for (const [c, z] of Object.entries(f.zones)) {
    assert.equal(z.famille, "B", c);
    const spectre = z.dispositions["Spectre de calcul"];
    assert.ok(spectre.includes(`S = ${S[c]} ;`) && spectre.includes(`TB = ${T[c]}`), `${c} : ${spectre}`);
    const mi = z.dispositions["Maisons individuelles"];
    assert.match(mi, ["B2", "B3"].includes(c) ? /proscrites/ : /dispensent du calcul/, c);
    const liq = z.dispositions["Liquéfaction"];
    if (["B1", "B2", "B3"].includes(c)) assert.match(liq, /G2 AVP/, c);
    else assert.equal(liq, undefined, c);
  }
  assert.match(f.familles.B.dispositions["Spectre de calcul"], /1,2 .*catégorie III.*1,4 .*catégorie IV/);
});

test("fiche_sismique_fidele", () => {
  const f = ficheReglement("NI_SISM_2019");
  const g = f.familles.B.dispositions;
  for (const [c, z] of Object.entries(f.zones)) {
    assert.ok(z.obligations.some((o) => /à cheval sur deux zones.*la plus contraignante/.test(o)), `${c} : zone la plus contraignante`);
    assert.ok(z.obligations.some((o) => /^Le projet sera dimensionné.*sauf maison individuelle/.test(o)), `${c} : dispense PS-MI`);
    assert.ok(z.obligations.some((o) => /^Hors contrôle technique, le certificat/.test(o)), `${c} : certificat`);
    const mi = z.dispositions["Maisons individuelles"];
    if (["B0", "B1", "B4"].includes(c)) assert.match(mi, /entrant dans leur domaine d'application/, c);
    else assert.doesNotMatch(mi, /calcul avec le spectre/, c);
    if (z.dispositions["Liquéfaction"]) assert.match(z.dispositions["Liquéfaction"], /^Projets nouveaux :/, c);
    for (const o of z.obligations.filter((o) => /liquéfaction/.test(o))) assert.match(o, /projet nouveau/, c);
  }
  assert.match(g["Études et attestations"], /notamment pour les ERP/);
  assert.match(g["Bâtiments existants"], /non soumise au contrôle technique/);
  assert.match(g["Bâtiments existants"], /réfections notamment/);
});
