import test from "node:test";
import assert from "node:assert/strict";
import {
  nouvelleEtude, surfaceAnneaux, seRecoupe, basculerParcelle, codesCommunes, contenanceTotale,
  versFichier, depuisFichier, nomFichierEtude,
  creerStockEtudes, CLE_REGLAGES, reglagesMemorises, memoriserReglages,
  anneauHoraire, etendueAnneaux, resumeEmprise, normaliserEtude, detailEtude, completerCommunes, communesDepuisTexte, texteCommunes,
  libelleEmprise, changerModeEmprise, lectureReprise, contoursEditables, milieux, appliquerContour, fermerTrace, retirerAnneau, chevauche, plusProche, dansAnneaux,
} from "../etude.js";
import { supportMemoire } from "../stock.js";

test("stock_etudes", async () => {
  const stock = creerStockEtudes(supportMemoire());
  const e = (id, modifiee) => ({ ...nouvelleEtude({ id, maintenant: "2026-12-01T00:00:00.000Z" }), modifiee });
  await stock.enregistrer(e("a", "2026-12-02T00:00:00.000Z"));
  await stock.enregistrer(e("b", "2026-12-04T00:00:00.000Z"));
  await stock.enregistrer(e("c", "2026-12-03T00:00:00.000Z"));
  assert.deepEqual((await stock.lister()).map(x => x.id), ["b", "c", "a"]);
  await stock.enregistrer({ ...e("a", "2026-12-05T00:00:00.000Z"), nom: "Villa" });
  const liste = await stock.lister();
  assert.deepEqual(liste.map(x => x.id), ["a", "b", "c"]);
  assert.equal(liste[0].nom, "Villa");
  assert.equal((await stock.supprimer("b")).id, "b");
  assert.equal(await stock.supprimer("b"), null);
  assert.deepEqual((await stock.lister()).map(x => x.id), ["a", "c"]);
});

test("reglages_architecte", () => {
  const vides = { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" };
  const valeurs = new Map();
  const stockage = { getItem: k => valeurs.get(k) ?? null, setItem: (k, v) => valeurs.set(k, v) };
  assert.equal(CLE_REGLAGES, "carto-projets.architecte");
  assert.deepEqual(reglagesMemorises(stockage), vides);
  const r = { ...vides, nom: "A. Dupont", courriel: "a@exemple.fr" };
  assert.equal(memoriserReglages(stockage, r), true);
  assert.deepEqual(reglagesMemorises(stockage), r);
  valeurs.set(CLE_REGLAGES, "{");
  assert.deepEqual(reglagesMemorises(stockage), vides);
  const refuse = { getItem: () => { throw new Error("refusé"); }, setItem: () => { throw new Error("refusé"); } };
  assert.deepEqual(reglagesMemorises(refuse), vides);
  assert.equal(memoriserReglages(refuse, r), false);
  valeurs.set(CLE_REGLAGES, JSON.stringify({ ...vides, logo: "https://exemple.fr/pixel.png" }));
  assert.equal(reglagesMemorises(stockage).logo, "", "logo distant refusé");
  valeurs.set(CLE_REGLAGES, JSON.stringify({ ...vides, logo: "data:image/png;base64,AAAA" }));
  assert.equal(reglagesMemorises(stockage).logo, "data:image/png;base64,AAAA");
});

test("etude_modele", () => {
  const e = nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" });
  assert.deepEqual([e.nom, e.mode, e.emprise, e.parcelles, e.dossier, e.creee, e.modifiee], ["Nouvelle étude", "dessin", [], [], null, "2026-12-06T10:00:00.000Z", "2026-12-06T10:00:00.000Z"]);
  const p1 = { ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux: [] };
  const p2 = { ident: "060149AB0012", section: "AB", numero: 12, commune: "06149", contenance: 1000, anneaux: [] };
  let ps = basculerParcelle([], p1); ps = basculerParcelle(ps, p2);
  assert.deepEqual(ps.map(p => p.ident), ["060088KX0135", "060149AB0012"]);
  assert.deepEqual(codesCommunes(ps), ["06088", "06149"]);
  assert.equal(contenanceTotale(ps), 1366);
  assert.deepEqual(basculerParcelle(ps, { ...p1 }).map(p => p.ident), ["060149AB0012"]);
});

test("etude_geometrie", () => {
  const carre = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
  const trou = [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]];
  assert.equal(surfaceAnneaux([carre]), 100);
  assert.equal(surfaceAnneaux([carre, trou]), 64);
  assert.equal(seRecoupe([[0, 0], [10, 0], [10, 10], [0, 10]]), false);
  assert.equal(seRecoupe([[0, 0], [10, 10], [10, 0], [0, 10]]), true, "nœud papillon");
  assert.equal(seRecoupe([[0, 0], [10, 0], [5, 5]]), false);
});

