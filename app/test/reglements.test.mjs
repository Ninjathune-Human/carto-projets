import test from "node:test";
import assert from "node:assert/strict";
import { REFERENCE, ficheReglement, problemesFiche, tableauxDocument, ficheZonesPlum } from "../reglements.js";
import { REGLEMENT_PLUM, chargerZonesPlum } from "../reglements-plum.js";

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

// ---- Règlement des zones du PLUm (UPh et UBe), lu dans le règlement après la modification simplifiée n° 3
// et la mise en compatibilité de la ligne 5 du tramway. Une sous-zone porte ses règles et, par commune, ses
// spécificités locales.
const CAGNES = { code: "06027", nom: "Cagnes-sur-Mer" };
const NICE = { code: "06088", nom: "Nice" };
// Commune qu'aucun chapitre des fiches de base ne cite : la règle de la sous-zone seule.
const ILONSE = { code: "06072", nom: "Ilonse" };

// Sous-zones de Cagnes-sur-Mer (tome 1 : UA à UD ; tome 2 : UE, UF, UL, UM ; tome 3 : UP, UZ, 2AU ; tome 4 : A, N).
const ZONES_PLUM = ["UAc", "UBe", "UCf", "UDc", "UDf", "UDh", "UEa", "UEc", "UEd", "UEn", "UEp", "UEq",
  "UFb2", "UFb4", "UFb7", "UFc1", "ULd", "UMd", "UPh", "UPm1", "UZa6", "UZc", "UZd1", "2AU",
  "Aa", "Ac", "Na", "Nb", "Nc", "Nd", "Ne", "Nf", "Nlr", "Nn", "Np"];
// Tome 1 : tous les codes UA à UD du plan de zonage (service PLU/PLUm_Zonages, secteurs numérotés compris).
const ZONES_T1 = ["UAa", "UAb", "UAc", "UAd", "UAe", "UAf", "UBa", "UBb", ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `UBb${n}`),
  "UBc", "UBd", "UBd1", "UBd2", "UBe", "UBf", "UBg", "UBh", "UBi", "UBj", "UBj1", "UBj2", "UBk", ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `UBl${n}`),
  "UCa", "UCb", "UCc", "UCd", "UCe", "UCf", "UCg", "UCh", "UCi", "UDa", "UDb", "UDc", "UDd", "UDe", "UDf", "UDg", "UDh"];
// Tome 2 : tous les codes UE, UF, UL, UM du plan de zonage.
const ZONES_T2 = ["UEa", "UEb", "UEc", "UEd", "UEe", "UEf", "UEg", "UEh", "UEi", "UEj", "UEk", "UEk1", "UEl", "UEm", "UEm1", "UEn", "UEp", "UEq", "UEr",
  ...[1, 2, 3, 4].map((n) => `UFa${n}`), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `UFb${n}`), ...[1, 2, 3, 4, 5, 6].map((n) => `UFc${n}`), "UFd1", "UFd2", "UFd3",
  "ULa", "ULb", "ULc", "ULd", "UMa", "UMb", "UMc", "UMd", "UMe"];
// Tome 3 : tous les codes UP, US, UT, UZ, 1AU, 2AU du plan de zonage.
const ZONES_T3 = ["UPa", "UPa1", "UPb", "UPbr", "UPc", "UPd", "UPf", "UPg1", "UPh", "UPi", "UPj", "UPj1", "UPj2", "UPk",
  "UPm1", "UPm2", "UPm3", "UPm4", "UPn", "UPo1", "UPo2", "UPps", "UPv", "US",
  "UTa", "UTb", "UTc", "UTd", "UTe", "UTf", "UTg", "UTh", "UTj", "UTk", ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `UTm${n}`),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `UZa${n}`), ...[1, 2, 3, 4, 5, 6, 7].map((n) => `UZb${n}`), "UZc", "UZd1", "UZd2", "UZd3", "UZd4", "UZe",
  "1AUa", "1AUb", "1AUc1", "1AUc2", "1AUc3", "1AUc4", "1AUd", "1AUe", "1AUph", "2AU"];
// Tome 4 : tous les codes A et N du plan de zonage.
const ZONES_T4 = ["Aa", "Ab", "Ac", "Ae", "Na", "Nap", "Nb", "Nc", "Ncp", "Nd", "Ne", "Nf", "Nh1", "Nh2", "Nh3",
  "Nj", "Njp", "Nlr", "Nm", "Nml", "Nn", "Np", "Ns", "Nt1", "Nt2"];
const TOUTES_ZONES = [...new Set([...ZONES_T1, ...ZONES_T2, ...ZONES_T3, ...ZONES_T4, ...ZONES_PLUM])];
await chargerZonesPlum(TOUTES_ZONES); // fiches par tome, chargées à la demande

test("reglement_plum_forme", () => {
  assert.deepEqual(Object.keys(REGLEMENT_PLUM.zones).sort(), [...TOUTES_ZONES].sort());
  assert.match(REGLEMENT_PLUM.approbation, /modification simplifiée n° 3 du 11 juillet 2025/);
  assert.match(REGLEMENT_PLUM.approbation, /27 juillet 2026/);
  assert.equal(REGLEMENT_PLUM.lien, "https://www.nicecotedazur.org/services/urbanisme/plum/plu-metropolitain-en-vigueur/");
  assert.deepEqual(REGLEMENT_PLUM.sujets, ["Destinations interdites", "Destinations admises sous conditions", "Mixité sociale et fonctionnelle",
    "Emprise au sol", "Hauteur", "Implantation par rapport aux voies", "Implantation par rapport aux limites séparatives", "Aspect extérieur",
    "Espaces verts et abords", "Stationnement", "Performance énergétique", "Équipements d'intérêt collectif et services publics"]);
  // Chaque fiche tirée du règlement est saine : sujets connus, articles cités, pas de tiret cadratin.
  for (const communes of [[CAGNES], [NICE], []]) {
    const { fiche } = ficheZonesPlum(TOUTES_ZONES, communes);
    assert.deepEqual(problemesFiche(fiche), [], communes.map((c) => c.nom).join());
  }
  // Chaque sous-zone dit au moins ses destinations, son gabarit, ses implantations et son stationnement.
  const OBLIGATOIRES = ["Destinations interdites", "Destinations admises sous conditions", "Emprise au sol", "Hauteur",
    "Implantation par rapport aux voies", "Implantation par rapport aux limites séparatives", "Stationnement"];
  for (const [code, z] of Object.entries(REGLEMENT_PLUM.zones)) {
    for (const s of OBLIGATOIRES) assert.ok(z.dispositions[s], `${code} : ${s}`);
    assert.ok(z.sens.includes(code), `${code} : sens`);
    assert.ok(z.obligations.length >= 2, `${code} : obligations`);
    for (const t of [...Object.values(z.dispositions), ...z.obligations]) assert.doesNotMatch(t, /\.$/, `${code} : ${t.slice(-30)}`);
  }
  for (const z of Object.values(REGLEMENT_PLUM.zones)) {
    for (const c of Object.values(z.communes)) {
      for (const t of [...Object.values(c.dispositions), ...c.obligations]) assert.match(t, REFERENCE, t.slice(0, 40));
    }
  }
});

// Tome 1 (lot 1) : quelques règles relues contre le texte, une par famille de fiches.
test("reglement_plum_tome1_fidele", () => {
  const zone = (code, communes) => ficheZonesPlum([code], communes).fiche.zones[code];
  assert.match(zone("UDe", [{ code: "06157", nom: "Vence" }]).dispositions.Stationnement, /À Vence : .*moins de 40 m² de surface de plancher/);
  assert.match(zone("UDa", [NICE]).dispositions["Destinations interdites"], /entrepôts \(sauf à Nice\)/);
  assert.match(zone("UBb9", []).dispositions["Implantation par rapport aux voies"], /1,20 m de saillie/);
  assert.match(zone("UAb", []).dispositions.Hauteur, /communes du Haut-Pays, hors Isola/);
  // Secteurs : ils reprennent leur sous-zone (sens propre, règles de la sous-zone).
  assert.match(zone("UBl3", []).sens, /UBl3/);
  assert.equal(zone("UBb5", []).dispositions["Destinations interdites"], zone("UBb", []).dispositions["Destinations interdites"]);
});