test("etude_fichier", () => {
  const e = { ...nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" }), nom: "Villa : Martin/2", emprise: [[[0, 0], [0, 1], [1, 1], [0, 0]]] };
  const r = { nom: "A. Dupont", agence: "", adresse: "", telephone: "", courriel: "", logo: "" };
  const lu = depuisFichier(versFichier(e, r));
  assert.deepEqual(lu, { etude: e, reglages: r });
  assert.equal(nomFichierEtude(e), "Villa - Martin-2.etude.json");
  assert.equal(nomFichierEtude({ nom: "  " }), "etude.etude.json");
  assert.throws(() => depuisFichier("{"), /illisible/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "autre", format: 1 })), /pas une étude/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 2, etude: e })), /plus récente/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 1, etude: { ...e, emprise: [[["a", 1]]] } })), /illisible/);
});

test("anneau_horaire", () => {
  assert.deepEqual(anneauHoraire([[0, 0], [10, 0], [10, 10], [0, 10]]), [[0, 10], [10, 10], [10, 0], [0, 0], [0, 10]]);
  assert.deepEqual(anneauHoraire([[0, 0], [0, 10], [10, 10], [10, 0]]), [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]);
});

test("resume_emprise", () => {
  const base = nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" });
  const la51 = { ident: "a", section: "LA", numero: 51, commune: "06088", contenance: 745, anneaux: [] };
  const la52 = { ident: "b", section: "LA", numero: 52, commune: "06088", contenance: 747, anneaux: [] };
  assert.match(resumeEmprise({ ...base, mode: "parcelles", parcelles: [la51, la52] }, false), /^LA 51, LA 52 · 1\s492 m²$/u);
  assert.equal(resumeEmprise({ ...base, emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]], parcelles: [la51] }, false), "100 m² · LA 51");
  const douze = Array.from({ length: 12 }, (_, i) => ({ ...la51, ident: `p${i}`, numero: i + 1, contenance: 0 }));
  assert.equal(resumeEmprise({ ...base, mode: "parcelles", parcelles: douze }, false), "LA 1, LA 2, LA 3, LA 4, LA 5, LA 6, LA 7, LA 8 et 4 autres · 0 m²");
  assert.equal(resumeEmprise(base, false), "Pas d'emprise");
  assert.equal(resumeEmprise(base, true), "Touchez la carte pour poser les sommets");
  assert.equal(resumeEmprise({ ...base, mode: "parcelles" }, true), "Touchez les parcelles de l'emprise");
  assert.equal(resumeEmprise({ ...base, sommets: [[0, 0]] }, true), "1 sommet posé");
  assert.equal(resumeEmprise({ ...base, sommets: [[0, 0], [1, 1]] }, true), "2 sommets posés");
  assert.equal(resumeEmprise({ ...base, sommets: [[0, 0], [1, 1], [2, 0]] }, true), "3 sommets · touchez le premier pour fermer");
  assert.equal(resumeEmprise({ ...base, sommets: [[0, 0], [1, 1], [2, 0], [2, 2]] }, false), "4 sommets posés, polygone non fermé");
  // Emprise dessinée, en modification : le nombre de sommets s'ajoute à la surface, puis comment en ajouter un.
  assert.equal(resumeEmprise({ ...base, emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] }, true), "100 m² · 4 sommets · touchez ailleurs pour un autre polygone");
  assert.equal(resumeEmprise({ ...base, emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] }, false), "100 m²");
  // Plusieurs polygones : leur nombre ; surface totale.
  const deux = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]], [[20, 0], [20, 10], [30, 10], [30, 0], [20, 0]]];
  assert.equal(resumeEmprise({ ...base, emprise: deux }, false), "200 m² · 2 polygones");
  assert.equal(resumeEmprise({ ...base, emprise: deux, parcelles: [la51] }, true), "200 m² · 2 polygones · 8 sommets · LA 51 · touchez ailleurs pour un autre polygone");
  // Un polygone de plus en cours de tracé : la surface fermée, puis le tracé.
  assert.equal(resumeEmprise({ ...base, emprise: deux, sommets: [[40, 0], [41, 1]] }, true), "200 m² · 2 sommets posés");
  assert.equal(resumeEmprise({ ...base, emprise: deux, sommets: [[40, 0], [41, 1], [42, 0]] }, true), "200 m² · 3 sommets · touchez le premier pour fermer");
  assert.equal(resumeEmprise({ ...base, emprise: deux, sommets: [[40, 0], [41, 1]] }, false), "200 m² · 2 sommets posés, polygone non fermé");
});

test("libelles_emprise", () => {
  const base = nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" });
  const carre = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]];
  const la51 = { ident: "a", section: "LA", numero: 51, commune: "06088", contenance: 745, anneaux: carre };
  // Le bouton dit ce qu'il fait : dessiner ou choisir tant qu'il n'y a pas d'emprise, modifier ensuite.
  assert.equal(libelleEmprise(base, false), "Dessiner l'emprise");
  assert.equal(libelleEmprise({ ...base, sommets: [[0, 0], [1, 1]] }, false), "Dessiner l'emprise", "tracé commencé, non fermé");
  assert.equal(libelleEmprise({ ...base, mode: "parcelles" }, false), "Choisir les parcelles");
  assert.equal(libelleEmprise({ ...base, emprise: carre }, false), "Modifier l'emprise");
  assert.equal(libelleEmprise({ ...base, mode: "parcelles", emprise: carre, parcelles: [la51] }, false), "Modifier l'emprise");
  for (const e of [base, { ...base, mode: "parcelles" }, { ...base, emprise: carre }]) assert.equal(libelleEmprise(e, true), "Terminer");
});

test("mode_emprise_garde", () => {
  const base = nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" });
  const carre = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]];
  const la51 = { ident: "a", section: "LA", numero: 51, commune: "06088", contenance: 745, anneaux: carre };
  const coupee = { ...la51, ident: "c" };
  const dessinee = { ...base, emprise: carre, parcelles: [coupee] };
  // Passer à l'autre méthode met de côté l'emprise de la première, sans la perdre.
  const versParcelles = changerModeEmprise(dessinee, "parcelles", {});
  assert.deepEqual(versParcelles.etat, { mode: "parcelles", emprise: [], sommets: [], parcelles: [] });
  const choisie = { ...dessinee, ...versParcelles.etat, emprise: [[[5, 5], [5, 6], [6, 6], [5, 5]]], parcelles: [la51] };
  const retour = changerModeEmprise(choisie, "dessin", versParcelles.reserve);
  assert.equal(retour.etat.mode, "dessin");
  assert.equal(retour.etat.emprise, carre, "le dessin revient tel quel");
  assert.deepEqual(retour.etat.parcelles, [coupee]);
  const encore = changerModeEmprise({ ...choisie, ...retour.etat }, "parcelles", retour.reserve);
  assert.deepEqual(encore.etat.parcelles, [la51], "les parcelles choisies reviennent aussi");
  assert.equal(encore.etat.emprise, choisie.emprise);
  // Un tracé en cours (sommets posés, polygone non fermé) est gardé de même.
  const enCours = changerModeEmprise({ ...base, sommets: [[0, 0], [1, 1]] }, "parcelles", {});
  assert.deepEqual(changerModeEmprise({ ...base, ...enCours.etat }, "dessin", enCours.reserve).etat.sommets, [[0, 0], [1, 1]]);
  // La réserve d'origine n'est pas modifiée.
  const reserve = {};
  changerModeEmprise(dessinee, "parcelles", reserve);
  assert.deepEqual(reserve, {});
});

test("lecture_reprise", () => {
  const emprise = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]];
  const matin = new Date(2026, 11, 13, 9, 0);
  const soir = new Date(2026, 11, 13, 18, 30);
  const resultat = { plum: { zones: [], prescriptions: [] }, ppri: { elements: [] }, altitude: { min: 12, max: 14 } };
  const lecture = { statut: "faite", emprise, date: matin, resultat };
  // La note reprend la lecture du jour faite sur la même emprise, toutes cartes lues.
  assert.equal(lectureReprise(lecture, emprise, soir), true);
  assert.equal(lectureReprise(lecture, emprise.map(a => [...a]), soir), false, "autre emprise");
  assert.equal(lectureReprise(lecture, emprise, new Date(2026, 11, 14, 0, 5)), false, "lue la veille : la note relit");
  assert.equal(lectureReprise({ ...lecture, resultat: { ...resultat, ppri: { erreur: true } } }, emprise, soir), false, "une carte injoignable : la note relit");
  assert.equal(lectureReprise({ ...lecture, statut: "lecture", resultat: undefined }, emprise, soir), false);
  assert.equal(lectureReprise({ ...lecture, statut: "echec", resultat: undefined }, emprise, soir), false);
  assert.equal(lectureReprise(undefined, emprise, soir), false);
});