// Tome 2 (lot 2) : quelques règles relues contre le texte.
test("reglement_plum_tome2_fidele", () => {
  const zone = (code, communes) => ficheZonesPlum([code], communes).fiche.zones[code];
  assert.match(zone("UEm1", []).dispositions.Hauteur, /^28 m à l'égout/);
  assert.match(zone("UFb8", [{ code: "06157", nom: "Vence" }]).dispositions.Stationnement, /À Vence : .*moins de 60 m², 2 places par logement de plus de 60/);
  assert.match(zone("UMc", [{ code: "06032", nom: "Cap-d'Ail" }]).dispositions.Hauteur, /À Cap-d'Ail : 7 m à l'égout ou R\+1 au plus/);
  assert.deepEqual(Object.keys(zone("UFd2", []).communes ?? {}), []);
});

// Tome 3 (lot 3) : quelques règles relues contre le texte.
test("reglement_plum_tome3_fidele", () => {
  const zone = (code) => ficheZonesPlum([code], []).fiche.zones[code];
  assert.match(zone("UTm1").dispositions.Hauteur, /^25 m à l'égout, hauteur frontale de 50 m au plus/);
  assert.match(zone("UZb4").dispositions["Emprise au sol"], /^75 % au plus/);
  assert.match(zone("1AUc4").dispositions.Hauteur, /^21,50 m à l'égout et 25 m au faîtage/);
  assert.match(zone("UPg1").dispositions.Hauteur, /sur 30 % au plus du terrain d'assiette du projet, 55 m/);
});

// Les 204 codes du plan de zonage (service PLU/PLUm_Zonages, 19 décembre 2026) ont tous leur fiche.
test("reglement_plum_tous_les_codes", () => {
  assert.equal(TOUTES_ZONES.length, 204);
  for (const code of TOUTES_ZONES) assert.ok(ficheZonesPlum([code], []).fiche, code);
  assert.match(ficheZonesPlum(["Ncp"], []).fiche.zones.Ncp.dispositions["Destinations interdites"], /piscines/i);
  assert.match(ficheZonesPlum(["Ab"], []).fiche.zones.Ab.dispositions.Hauteur, /^7 m à l'égout/);
});

// Lot 5 : les fiches de Cagnes-sur-Mer portent aussi les spécificités des autres communes de leur chapitre,
// chargées à la demande (app/reglements-plum-cmp-*.js) ; l'entrée de Cagnes-sur-Mer reste celle de la fiche.
test("reglement_plum_fiches_cagnes_completees", () => {
  const communes = (code) => Object.keys(REGLEMENT_PLUM.zones[code].communes);
  for (const code of ZONES_PLUM) assert.ok(communes(code).includes("06027"), code);
  assert.ok(communes("ULd").includes("06159"), "Villefranche-sur-Mer en ULd");
  assert.ok(communes("UBe").includes("06011"), "Beaulieu-sur-Mer en UBe");
  assert.ok(communes("Nb").length > 20, "Nb : 29 communes et Cagnes");
  const villefranche = ficheZonesPlum(["ULd"], [{ code: "06159", nom: "Villefranche-sur-Mer" }]).fiche.zones.ULd.dispositions.Hauteur;
  assert.match(villefranche, /À Villefranche-sur-Mer : .*7 m/);
});

test("reglement_plum_cagnes", () => {
  // Les trente-cinq zones de Cagnes-sur-Mer ont leur fiche ; les codes inconnus (UXa, UXb, NXc)
  // n'en ont pas.
  const { fiche, codes, sansSpecificites } = ficheZonesPlum([...ZONES_PLUM, "UXa", "UXb", "NXc"], [CAGNES]);
  assert.deepEqual(codes, ZONES_PLUM);
  assert.deepEqual(Object.keys(fiche.zones), ZONES_PLUM);
  assert.deepEqual(sansSpecificites, []);
  for (const code of ["UXa", "UXb", "NXc"]) assert.equal(ficheZonesPlum([code], [CAGNES]).fiche, null, code);
});

test("reglement_plum_fidele_cagnes", () => {
  // Règles chiffrées recoupées dans le texte du règlement (tomes 1 à 4), zone par zone.
  const { fiche } = ficheZonesPlum(ZONES_PLUM, [CAGNES]);
  const sansCagnes = ficheZonesPlum(ZONES_PLUM, [ILONSE]).fiche;
  const d = (zone, sujet) => fiche.zones[zone].dispositions[sujet];
  const z = (zone, sujet) => sansCagnes.zones[zone].dispositions[sujet];
  const o = (zone) => fiche.zones[zone].obligations.join("\n");
  // UAc, vieilles villes et vieux villages (tome 1, pages 49 à 65).
  assert.equal(z("UAc", "Hauteur"), "12 m à l'égout (art. 2.1.2)");
  assert.match(d("UAc", "Hauteur"), /À Cagnes-sur-Mer : .*7 m au plus si aucune construction n'est présente sur les parcelles voisines.*secteur cœur de ville.*10 m à l'égout au plus, bâtiments en R\+2/);
  assert.match(z("UAc", "Aspect extérieur"), /^Communes du littoral : /);
  assert.match(d("UAc", "Stationnement"), /^Non réglementé \(art\. 2\.5\)\. À Cagnes-sur-Mer : habitation : 1 place pour 60 m²/);
  // UCf, quartiers urbains denses discontinus (tome 1, pages 321 à 340).
  assert.match(z("UCf", "Emprise au sol"), /^40 % ; /);
  assert.match(z("UCf", "Hauteur"), /^15 m à l'égout/);
  assert.match(z("UCf", "Implantation par rapport aux limites séparatives"), /^À 4 m au moins des limites séparatives/);
  assert.match(d("UCf", "Hauteur"), /À Cagnes-sur-Mer : bâtiments en R\+4/);
  assert.match(d("UCf", "Implantation par rapport aux voies"), /À Cagnes-sur-Mer : recul de 22 m au moins de l'axe de la pénétrante Cagnes-Vence/);
  // UDc, UDf et UDh, quartiers résidentiels (tome 1, pages 401 à 414, 437 à 453 et 470 à 486).
  assert.equal(z("UDc", "Emprise au sol"), "30 % au plus (art. 2.1.1)");
  assert.match(z("UDc", "Hauteur"), /^12 m à l'égout au plus/);
  assert.match(z("UDc", "Espaces verts et abords"), /^50 % au moins du terrain en espaces verts, dont 35 % du terrain en pleine terre/);
  assert.match(d("UDc", "Implantation par rapport aux limites séparatives"), /^À 5 m au moins des limites séparatives.*À Cagnes-sur-Mer : 6 m au moins au lieu de 5 m \(art\. 2\.1\.3\.2\)$/);
  assert.equal(z("UDf", "Emprise au sol"), "30 % au plus (art. 2.1.1)");
  assert.match(z("UDf", "Hauteur"), /^9 m à l'égout, soit R\+2/);
  assert.match(z("UDf", "Implantation par rapport aux voies"), /20 m au moins de l'axe de la voie de l'autoroute A8 la plus proche/);
  assert.match(d("UDf", "Destinations interdites"), /À Cagnes-sur-Mer : commerces de détail également interdits, que l'article 1\.2\.4 admet dans le reste de la zone jusqu'à 300 m²/);
  assert.match(d("UDf", "Implantation par rapport aux limites séparatives"), /À Cagnes-sur-Mer : recul de 5 m au moins ; seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire/);
  assert.equal(z("UDh", "Emprise au sol"), "15 % au plus (art. 2.1.1)");
  assert.match(z("UDh", "Hauteur"), /^9 m à l'égout/);
  assert.match(d("UDh", "Hauteur"), /À Cagnes-sur-Mer : 12 m à l'égout \(art\. 2\.1\.2\)$/);
  assert.match(z("UDh", "Espaces verts et abords"), /^50 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre dans la trame verte et bleue/);
  for (const code of ["UDc", "UDf", "UDh"]) assert.match(o(code), /^40 % au moins du terrain sera aménagé en espaces verts de pleine terre \(art\. 2\.4\)$/m, code);
  // UPm1, zone de projets (tome 3, pages 149 à 164) : gabarits renvoyés aux documents graphiques.
  assert.match(z("UPm1", "Emprise au sol"), /polygones d'implantation des documents graphiques/);
  assert.doesNotMatch(z("UPm1", "Hauteur"), /\d+ m\b/, "aucune hauteur chiffrée dans le texte");
  assert.match(d("UPm1", "Espaces verts et abords"), /À Cagnes-sur-Mer : 50 % au moins de la superficie du terrain en espaces verts de pleine terre/);
  // UZa6, UZc et UZd1, zones d'activités économiques (tome 3, pages 396 à 405, 502 à 511 et 512 à 522).
  assert.equal(z("UZa6", "Emprise au sol"), "30 % au plus (art. 2.1.1)");
  assert.match(z("UZa6", "Hauteur"), /^12 m à l'égout/);
  assert.match(z("UZa6", "Espaces verts et abords"), /^40 % au moins du terrain en espaces verts de pleine terre/);
  assert.equal(z("UZc", "Emprise au sol"), "Non réglementée (art. 2.1.1)");
  assert.equal(d("UZc", "Emprise au sol"), "Non réglementée (art. 2.1.1). À Cagnes-sur-Mer : 35 % au plus (art. 2.1.1)");
  assert.match(d("UZc", "Hauteur"), /À Cagnes-sur-Mer : bâtiments en R\+3, hauteur à l'égout de 13 m/);
  assert.match(d("UZc", "Implantation par rapport aux voies"), /À Cagnes-sur-Mer : 5 m au moins de l'alignement des voies/);
  assert.match(d("UZc", "Espaces verts et abords"), /À Cagnes-sur-Mer : 35 % au moins du terrain en espaces verts de pleine terre/);
  assert.equal(z("UZd1", "Hauteur"), "Hauteur maximale à l'égout précisée au plan de zonage (art. 2.1.2)");
  assert.match(z("UZd1", "Destinations admises sous conditions"), /gardiennage du site, de 80 m² de surface de plancher au plus/);
  // 2AU, zone fermée à l'urbanisation (tome 3, pages 606 à 610).
  assert.match(z("2AU", "Destinations interdites"), /^Dans toute la zone, tout ce que l'article 1\.2 n'admet pas/);
  assert.match(z("2AU", "Implantation par rapport aux voies"), /10 m au moins de la limite de l'emprise publique de l'autoroute A8/);
  assert.match(d("2AU", "Implantation par rapport aux limites séparatives"), /^Non réglementée \(art\. 2\.1\.3\.2\)\. À Cagnes-sur-Mer : 5 m au moins des limites séparatives/);
  // UEa à UEq, équipements d'intérêt collectif et services publics (tome 2, pages 21 à 165).
  const hauteur = (m) => `${m} m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)`;
  assert.equal(z("UEa", "Emprise au sol"), "Non réglementée (art. 2.1.1)");
  assert.equal(z("UEa", "Hauteur"), hauteur(15));
  assert.match(z("UEa", "Implantation par rapport aux voies"), /^À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; 22 m de l'axe des pénétrantes/);
  assert.match(z("UEa", "Espaces verts et abords"), /^15 % au moins du terrain en espaces verts de pleine terre/);
  assert.equal(z("UEc", "Emprise au sol"), "50 % au plus (art. 2.1.1)");
  assert.equal(z("UEc", "Hauteur"), hauteur(12));
  assert.match(z("UEc", "Implantation par rapport aux limites séparatives"), /H\/2, avec 4 m au moins/);
  assert.equal(z("UEd", "Emprise au sol"), "30 % au plus (art. 2.1.1)");
  assert.equal(z("UEd", "Hauteur"), hauteur(12));
  assert.match(z("UEd", "Espaces verts et abords"), /^50 % au moins du terrain en espaces verts/);
  assert.match(d("UEd", "Espaces verts et abords"), /À Cagnes-sur-Mer : 15 % au moins du terrain en espaces verts, que l'article 2\.4 fixe à 50 % dans le reste de la zone/);
  assert.equal(z("UEn", "Hauteur"), hauteur(15));
  assert.match(z("UEn", "Implantation par rapport aux voies"), /22 m au moins de l'axe des pénétrantes/);
  assert.equal(z("UEp", "Hauteur"), hauteur(15));
  assert.match(d("UEp", "Hauteur"), /À Cagnes-sur-Mer : hauteur non réglementée pour les équipements d'intérêt collectif et de services publics en lien avec le tramway/);
  assert.match(z("UEp", "Implantation par rapport aux limites séparatives"), /^À 4 m au moins des limites séparatives ; implantation libre sur un terrain de plus de 2000 m²/);
  assert.equal(z("UEq", "Hauteur"), hauteur(10));
  assert.match(z("UEq", "Implantation par rapport aux limites séparatives"), /^À 5 m au moins des limites séparatives/);
  for (const code of ["UEa", "UEc", "UEd", "UEn", "UEp", "UEq"]) {
    assert.equal(sansCagnes.zones[code].dispositions["Performance énergétique"], undefined, code);
    assert.match(d(code, "Aspect extérieur"), /À Cagnes-sur-Mer : l'article 2\.2 ne s'applique pas aux équipements d'intérêt collectif et services publics/, code);
  }
  // UFb2, UFb4, UFb7 et UFc1, zones pavillonnaires (tome 2, pages 242 à 252, 269 à 284, 312 à 327 et 352 à 369).
  assert.equal(z("UFb2", "Emprise au sol"), "50 % au plus (art. 2.1.1)");
  assert.match(z("UFb2", "Implantation par rapport aux voies"), /6 m au moins de la limite d'emprise publique des voies/);
  assert.match(z("UFb2", "Espaces verts et abords"), /^25 % au moins du terrain en espaces verts/);
  assert.equal(z("UFb4", "Emprise au sol"), "20 % au plus (art. 2.1.1)");
  assert.match(z("UFb4", "Implantation par rapport aux voies"), /8 m au moins pour les routes métropolitaines/);
  assert.match(z("UFb4", "Espaces verts et abords"), /^60 % au moins du terrain en espaces verts/);
  assert.match(d("UFb4", "Destinations interdites"), /À Cagnes-sur-Mer : commerces de détail, que l'article 1\.2\.4 admet dans le reste de la zone jusqu'à 500 m² de surface de plancher, et activités de service, sauf celles que l'article 1\.2 autorise dans le périmètre SR01/);
  assert.match(d("UFb4", "Implantation par rapport aux voies"), /À Cagnes-sur-Mer : 10 m au moins de la limite du domaine public autoroutier concédé de l'A8/);
  assert.match(d("UFb4", "Espaces verts et abords"), /À Cagnes-sur-Mer : 50 % au moins du terrain en espaces verts de pleine terre/);
  assert.equal(z("UFb7", "Emprise au sol"), "15 % au plus (art. 2.1.1)");
  assert.match(z("UFb7", "Implantation par rapport aux voies"), /30 m de l'axe de la pénétrante Cagnes-Vence/);
  assert.match(z("UFb7", "Espaces verts et abords"), /^50 % au moins du terrain en espaces verts, dont 35 % en pleine terre/);
  assert.match(d("UFb7", "Destinations interdites"), /À Cagnes-sur-Mer : commerces de détail, que l'article 1\.2\.4 admet dans le reste de la zone jusqu'à 500 m² de surface de plancher, et activités de service/);
  assert.match(d("UFb7", "Espaces verts et abords"), /À Cagnes-sur-Mer : 60 % au moins de la superficie du terrain en espaces verts de pleine terre/);
  assert.match(z("UFc1", "Emprise au sol"), /^10 % au plus/);
  assert.match(d("UFc1", "Emprise au sol"), /À Cagnes-sur-Mer : dans le périmètre SR2 du plan de zonage, emprise au sol non réglementée pour les constructions et installations de restauration liées aux activités sportives existantes/);
  assert.match(d("UFc1", "Espaces verts et abords"), /À Cagnes-sur-Mer : 70 % au moins du terrain en espaces verts de pleine terre/);
  for (const code of ["UFb2", "UFb4", "UFb7", "UFc1"]) assert.equal(z(code, "Hauteur"), hauteur(7), code);
  for (const code of ["UFb4", "UFb7", "UFc1"]) {
    // La hauteur frontale de Cagnes-sur-Mer s'ajoute aux 7 m à l'égout (« En outre »), elle ne les remplace pas.
    assert.match(d(code, "Hauteur"), /À Cagnes-sur-Mer : en outre, hauteur frontale limitée à 9 m, R\+1, soit deux niveaux \(art\. 2\.1\.2\)$/, code);
  }
  for (const code of ["UFb4", "UFb7", "UFc1"]) {
    // Les dépôts ne sont interdits que s'ils ne sont pas admis à l'article 1.2, comme les installations classées.
    assert.match(z(code, "Destinations interdites"), / ; dépôts [^;]*, installations classées, sauf ce que l'article 1\.2 admet ; /, code);
    assert.doesNotMatch(z(code, "Destinations interdites"), /carrières, dépôts/, code);
    assert.match(z(code, "Destinations interdites"), /caravanes isolées/, code);
    assert.ok(z(code, "Destinations interdites").length <= 900, code);
  }
  for (const code of ["UFb4", "UFb7"]) {
    // Le texte ne dit pas si le recul de 3 m de Cagnes-sur-Mer vise les seules annexes : la règle le dit.
    assert.match(d(code, "Implantation par rapport aux limites séparatives"), /recul de 3 m au moins[^;]*, le texte ne disant pas si ce recul vaut pour toute construction, au lieu des 5 m de la zone, ou pour les seules annexes ; /, code);
  }
  // ULd et UMd, équipements sportifs et de loisirs, portuaires et balnéaires (tome 2, pages 460 à 465 et 499 à 505).
  assert.equal(z("ULd", "Emprise au sol"), "30 % au plus (art. 2.1.1)");
  assert.match(z("ULd", "Hauteur"), /^9 m à l'égout, sauf hauteur précisée au plan de zonage/);
  assert.match(z("ULd", "Implantation par rapport aux voies"), /50 m au moins de la limite de l'emprise publique de l'autoroute A8/);
  assert.match(d("ULd", "Hauteur"), /À Cagnes-sur-Mer : équipements d'intérêt collectif et services publics en lien avec la brigade mobile de gendarmerie : 12 m au plus à l'égout/);
  assert.equal(z("UMd", "Emprise au sol"), "Non réglementée (art. 2.1.1)");
  assert.equal(z("UMd", "Hauteur"), hauteur("6,5"));
  assert.match(z("UMd", "Implantation par rapport aux voies"), /10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement/);
  // Dans toutes les zones, le règlement n'interdit les dépôts de matériaux et de ferraille que s'ils ne sont pas
  // admis à l'article 1.2 : une fiche qui les cite parmi les interdits porte cette réserve avant la proposition suivante.
  for (const code of ZONES_PLUM) {
    const depots = z(code, "Destinations interdites").match(/dépôts (?:de matériaux|de ferraille|et déversements)(?:(?! ; |, affouillements).)*/);
    if (depots) assert.match(depots[0], /article 1\.2/, `${code} : ${depots[0]}`);
  }
  // UPh : le stockage des véhicules hors d'usage est interdit sans réserve.
  assert.match(z("UPh", "Destinations interdites"), /dépôts de matériaux et de ferraille que l'article 1\.2 n'admet pas, stockage de véhicules hors d'usage, /);
  // Tome 4, zones agricoles (A) et naturelles (N), pages 10 à 167 : tout y est interdit, hors ce que l'article 1.2 admet.
  const A_N = ["Aa", "Ac", "Na", "Nb", "Nc", "Nd", "Ne", "Nf", "Nlr", "Nn", "Np"];
  const sauf = (...codes) => A_N.filter((c) => !codes.includes(c));
  for (const code of A_N) {
    assert.match(z(code, "Destinations interdites"), /^Tout ce que l'article 1\.2 n'admet pas/, code);
    assert.equal(z(code, "Stationnement"), "Non réglementé (art. 2.5)", code);
    // Articles « non réglementé » : aucune règle de zone pour la mixité ni la performance énergétique.
    for (const sujet of ["Mixité sociale et fonctionnelle", "Performance énergétique"]) assert.equal(z(code, sujet), undefined, `${code} : ${sujet}`);
  }
  for (const code of sauf("Nlr")) {
    assert.match(z(code, "Destinations interdites"), /affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m /, code);
    assert.match(z(code, "Destinations interdites"), /zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon/, code);
  }
  assert.equal(z("Nlr", "Destinations interdites"), "Tout ce que l'article 1.2 n'admet pas (art. 1.1)");
  // Destinations admises : les seuils et les usages propres à chaque sous-zone.
  const admises = (code) => z(code, "Destinations admises sous conditions");
  const admisesCagnes = (code) => d(code, "Destinations admises sous conditions");
  assert.match(admises("Aa"), /^Équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages ; équipements d'intérêt collectif et services publics relevant de la sous-destination locaux techniques et industriels des administrations publiques ; dans la zone de protection de la nappe alluviale du Var/);
  assert.doesNotMatch(admises("Aa").replace(/communes du Haut-Pays : [^;]*/, ""), /agricoles? nécessaires|logements|extensions|annexes/);
  // Haut-Pays seulement : extensions mesurées des constructions existantes (art. 1.2.4, tome 4 p. 13).
  assert.match(admises("Aa"), /communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole/);
  assert.match(admises("Na"), /, ou relevant des locaux techniques et industriels des administrations publiques ; activités agricoles, pastorales et forestières sans construction ou installation ; aménagements et équipements d'intérêt public liés à la gestion du fleuve Var et des cours d'eau, ou aux infrastructures de transports du Plan de Déplacements Urbains ; affouillements et exhaussements liés à une opération autorisée ; /);
  assert.match(admises("Nc"), /^Constructions et installations nécessaires à l'exploitation agricole, pastorale ou forestière ; extensions mesurées des habitations ; annexes aux habitations sans atteinte aux paysages ; changement de destination en habitation des constructions au triangle vert du zonage et équipements d'intérêt collectif et services publics, s'ils sont compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte aux espaces naturels et aux paysages ; locaux techniques et industriels des administrations publiques ; /);
  assert.match(z("Ac", "Destinations interdites"), /dans les zones 1 et 2 de la trame verte et bleue \(enjeux écologiques très fort et fort\), annexes aux habitations, sauf celles nécessaires à l'activité agricole \(art\. 1\.1\)$/);
  assert.match(admises("Ac"), /logements nécessaires à l'activité agricole/);
  assert.match(admises("Ac"), /annexes aux habitations sans atteinte aux espaces naturels et aux paysages, hors zones 1 et 2 de la trame verte et bleue sauf habitations nécessaires à l'activité agricole/);
  assert.match(admisesCagnes("Ac"), /À Cagnes-sur-Mer : changement de destination des bâtiments existants à la date d'approbation du PLUm, repérés au plan de zonage par un triangle bleu, vers un équipement .* établissement d'enseignement, de santé et d'action sociale/);
  assert.match(admises("Nb"), /annexes aux habitations de 15 m² de surface de plancher au plus/);
  assert.match(admises("Nb"), /triangle vert \(en habitation, [^)]*\) ou d'un triangle orange \(en refuge\)/);
  assert.match(admisesCagnes("Nb"), /À Cagnes-sur-Mer : extensions mesurées des constructions destinées à l'habitation limitées à 30 % de la surface de plancher des constructions existantes à la date d'approbation du PLUm et à 75 m² supplémentaires, la surface de plancher finale, extension comprise, ne dépassant pas 250 m²/);
  assert.match(admises("Nd"), /locaux techniques de déchetteries, ouvrages publics de réseaux \(bassins, stations d'épuration respectant le site\), locaux d'administrations ouverts au public \(gares\) et locaux techniques et industriels des administrations publiques/);
  assert.match(admises("Ne"), /sous-destination autres équipements recevant du public et soient liés et nécessaires aux cimetières/);
  assert.match(admises("Nf"), /\(équipements sportifs, locaux techniques et industriels des administrations publiques et assimilées, autres équipements recevant du public\)/);
  assert.match(admisesCagnes("Nf"), /À Cagnes-sur-Mer : constructions et installations destinées à l'hébergement touristique de type camping de plein air/);
  assert.match(admises("Nlr"), /^Constructions et installations à condition de s'inscrire dans l'article R\.121-5 du Code de l'urbanisme/);
  assert.match(admises("Nn"), /limités aux sous-destinations équipements sportifs et locaux techniques et industriels des administrations publiques/);
  assert.match(admisesCagnes("Nn"), /À Cagnes-sur-Mer : dans le périmètre de l'OAP Malvan, les autres équipements recevant du public sont autorisés/);
  assert.match(admises("Np"), /aménagement des plages, si démontable et non pérenne/);
  // Les secteurs Nap et Ncp ont leur propre code au plan de zonage : leurs règles réservées ne sont pas dans Na et Nc.
  assert.doesNotMatch(JSON.stringify(REGLEMENT_PLUM.zones.Na), /Nap|franchissement|ponts/);
  assert.doesNotMatch(JSON.stringify(REGLEMENT_PLUM.zones.Nc), /Ncp|refuge/);
  // Nc : le chapitre ne porte aucune spécificité de Cagnes-sur-Mer ; la commune y figure, vide, pour que la note
  // ne dise pas ses spécificités non reprises.
  assert.deepEqual(REGLEMENT_PLUM.zones.Nc.communes["06027"], { nom: "Cagnes-sur-Mer", dispositions: {}, obligations: [] });
  assert.deepEqual(ficheZonesPlum(["Nc"], [CAGNES]).sansSpecificites, []);
  assert.deepEqual(ficheZonesPlum(["Nc"], [NICE]).sansSpecificites, ["Nice"]);
  // Emprise au sol.
  assert.equal(z("Aa", "Emprise au sol"), "8 % au plus (art. 2.1.1)");
  assert.match(z("Ac", "Emprise au sol"), /^10 % ; emprise des serres liées aux exploitations agricoles non réglementée/);
  assert.match(d("Ac", "Emprise au sol"), /À Cagnes-sur-Mer : emprise au sol maximale de 15 %/);
  for (const code of sauf("Aa", "Ac")) assert.equal(z(code, "Emprise au sol"), "Non réglementée (art. 2.1.1)", code);
  // Hauteur.
  for (const code of ["Aa", "Ac"]) assert.equal(z(code, "Hauteur"), "7 m à l'égout ; annexes de 3 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)", code);
  assert.match(d("Ac", "Hauteur"), /À Cagnes-sur-Mer : un dépassement ponctuel peut être autorisé pour les constructions agricoles .* ; en outre, les bâtiments seront en R\+1 et la hauteur frontale est limitée à 9 m/);
  assert.equal(z("Na", "Hauteur"), "Non réglementée (art. 2.1.2)");
  for (const code of ["Nb", "Nc", "Ne", "Nn"]) assert.equal(z(code, "Hauteur"), hauteur("7"), code);
  assert.equal(z("Np", "Hauteur"), hauteur("3"));
  for (const code of ["Nd", "Nf"]) assert.match(z(code, "Hauteur"), /^7 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur non réglementée pour les locaux techniques et industriels des administrations publiques/, code);
  assert.match(d("Nf", "Hauteur"), /À Cagnes-sur-Mer : 3,5 m à l'égout \(art\. 2\.1\.2\)$/);
  assert.equal(z("Nlr", "Hauteur"), "3,5 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur des installations nécessaires au fonctionnement du site non réglementée (art. 2.1.2)");
  // Implantations : 5 m dans les zones Aa, Ac, Nb et Nc, non réglementées ailleurs ; l'autoroute et les cours d'eau en exception.
  const A8 = "10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement";
  for (const code of ["Aa", "Ac", "Nb", "Nc"]) {
    assert.match(z(code, "Implantation par rapport aux voies"), /^5 m au moins de la limite (?:d'|de l')emprise publique des voies ; /, code);
    assert.match(z(code, "Implantation par rapport aux limites séparatives"), /^5 m au moins des limites séparatives/, code);
  }
  for (const code of sauf("Aa", "Ac", "Nb", "Nc")) {
    assert.match(z(code, "Implantation par rapport aux voies"), /^Non réglementée/, code);
    assert.match(z(code, "Implantation par rapport aux limites séparatives"), /^Non réglementée/, code);
  }
  assert.equal(z("Nf", "Implantation par rapport aux voies"), "Non réglementée (art. 2.1.3.1)");
  for (const code of sauf("Nf")) {
    assert.ok(z(code, "Implantation par rapport aux voies").includes(A8), code);
    assert.match(z(code, "Implantation par rapport aux voies"), /recul de 5 m de l'axe et de 3 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue/, code);
  }
  for (const code of ["Na", "Nn"]) assert.match(d(code, "Implantation par rapport aux voies"), /À Cagnes-sur-Mer : recul de 10 m au moins des berges de la Cagne/, code);
  assert.match(d("Nlr", "Implantation par rapport aux voies"), /À Cagnes-sur-Mer : recul de 50 m au moins de la limite de l'emprise publique de l'autoroute A8 .* les constructions destinées au stationnement pourront s'implanter à l'alignement, le texte ne disant pas si le recul de 10 m de l'exception de la zone leur reste applicable/);
  // Piscines : 3 m des voies et des limites séparatives là où l'article le dit.
  for (const code of ["Ac", "Nb", "Nc", "Nd", "Ne"]) assert.match(z(code, "Implantation par rapport aux voies"), /piscines à 3 m au moins(?: de la limite des emprises publiques des voies)?, comptés depuis le bassin/, code);
  for (const code of ["Ac", "Nb", "Nc", "Nd", "Ne", "Nf"]) assert.match(z(code, "Implantation par rapport aux limites séparatives"), /piscines à 3 m au moins, comptés depuis le bassin/, code);
  for (const code of ["Aa", "Na", "Nlr", "Nn", "Np"]) assert.doesNotMatch(JSON.stringify(sansCagnes.zones[code].dispositions), /piscines/, code);
  assert.match(d("Ac", "Implantation par rapport aux limites séparatives"), /À Cagnes-sur-Mer : seules les extensions et les constructions annexes seront admises, ainsi que les constructions de 3,50 m de hauteur au plus dont le linéaire est inférieur à 12 m ; elles devront s'implanter en limite ou à 3 m au moins, le texte ne disant pas si cette restriction, placée à l'article des limites séparatives, vaut au-delà des abords des limites ; le long d'un cours d'eau, zone non aedificandi de 5 m depuis le haut des berges ; le long d'un canal, fossé ou vallon, zone non aedificandi de 5 m depuis l'axe/);
  // Aspect extérieur : les plafonds de clôture ne valent pas pour les équipements collectifs ; 2,50 m en Nlr.
  for (const code of sauf("Nlr", "Np")) assert.match(z(code, "Aspect extérieur"), /soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, /i, code);
  assert.match(z("Nlr", "Aspect extérieur"), /clôtures de 2,50 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, /);
  assert.doesNotMatch(z("Np", "Aspect extérieur"), /clôtures de|soutènements/);
  // Espaces verts : serres en zone agricole, pleine terre en Nb, rien ailleurs hors la spécificité de Cagnes-sur-Mer.
  for (const code of ["Aa", "Ac"]) assert.match(z(code, "Espaces verts et abords"), /^Dans les zones 1, 2 et 3 de la trame verte et bleue, serres agricoles bordées d'une bande végétalisée de 2 m/, code);
  assert.match(z("Nb", "Espaces verts et abords"), /^Dans les espaces de la trame verte et bleue, 80 % des espaces verts en pleine terre/);
  for (const code of sauf("Aa", "Ac", "Nb")) assert.equal(z(code, "Espaces verts et abords"), undefined, code);
  for (const code of sauf("Aa", "Nc")) assert.match(d(code, "Espaces verts et abords"), /À Cagnes-sur-Mer : secteurs du plan de zonage où le permis peut être subordonné à la démolition/, code);
  // Les règles de Cagnes-sur-Mer ne valent pas ailleurs.
  assert.ok(!JSON.stringify(sansCagnes).includes("Cagnes-sur-Mer :"));
  // Obligations que plusieurs zones partagent : écrites à l'identique, pour être réunies dans la note.
  const partagees = (re) => ZONES_PLUM.filter((c) => fiche.zones[c].obligations.some((x) => re.test(x)));
  assert.equal(new Set(ZONES_PLUM.flatMap((c) => fiche.zones[c].obligations.filter((x) => /référentiel BDM/.test(x)))).size, 1);
  // Le référentiel BDM est une spécificité de Cagnes-sur-Mer des zones urbaines : ni 2AU, ni les zones A et N ne la portent.
  assert.deepEqual(partagees(/référentiel BDM/), ZONES_PLUM.filter((c) => /^U/.test(c)));
  assert.deepEqual(partagees(/eaux pluviales/), ZONES_PLUM);
  assert.equal(new Set(ZONES_PLUM.flatMap((c) => fiche.zones[c].obligations.filter((x) => /eaux pluviales/.test(x)))).size, 1);
});

test("reglement_plum_obligations_cagnes_coherentes", () => {
  // Dans la note, l'obligation de la zone et celle de la commune se suivent : une obligation chiffrée de zone sur un
  // article que Cagnes-sur-Mer règle aussi dans ses obligations réserve la spécificité locale. Une obligation de
  // Cagnes-sur-Mer qui s'ajoute à celle de la zone (« En plus de … ») ne la remplace pas : pas de réserve alors.
  for (const [code, z] of Object.entries(REGLEMENT_PLUM.zones)) {
    const k = z.communes["06027"];
    if (!k) continue;
    for (const art of ["2.1.2", "2.1.3.2"]) {
      const re = new RegExp(`\\(art\\. ${art.replace(/\./g, "\\.")}\\)$`);
      if (!k.obligations.some((o) => re.test(o) && !/^En plus /.test(o))) continue;
      for (const o of z.obligations.filter((x) => re.test(x) && /\d+ m\b/.test(x))) assert.match(o, /spécificité locale/, `${code} : ${o}`);
    }
  }
  const o = (code) => ficheZonesPlum([code], [CAGNES]).fiche.zones[code].obligations.join("\n");
  assert.match(o("UDh"), /^La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage \(art\. 2\.1\.2\)$/m);
  assert.match(o("UDh"), /^La hauteur des constructions ne dépassera pas 12 m à l'égout \(art\. 2\.1\.2\)$/m);
  // UFb4, UFb7 et UFc1 : la hauteur frontale de Cagnes-sur-Mer s'ajoute aux 7 m à l'égout (« En outre » dans le texte).
  for (const code of ["UFb4", "UFb7", "UFc1"]) {
    assert.match(o(code), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage \(art\. 2\.1\.2\)$/m, code);
    assert.match(o(code), /^En plus de la hauteur à l'égout, la hauteur frontale des constructions ne dépassera pas 9 m, R\+1, soit deux niveaux \(art\. 2\.1\.2\)$/m, code);
  }
  // Tome 2 : obligations de zone et de Cagnes-sur-Mer qui se suivent dans la note.
  assert.match(o("UEd"), /^50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, sauf spécificité locale ; 60 % de ces espaces verts seront en pleine terre \(art\. 2\.4\)$/m);
  assert.match(o("UEd"), /^15 % au moins du terrain sera aménagé en espaces verts \(art\. 2\.4\)$/m);
  assert.match(o("ULd"), /^La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale \(art\. 2\.1\.2\)$/m);
  assert.match(o("ULd"), /^Les équipements d'intérêt collectif et services publics en lien avec la brigade mobile de gendarmerie ne dépasseront pas 12 m à l'égout \(art\. 2\.1\.2\)$/m);
  assert.match(o("ULd"), /à 50 m au moins de celle de l'autoroute A8, sauf exception prévue par l'article ou spécificité locale \(art\. 2\.1\.3\.1\)$/m);
  assert.match(o("UFb4"), /^Les constructions se tiendront à 10 m au moins de la limite du domaine public autoroutier concédé de l'A8 \(art\. 2\.1\.3\.1\)$/m);
  for (const [code, m] of [["UEd", 5], ["UEq", 5], ["UFb4", 5], ["UFb7", 5], ["UFc1", 5], ["UFb2", 4], ["UEp", 4], ["ULd", 5], ["UMd", 5]])
    assert.match(o(code), new RegExp(`^Les constructions s'implanteront à ${m} m au moins des limites séparatives`, "m"), code);
  for (const code of ["UFb4", "UFb7"])
    assert.match(o(code), /^Seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire pourront être implantées en limite séparative ; si ces conditions ne sont pas respectées, un recul de 3 m au moins sera obligatoire \(art\. 2\.1\.3\.2\)$/m, code);
  for (const [code, part] of [["UFb4", 50], ["UFb7", 60], ["UFc1", 70]])
    assert.match(o(code), new RegExp(`^${part} % au moins du terrain sera aménagé en espaces verts de pleine terre \\(art\\. 2\\.4\\)$`, "m"), code);
  // Tome 4 : les obligations sont les seuils de gabarit et d'implantation ; ni plafond de l'article 2.2, ni piscines.
  const A_N = ["Aa", "Ac", "Na", "Nb", "Nc", "Nd", "Ne", "Nf", "Nlr", "Nn", "Np"];
  for (const code of A_N) {
    assert.doesNotMatch(o(code), /\(art\. 2\.2[^)]*\)$|piscines/m, code);
    if (code !== "Nf") assert.match(o(code), /^Toute construction se tiendra à 5 m de l'axe et à 3 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue \(art\. 2\.1\.3\.1\)$/m, code);
  }
  assert.match(o("Aa"), /^L'emprise au sol des constructions ne dépassera pas 8 % \(art\. 2\.1\.1\)$/m);
  assert.match(o("Aa"), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, et celle des annexes 3 m, sauf hauteur précisée au plan de zonage \(art\. 2\.1\.2\)$/m);
  assert.match(o("Ac"), /^L'emprise au sol des constructions, hors serres agricoles, ne dépassera pas 10 %, sauf emprise précisée au plan de zonage ou spécificité locale \(art\. 2\.1\.1\)$/m);
  // Ac, emprise : la phrase de Cagnes-sur-Mer suit celle de la zone, elle garde donc les serres et le plan de zonage.
  assert.match(o("Ac"), /^L'emprise au sol des constructions, hors serres agricoles, ne dépassera pas 15 %, sauf emprise précisée au plan de zonage \(art\. 2\.1\.1\)$/m);
  // Ac, limites séparatives : « Seules … seront admises » ne se lit pas comme la liste des constructions permises en zone Ac.
  assert.match(o("Ac"), /^Les extensions, les constructions annexes et les constructions de 3,50 m de hauteur au plus dont le linéaire est inférieur à 12 m s'implanteront en limite séparative ou à 3 m au moins ; le texte les dit seules admises, sans préciser si cela vaut au-delà des abords des limites \(art\. 2\.1\.3\.2\)$/m);
  assert.doesNotMatch(o("Ac"), /^Seules les extensions/m);
  assert.match(o("Ac"), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, et celle des annexes 3 m, sauf hauteur précisée au plan de zonage ou spécificité locale \(art\. 2\.1\.2\)$/m);
  assert.match(o("Ac"), /^En plus de la hauteur à l'égout, les bâtiments seront en R\+1 et leur hauteur frontale ne dépassera pas 9 m \(art\. 2\.1\.2\)$/m);
  assert.match(o("Ac"), /^Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale \(art\. 2\.1\.3\.2\)$/m);
  assert.match(o("Nb"), /^Les annexes aux habitations ne dépasseront pas 15 m² de surface de plancher/m);
  assert.match(o("Nb"), /^Les extensions mesurées des constructions destinées à l'habitation ne dépasseront pas 30 % .* et 75 m² supplémentaires, la surface de plancher finale, extension comprise, ne dépassant pas 250 m² \(art\. 1\.2\.4\)$/m);
  assert.match(o("Nf"), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale, et hors locaux techniques et industriels des administrations publiques et assimilées \(art\. 2\.1\.2\)$/m);
  assert.match(o("Nf"), /^La hauteur des constructions ne dépassera pas 3,5 m à l'égout, sauf hauteur précisée au plan de zonage, et hors locaux techniques et industriels des administrations publiques et assimilées \(art\. 2\.1\.2\)$/m);
  // L'exception de 10 m le long de l'autoroute A8 et de ses bretelles vaut dans toute zone qui la porte, Nlr comprise :
  // les 50 m de Cagnes-sur-Mer s'y ajoutent, et le texte ne dit pas ce qu'il advient du stationnement « à l'alignement ».
  const A8 = /^Les constructions se tiendront à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement \(art\. 2\.1\.3\.1\)$/m;
  for (const code of A_N) (code === "Nf" ? assert.doesNotMatch : assert.match)(o(code), A8, code);
  assert.match(o("Nlr"), /^Les constructions se tiendront à 50 m au moins de la limite de l'emprise publique de l'autoroute A8 ; celles destinées au stationnement pourront s'implanter à l'alignement, le texte ne disant pas si le recul de 10 m de la zone leur reste applicable \(art\. 2\.1\.3\.1\)$/m);
  // Seuils de gabarit et d'implantation de chaque zone.
  for (const code of ["Aa", "Ac", "Nb", "Nc"]) {
    assert.match(o(code), /^Les constructions s'implanteront à 5 m au moins de la limite (?:d'|de l')emprise publique des voies \(art\. 2\.1\.3\.1\)$/m, code);
    assert.match(o(code), /^Les constructions s'implanteront à 5 m au moins des limites séparatives(?:, sauf spécificité locale)? \(art\. 2\.1\.3\.2\)$/m, code);
  }
  for (const code of ["Nb", "Nc", "Ne", "Nn"]) assert.match(o(code), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage \(art\. 2\.1\.2\)$/m, code);
  assert.match(o("Nd"), /^La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage et hors locaux techniques et industriels des administrations publiques \(art\. 2\.1\.2\)$/m);
  assert.match(o("Nlr"), /^La hauteur des constructions ne dépassera pas 3,5 m à l'égout, sauf hauteur précisée au plan de zonage et hors installations nécessaires au fonctionnement du site \(art\. 2\.1\.2\)$/m);
  assert.doesNotMatch(o("Na"), /hauteur|emprise au sol/i);
  assert.match(o("Nb"), /^Dans les espaces de la trame verte et bleue, 80 % des espaces verts seront en pleine terre \(art\. 2\.4\)$/m);
  for (const code of ["Aa", "Ac"]) assert.match(o(code), /^Dans les zones 1, 2 et 3 de la trame verte et bleue, les serres agricoles seront bordées d'une bande végétalisée de 2 m \(art\. 2\.4\)$/m, code);
  for (const code of ["Na", "Nn"]) assert.match(o(code), /^Les constructions se tiendront à 10 m au moins des berges de la Cagne \(art\. 2\.1\.3\.1\)$/m, code);
  assert.match(o("Np"), /^La hauteur des constructions ne dépassera pas 3 m à l'égout, sauf hauteur précisée au plan de zonage \(art\. 2\.1\.2\)$/m);
  // UCf : le recul de 22 m de l'axe de la pénétrante et la marge de 30 m entre les deux ronds-points vont ensemble.
  assert.match(o("UCf"), /22 m au moins de l'axe de la pénétrante Cagnes-Vence, et à 30 m au moins de cet axe entre le rond-point du Drakkar et celui des gendarmes d'Ouvéa/);
});

test("reglement_plum_zones_et_communes", () => {
  // Zones sans fiche écartées ; l'ordre des codes demandés est gardé.
  const { fiche, codes, sansSpecificites } = ficheZonesPlum(["UBe", "UXa", "UPh"], [CAGNES]);
  assert.deepEqual(codes, ["UBe", "UPh"]);
  assert.deepEqual(Object.keys(fiche.zones), ["UBe", "UPh"]);
  assert.deepEqual(sansSpecificites, []);
  assert.equal(ficheZonesPlum(["UXa"], [CAGNES]).fiche, null);
  // Spécificités locales : à la suite de la règle de la sous-zone, sous le nom de la commune.
  const hauteur = fiche.zones.UPh.dispositions.Hauteur;
  assert.match(hauteur, /^15 m au plus, sauf hauteur portée au plan de zonage \(art\. 2\.1\.2\)\. À Cagnes-sur-Mer : 30 m admis sur 10 % au plus de l'emprise de la zone/);
  // Ailleurs : la règle de la sous-zone seule, et la commune est dite sans spécificités reprises.
  const ailleurs = ficheZonesPlum(["UPh"], [ILONSE]);
  assert.equal(ailleurs.fiche.zones.UPh.dispositions.Hauteur, "15 m au plus, sauf hauteur portée au plan de zonage (art. 2.1.2)");
  assert.deepEqual(ailleurs.sansSpecificites, ["Ilonse"]);
  assert.ok(!JSON.stringify(ailleurs.fiche).includes("Cagnes-sur-Mer : 30 m"));
  // Deux communes dont une connue : ses spécificités sont nommées, l'autre est signalée.
  assert.deepEqual(ficheZonesPlum(["UPh"], [ILONSE, CAGNES]).sansSpecificites, ["Ilonse"]);
  // Commune saisie à la main : sans code INSEE, elle est reconnue à son nom, quelle qu'en soit la graphie.
  for (const nom of ["Cagnes-sur-Mer", "cagnes sur mer"]) {
    const saisie = ficheZonesPlum(["UPh"], [{ code: "", nom }]);
    assert.deepEqual(saisie.sansSpecificites, [], nom);
    assert.match(saisie.fiche.zones.UPh.dispositions.Hauteur, /À Cagnes-sur-Mer : 30 m admis/, nom);
  }
  // Communes inconnues : aucune spécificité affirmée.
  const inconnues = ficheZonesPlum(["UBe"], []);
  assert.equal(inconnues.sansSpecificites, null);
  assert.ok(!JSON.stringify(inconnues.fiche).includes("Cagnes"));
  // Obligations : celles de la sous-zone, puis celles de la commune.
  assert.ok(fiche.zones.UBe.obligations.length > ficheZonesPlum(["UBe"], [NICE]).fiche.zones.UBe.obligations.length);
});

test("reglement_plum_fidele", () => {
  const { fiche } = ficheZonesPlum(["UPh", "UBe"], [CAGNES]);
  const d = (zone, sujet) => fiche.zones[zone].dispositions[sujet];
  const o = (zone) => fiche.zones[zone].obligations.join("\n");
  // UPh (tome 3, pages 109 à 119).
  assert.match(d("UPh", "Destinations interdites"), /entrepôts.*industries.*garages collectifs.*\(art\. 1\.1\)\. À Cagnes-sur-Mer : les garages collectifs ne sont pas interdits \(art\. 1\.1\.3\)$/);
  assert.match(d("UPh", "Destinations admises sous conditions"), /orientations d'aménagement et de programmation.*\(art\. 1\.2\)/);
  assert.match(d("UPh", "Emprise au sol"), /^Non réglementée \(art\. 2\.1\.1\)$/);
  assert.match(d("UPh", "Hauteur"), /un niveau de plus, de 3 m à l'égout, limité à 30 % de la surface de plancher du niveau inférieur/);
  assert.match(d("UPh", "Implantation par rapport aux voies"), /10 m au moins de la limite du domaine public autoroutier concédé/);
  assert.match(d("UPh", "Implantation par rapport aux voies"), /saillies de 1 m à 3,5 m du sol de l'espace public, de 2 m à 5 m du sol/);
  assert.match(d("UPh", "Implantation par rapport aux limites séparatives"), /^Implantation admise jusqu'en limite séparative \(art\. 2\.1\.3\.2\)/);
  assert.match(d("UPh", "Stationnement"), /à l'échelle de la ZAC/);
  assert.match(d("UPh", "Performance énergétique"), /plus de 500 m² de surface de plancher : référentiel BDM, niveau argent au moins \(art\. 2\.3\)$/);
  assert.match(d("UPh", "Mixité sociale et fonctionnelle"), /À Cagnes-sur-Mer : le pourcentage porte sur le nombre de logements/);
  // UBe (tome 1, pages 159 à 171).
  assert.match(d("UBe", "Destinations interdites"), /commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs/);
  assert.match(d("UBe", "Destinations admises sous conditions"), /commerces de détail de 300 m² de surface de plancher au plus/i);
  assert.match(d("UBe", "Hauteur"), /^15 m à l'égout ; faîtage et hauteur frontale non réglementés \(art\. 2\.1\.2\)\. À Cagnes-sur-Mer : bâtiments en R\+4/);
  assert.match(d("UBe", "Hauteur"), /attiques admis au-delà, de 3,50 m au plus sur 30 % de la surface de plancher du niveau inférieur/);
  assert.match(d("UBe", "Hauteur"), /25 m à l'égout pour les services publics liés à l'activité ferroviaire/);
  assert.match(d("UBe", "Implantation par rapport aux voies"), /^À l'alignement des voies ou de la limite de l'emprise publique/);
  assert.match(d("UBe", "Implantation par rapport aux voies"), /1 m \(espace public de moins de 6 m\), 1,50 m \(de 6 à 12 m\), 2 m \(plus de 12 m\)/);
  assert.match(d("UBe", "Implantation par rapport aux limites séparatives"), /^En limite séparative ou à 5 m au moins/);
  assert.match(d("UBe", "Espaces verts et abords"), /10 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre/, "le règlement dit « augmenté de 5 % », sans donner le total");
  assert.match(d("UBe", "Mixité sociale et fonctionnelle"), /400 m² ou plus : 40 % au plus de T1 et T2, dont 10 % au plus de T1/);
  assert.match(d("UBe", "Mixité sociale et fonctionnelle"), /4,00 à 5,50 m le long des avenues commerçantes structurantes, de 3,50 m au moins le long des autres axes/);
  // Dispositions générales du règlement, communes à toutes les zones.
  const g = fiche.familles.g.dispositions;
  assert.equal(fiche.familles.g.libelle, "toutes zones");
  // La norme dépend du secteur de desserte, que la note ne connaît pas : les quatre secteurs sont donnés.
  assert.match(g.Stationnement, /dans le corridor de transports en commun : 1 place pour 80 m² de surface de plancher et une par logement au moins, logement social : 1 place pour 2 logements ; en secteur d'intérêt métropolitain : 1 place pour 60 m², logement social : 1 place pour 2 logements ; en secteur intermédiaire : 1,2 place par logement, logement social : 1 place par logement ; hors corridor : 1 place pour 80 m² de surface de plancher plus 1 place par logement, logement social : 1 place par logement \(dispositions générales, art\. 15\.1\)$/);
  assert.match(g["Équipements d'intérêt collectif et services publics"], /articles 2\.1\.1, 2\.1\.3 et 2\.4.*\(dispositions générales, art\. 13\)$/);
  // Obligations : au futur, avec leur article ; celles que les deux zones partagent sont écrites à l'identique.
  assert.match(o("UPh"), /La hauteur des constructions ne dépassera pas 15 m, sauf hauteur portée au plan de zonage ou admise par une spécificité locale \(art\. 2\.1\.2\)/);
  assert.match(o("UBe"), /Les constructions s'implanteront à l'alignement des voies ou de la limite de l'emprise publique, sauf exception prévue par l'article \(art\. 2\.1\.3\.1\)/);
  assert.match(o("UBe"), /10 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre \(art\. 2\.4\)/);
  const communes = fiche.zones.UPh.obligations.filter((x) => fiche.zones.UBe.obligations.includes(x));
  assert.ok(communes.some((x) => /orientations d'aménagement et de programmation/.test(x)));
  assert.ok(communes.some((x) => /10 m au moins de la limite du domaine public autoroutier concédé/.test(x)));
  assert.ok(communes.some((x) => /référentiel BDM/.test(x)));
});

test("reglement_plum_parties", () => {
  // Chaque règle garde ses parties : la règle de la sous-zone (lieu null), puis celle de chaque commune de l'étude.
  const { fiche } = ficheZonesPlum(["UPh", "UBe"], [CAGNES]);
  const [zone, locale, ...reste] = fiche.zones.UPh.parties.Hauteur;
  assert.deepEqual(zone, { lieu: null, texte: "15 m au plus, sauf hauteur portée au plan de zonage (art. 2.1.2)" });
  assert.equal(locale.lieu, "Cagnes-sur-Mer");
  assert.match(locale.texte, /^30 m admis sur 10 % au plus de l'emprise de la zone ; .*\(art\. 2\.1\.2\)$/);
  assert.equal(reste.length, 0);
  // Sujet que seule la commune règle : une partie ; sujet sans règle propre à la zone : absent.
  assert.deepEqual(fiche.zones.UPh.parties["Performance énergétique"].map((p) => p.lieu), ["Cagnes-sur-Mer"]);
  assert.equal(fiche.zones.UPh.parties["Équipements d'intérêt collectif et services publics"], undefined);
  // Mêmes sujets que les dispositions réunies, dont le texte reste celui des parties mises bout à bout.
  for (const code of ["UPh", "UBe"]) {
    const z = fiche.zones[code];
    assert.deepEqual(Object.keys(z.parties), Object.keys(z.dispositions));
    for (const [s, parties] of Object.entries(z.parties)) assert.equal(parties.map((p) => (p.lieu ? `À ${p.lieu} : ${p.texte}` : p.texte)).join(". "), z.dispositions[s], `${code} ${s}`);
  }
  // Autre commune : la règle de la sous-zone seule.
  assert.deepEqual(ficheZonesPlum(["UPh"], [NICE]).fiche.zones.UPh.parties.Hauteur, [zone]);
});

// Contradictions du règlement non tranchées (document des passages ambigus) : signalées en obligation,
// à confirmer auprès de la Métropole ; celles d'une commune seulement quand la commune est touchée.
test("reglement_plum_contradictions", () => {
  const obligations = (code, communes = []) => ficheZonesPlum([code], communes).fiche.zones[code].obligations;
  const signalee = (o) => /^Règlement contradictoire .* : règle à confirmer auprès de la Métropole avant le dépôt \(art\./.test(o);
  for (const code of ["UBb", "UFb9", "UFc6", "UTe", "Nm", "UZb1", "UZe"]) assert.equal(obligations(code).filter(signalee).length, 1, code);
  assert.match(obligations("UFc6").find(signalee), /0,80 m .* 0,50 m/);
  const COLOMARS = { code: "06046", nom: "Colomars" };
  assert.equal(obligations("UFa4").filter(signalee).length, 0, "Colomars non touchée");
  assert.equal(obligations("UFa4", [COLOMARS]).filter(signalee).length, 1);
  assert.equal(obligations("UFa4", [COLOMARS, CAGNES]).filter((o) => /^À Colomars : règlement contradictoire/.test(o)).length, 1, "préfixe de commune");
  for (const code of ["UPi", "UPk"]) assert.equal(obligations(code, [{ code: "06033", nom: "Carros" }]).filter(signalee).length, 1, code);
  assert.equal(obligations("UEa", [{ code: "06159", nom: "Villefranche-sur-Mer" }]).filter(signalee).length, 1);
  assert.equal(obligations("UBa").filter(signalee).length, 0, "zone sans contradiction");
  for (const communes of [[CAGNES], [NICE], []]) assert.deepEqual(problemesFiche(ficheZonesPlum(TOUTES_ZONES, communes).fiche), []);
});