test("communes_et_detail", () => {
  const nice = { code: "06088", nom: "Nice" };
  const slv = { code: "06123", nom: "Saint-Laurent-du-Var" };
  assert.deepEqual(completerCommunes([{ code: "", nom: "nice" }], [nice, slv]), [{ code: "", nom: "nice" }, slv]);
  assert.deepEqual(completerCommunes([nice], [nice]), [nice]);
  assert.deepEqual(communesDepuisTexte("Nice,  Saint-Laurent-du-Var , ", [nice]), [nice, { code: "", nom: "Saint-Laurent-du-Var" }]);
  assert.equal(texteCommunes([nice, slv]), "Nice, Saint-Laurent-du-Var");
  const e = nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" });
  assert.equal(detailEtude(e), "");
  assert.equal(detailEtude({ ...e, communes: [slv], dossier: "2026-12-06T10:00:00.000Z" }), "Saint-Laurent-du-Var · 12/2026");
});

test("etendue_anneaux", () => {
  assert.deepEqual(etendueAnneaux([[[0, 5], [3, 9], [7, 1], [0, 5]], [[10, 2], [11, 3], [10, 2]]]), [0, 1, 11, 9]);
  assert.equal(etendueAnneaux([]), null);
});

test("etude_incomplete", () => {
  const minimale = { id: "m", nom: "Lot", emprise: [], sommets: [], parcelles: [] };
  const fichier = (etude, format = 1) => JSON.stringify({ type: "carto-projets/etude", format, etude });
  assert.deepEqual(depuisFichier(fichier(minimale)).etude, {
    id: "m", nom: "Lot", client: "", adresse: "", communes: [], programme: "", mode: "dessin",
    emprise: [], sommets: [], parcelles: [], creee: "1970-01-01T00:00:00.000Z", modifiee: "1970-01-01T00:00:00.000Z", dossier: null,
  });
  for (const format of [null, "1", 0, -3, 1.5]) assert.throws(() => depuisFichier(fichier(minimale, format)), /illisible/, String(format));
  const bizarre = {
    ...minimale, mode: "autre", client: 3, communes: [{ code: "06088", nom: "Nice" }, "Nice", { nom: 2 }],
    parcelles: [{ ident: "x", anneaux: [] }], dossier: "pas une date",
  };
  const e = normaliserEtude(bizarre);
  assert.equal(e.mode, "dessin");
  assert.equal(e.client, "");
  assert.deepEqual(e.communes, [{ code: "06088", nom: "Nice" }]);
  assert.deepEqual(e.parcelles, [{ ident: "x", section: "", numero: "", commune: "", contenance: null, anneaux: [] }]);
  assert.equal(e.dossier, null);
  assert.equal(normaliserEtude({ ...minimale, id: 4 }), null);
  assert.equal(normaliserEtude({ ...minimale, emprise: [[["a", 1]]] }), null);
});

// --- retouche de l'emprise dessinée ---

// Polygones de l'emprise dessinée, plus le tracé en cours.
const CARRE = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
const LOIN = [[20, 0], [20, 10], [30, 10], [30, 0], [20, 0]];

test("contours_editables", () => {
  const base = nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" });
  assert.deepEqual(contoursEditables(base), [], "rien à retoucher");
  // Tracé en cours : ses sommets, ouverts.
  assert.deepEqual(contoursEditables({ ...base, sommets: [[0, 0], [5, 5]] }), [{ sommets: [[0, 0], [5, 5]], ferme: false, anneau: null }]);
  // Chaque polygone de l'emprise, sans son point de fermeture, puis le tracé en cours.
  assert.deepEqual(contoursEditables({ ...base, emprise: [CARRE, LOIN], sommets: [[40, 0]] }), [
    { sommets: CARRE.slice(0, -1), ferme: true, anneau: 0 },
    { sommets: LOIN.slice(0, -1), ferme: true, anneau: 1 },
    { sommets: [[40, 0]], ferme: false, anneau: null },
  ]);
  // Méthode Parcelles : rien à retoucher.
  assert.deepEqual(contoursEditables({ ...base, mode: "parcelles", emprise: [CARRE] }), []);
});

test("milieux_des_cotes", () => {
  const s = [[0, 0], [10, 0], [10, 10]];
  assert.deepEqual(milieux(s, false), [[5, 0], [10, 5]]);
  // Fermé : le côté qui revient au premier sommet aussi.
  assert.deepEqual(milieux(s, true), [[5, 0], [10, 5], [5, 5]]);
  assert.deepEqual(milieux([[0, 0]], false), []);
});

test("appliquer_contour", () => {
  const base = { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [CARRE, LOIN] };
  const [premier, second] = contoursEditables(base);
  // Polygone retouché : remis en sens horaire à sa place, les autres inchangés (mêmes tableaux).
  const s = [[20, 0], [30, 0], [30, 10], [20, 12]];
  const { emprise } = appliquerContour(base, second, s);
  assert.equal(emprise.length, 2);
  assert.equal(emprise[0], CARRE);
  assert.deepEqual(emprise[1], anneauHoraire(s));
  // Les points restent les mêmes objets : la sélection se retrouve après une remise en sens horaire.
  assert.ok(s.every((p) => emprise[1].includes(p)));
  assert.notEqual(appliquerContour(base, premier, premier.sommets).emprise, base.emprise, "nouveau tableau : nouvelle lecture");
  // Tracé en cours : ses sommets seuls.
  const t = [[40, 0], [45, 5]];
  assert.deepEqual(appliquerContour({ ...base, sommets: [[40, 0]] }, { sommets: [[40, 0]], ferme: false, anneau: null }, t), { sommets: t });
});

test("fermer_trace_et_retirer_anneau", () => {
  const base = { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [CARRE] };
  const trace = [[20, 0], [30, 0], [30, 10], [20, 10]];
  const ferme = fermerTrace({ ...base, sommets: trace });
  assert.deepEqual(ferme, { emprise: [CARRE, anneauHoraire(trace)], sommets: [] });
  assert.equal(ferme.emprise[0], CARRE);
  assert.deepEqual(retirerAnneau({ ...base, emprise: [CARRE, LOIN] }, 0), { emprise: [LOIN] });
  assert.deepEqual(retirerAnneau({ ...base, emprise: [CARRE, LOIN] }, 1), { emprise: [CARRE] });
});

test("chevauche", () => {
  assert.equal(chevauche(LOIN, [CARRE]), false, "polygones séparés");
  assert.equal(chevauche(LOIN, []), false);
  assert.equal(chevauche([[5, 5], [5, 15], [15, 15], [15, 5], [5, 5]], [CARRE]), true, "côtés qui se coupent");
  assert.equal(chevauche([[2, 2], [2, 4], [4, 4], [4, 2], [2, 2]], [CARRE]), true, "dedans");
  assert.equal(chevauche(CARRE, [[[2, 2], [2, 4], [4, 4], [4, 2], [2, 2]]]), true, "autour");
  assert.equal(chevauche([[10, 0], [10, 10], [20, 10], [20, 0], [10, 0]], [CARRE]), true, "côté commun");
  assert.equal(chevauche(LOIN, [[[100, 100], [100, 101], [101, 101], [101, 100], [100, 100]], CARRE]), false);
});

test("plus_proche", () => {
  const ecran = [[0, 0], [30, 0], null, [31, 0]];
  assert.equal(plusProche(ecran, [29, 1], 22), 1);
  assert.equal(plusProche(ecran, [31, 0], 22), 3, "le plus proche des deux");
  assert.equal(plusProche(ecran, [100, 100], 22), -1);
  assert.equal(plusProche([], [0, 0], 22), -1);
});

test("dans_anneaux", () => {
  const carre = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
  const trou = [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]];
  assert.equal(dansAnneaux([2, 2], [carre]), true);
  assert.equal(dansAnneaux([12, 2], [carre]), false);
  assert.equal(dansAnneaux([5, 5], [carre, trou]), false, "dans le trou");
  assert.equal(dansAnneaux([5, 5], []), false);
});
