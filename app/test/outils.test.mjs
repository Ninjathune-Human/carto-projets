import test from "node:test";
import assert from "node:assert/strict";
import {
  echelleMini, anneauxContrainte, anneauxVoile, indexerPrimitives, entrelacerScene, FOULEE_SCENE,
  fusionnerScenes, tileInfoL93, niveauxVue, etendueScene,
} from "../outils.js";
import { preparerTampons } from "../../essais/commun/rendu-scene.js";

// Générateur pseudo-aléatoire déterministe (congruentiel linéaire), valeurs dans [0, 1).
function lcg(graine) {
  let s = graine >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Aire signée (repère y vers le haut) : positive si l'anneau tourne dans le sens antihoraire.
function aire(anneau) {
  let a = 0;
  for (let i = 0; i < anneau.length - 1; i++) {
    a += anneau[i][0] * anneau[i + 1][1] - anneau[i + 1][0] * anneau[i][1];
  }
  return a / 2;
}

test("échelle minimale pour voir toute la Métropole", () => {
  assert.ok(Math.abs(echelleMini(40000, 60000, 1000, 800) - 297637.795) < 0.01);
});

test("anneaux de la contrainte et du voile orientés", () => {
  // Extérieur antihoraire et trou horaire, comme le veut la RFC 7946.
  const exterieur = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
  const trou = [[4, 4], [4, 6], [6, 6], [6, 4], [4, 4]];
  const polygones = [[exterieur, trou]];

  const contrainte = anneauxContrainte(polygones);
  assert.equal(contrainte.length, 2);
  assert.ok(aire(contrainte[0]) < 0, "extérieur horaire");
  assert.ok(aire(contrainte[1]) > 0, "trou antihoraire");

  const voile = anneauxVoile(polygones, { xmin: -100, ymin: -100, xmax: 100, ymax: 100 });
  assert.equal(voile.length, 3);
  assert.ok(aire(voile[0]) < 0, "cadre horaire");
  assert.deepEqual(Math.abs(aire(voile[0])), 40000);
  assert.ok(aire(voile[1]) > 0, "contour percé : antihoraire");
  assert.ok(aire(voile[2]) < 0, "trou du contour à nouveau voilé : horaire");
  assert.deepEqual(exterieur[1], [10, 0], "entrée non modifiée");
});

// Primitives de scène telles que les rend lireScene (points à plat x, y, x, y…).
const trait = (...p) => ({ genre: "trait", couleur: [0, 0, 0, 255], calque: 0, epaisseurMm: 0, points: Float64Array.from(p) });
const surface = (...p) => ({ genre: "surface", couleur: [0, 0, 0, 255], calque: 0, epaisseurMm: 0, points: Float64Array.from(p) });
const scene = primitives => ({ calques: [{ nom: "0", couleur: [0, 0, 0] }], primitives, rapport: {} });

test("index des primitives : cases distinctes, surface à cheval sur deux cases", () => {
  // Emprise 0..1000 ; trois primitives donnent une grille de 2 × 2 cases de 500 m.
  const index = indexerPrimitives(scene([
    trait(0, 0, 10, 10),                      // en bas à gauche
    trait(990, 990, 1000, 1000),              // en haut à droite, loin de la première
    surface(400, 100, 600, 100, 500, 200),    // à cheval sur la limite x = 500
  ]));
  assert.equal(index.nbPrimitives, 3);
  assert.equal(index.cote, 2);
  assert.deepEqual(index.etendue, { xmin: 0, ymin: 0, xmax: 1000, ymax: 1000 });

  const basGauche = index.caseDe(5, 5);
  const hautDroite = index.caseDe(995, 995);
  assert.notEqual(basGauche, hautDroite);
  assert.ok(index.primitivesDeCase(basGauche).includes(0));
  assert.ok(!index.primitivesDeCase(basGauche).includes(1));
  assert.ok(index.primitivesDeCase(hautDroite).includes(1));
  assert.ok(!index.primitivesDeCase(hautDroite).includes(0));

  const gauche = index.caseDe(450, 150);
  const droite = index.caseDe(550, 150);
  assert.notEqual(gauche, droite);
  assert.ok(index.primitivesDeCase(gauche).includes(2));
  assert.ok(index.primitivesDeCase(droite).includes(2));

  // Résultats sans doublon et dans l'ordre de la scène (la surface est trouvée avant le
  // second trait en parcourant les cases, mais vient après lui dans la scène).
  assert.deepEqual(Array.from(index.chercher(0, 0, 1000, 1000)), [0, 1, 2]);
  assert.deepEqual(Array.from(index.chercher(550, 150, 560, 160)), [2]);
  assert.deepEqual(Array.from(index.chercher(700, 700, 800, 800)), []);
});

test("index des primitives : mêmes primitives qu'une recherche exhaustive", () => {
  const alea = lcg(11);
  const prims = [];
  for (let i = 0; i < 2000; i++) {
    const x = alea() * 1000, y = alea() * 1000;
    if (i % 3 === 0) prims.push(surface(x, y, x + alea() * 30, y, x, y + alea() * 30));
    else prims.push(trait(x, y, x + (alea() - 0.5) * 40, y + (alea() - 0.5) * 40, x + alea() * 10, y));
  }
  prims.push(surface(-200, -200, 1200, -200, 500, 1200));    // couvre toute la grille
  prims.push(trait(NaN, NaN, NaN, 3));                       // aucun point fini : jamais trouvée
  prims.push(trait(NaN, 0, 2000, 2000, 2010, 2010));         // seuls les points finis comptent
  prims.push(trait());                                       // vide
  const index = indexerPrimitives(scene(prims));
  assert.equal(index.nbPrimitives, prims.length);
  assert.deepEqual(index.etendue, { xmin: -200, ymin: -200, xmax: 2010, ymax: 2010 });

  const boite = p => {
    let b = null;
    for (let k = 0; k + 1 < p.points.length; k += 2) {
      const x = p.points[k], y = p.points[k + 1];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      b = b ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] : [x, y, x, y];
    }
    return b;
  };
  const boites = prims.map(boite);
  const exhaustif = (xmin, ymin, xmax, ymax) => boites
    .map((b, i) => [b, i])
    .filter(([b]) => b && b[0] <= xmax && b[2] >= xmin && b[1] <= ymax && b[3] >= ymin)
    .map(([, i]) => i);

  const rectangles = [
    [0, 0, 1000, 1000], [-5000, -5000, 5000, 5000], [250, 250, 300, 400], [-300, -300, -250, -250],
    [990, 990, 1001, 1001], [1999, 1999, 2001, 2001], [1500, 0, 1600, 100], [3000, 3000, 3100, 3100],
  ];
  for (const r of rectangles) {
    const trouves = Array.from(index.chercher(...r));
    assert.deepEqual(trouves, exhaustif(...r), String(r));
  }
  assert.equal(indexerPrimitives(scene([])).chercher(0, 0, 1, 1).length, 0);
});

test("tampons d'une tuile entrelacés dans l'ordre de la scène", () => {
  const rouge = [255, 0, 0, 255], vert = [0, 255, 0, 128], bleu = [0, 0, 255, 255];
  const t = preparerTampons(scene([
    { ...surface(10, 10, 20, 10, 10, 20), couleur: rouge },
    { ...trait(0, 0, 30, 0), couleur: vert, epaisseurMm: 0.5 },
    { ...surface(10, 10, 20, 20, 10, 20, 0, 0, 1, 0, 0, 1), couleur: bleu },
  ]), [10, 10]);
  const { donnees, nbSommets } = entrelacerScene(t);
  assert.equal(FOULEE_SCENE, 28);
  assert.equal(nbSommets, 3 + 6 + 6);
  assert.equal(donnees.byteLength, nbSommets * FOULEE_SCENE);
  const f = new Float32Array(donnees);
  const o = new Uint8Array(donnees);
  const sommet = v => ({
    position: [f[v * 7], f[v * 7 + 1]],
    autre: [f[v * 7 + 2], f[v * 7 + 3]],
    cote: f[v * 7 + 4],
    epaisseur: f[v * 7 + 5],
    couleur: Array.from(o.subarray(v * 28 + 24, v * 28 + 28)),
  });
  const sommets = Array.from({ length: nbSommets }, (_, v) => sommet(v));

  // Surface rouge, puis le trait (deux triangles), puis la surface bleue : un seul appel de dessin
  // les peint dans l'ordre de la scène.
  assert.deepEqual(sommets.map(s => s.couleur), [
    ...Array(3).fill(rouge), ...Array(6).fill(vert), ...Array(6).fill(bleu),
  ]);
  assert.deepEqual(sommets.slice(0, 3).map(s => s.position), [[0, 0], [10, 0], [0, 10]]);
  for (const s of [...sommets.slice(0, 3), ...sommets.slice(9)]) {
    assert.equal(s.cote, 0, "surface : pas d'élargissement");
    assert.deepEqual(s.autre, s.position);
  }
  const segment = sommets.slice(3, 9);
  for (const s of segment) {
    assert.ok(Math.abs(s.cote) === 1, "trait : côté ±1");
    assert.equal(s.epaisseur, 0.5);
  }
  // Les six sommets du segment : extrémités (-10, -10) et (20, -10), chacune vers l'autre.
  assert.deepEqual(new Set(segment.map(s => `${s.position} > ${s.autre}`)), new Set(["-10,-10 > 20,-10", "20,-10 > -10,-10"]));
  assert.deepEqual(entrelacerScene(preparerTampons(scene([]), [0, 0])).nbSommets, 0);
});

test("fusionner_scenes_ordre_et_calques", () => {
  // Le nom « 0 » existe dans les deux projets : deux calques distincts, jamais fusionnés par nom.
  const a0 = { nom: "0", couleur: [1, 1, 1] }, aMurs = { nom: "murs", couleur: [2, 2, 2] };
  const b0 = { nom: "0", couleur: [3, 3, 3] }, bVoirie = { nom: "voirie", couleur: [4, 4, 4] };
  const pa = { ...trait(0, 0, 1, 1), calque: 1 };
  const pb1 = { ...surface(5, 5, 6, 5, 5, 6), calque: 0 };
  const pb2 = { ...trait(7, 7, 8, 8), calque: 1 };
  const a = { calques: [a0, aMurs], primitives: [pa], rapport: {} };
  const b = { calques: [b0, bVoirie], primitives: [pb1, pb2], rapport: {} };

  // a est le premier de la liste : dessiné au-dessus, donc après b.
  const fusion = fusionnerScenes([{ id: "a", scene: a }, { id: "b", scene: b }]);
  assert.deepEqual(fusion.calques, [b0, bVoirie, a0, aMurs]);
  assert.equal(fusion.primitives.length, 3);
  assert.deepEqual(fusion.primitives.map(p => p.points), [pb1.points, pb2.points, pa.points]);
  assert.deepEqual(fusion.primitives.map(p => p.genre), ["surface", "trait", "trait"]);
  const calqueDe = p => fusion.calques[p.calque];
  assert.equal(calqueDe(fusion.primitives[0]), b0);
  assert.equal(calqueDe(fusion.primitives[1]), bVoirie);
  assert.equal(calqueDe(fusion.primitives[2]), aMurs);

  // Les scènes d'entrée restent intactes : une nouvelle fusion décale à partir des mêmes indices.
  assert.equal(pa.calque, 1);
  assert.equal(pb2.calque, 1);
  assert.deepEqual(a.calques, [a0, aMurs]);
  const encore = fusionnerScenes([{ id: "b", scene: b }, { id: "a", scene: a }]);
  assert.deepEqual(encore.calques, [a0, aMurs, b0, bVoirie]);
  assert.deepEqual(encore.primitives.map(p => encore.calques[p.calque]), [aMurs, b0, bVoirie]);
});

test("fusionner_scenes_liste_vide", () => {
  const vide = fusionnerScenes([]);
  assert.deepEqual(vide.calques, []);
  assert.deepEqual(vide.primitives, []);
  assert.equal(indexerPrimitives(vide).nbPrimitives, 0);
});

test("tile_info_l93", () => {
  class FauxTileInfo {
    constructor(options) { this.options = options; }
  }
  const info = tileInfoL93(FauxTileInfo);
  assert.ok(info instanceof FauxTileInfo);
  const { size, origin, spatialReference, lods } = info.options;
  assert.equal(size, 512);
  assert.deepEqual(origin, { x: 0, y: 8000000, spatialReference: { wkid: 2154 } });
  assert.deepEqual(spatialReference, { wkid: 2154 });
  assert.equal(lods.length, 21);
  assert.equal(lods[0].resolution, 1024);
  lods.forEach((lod, k) => {
    assert.equal(lod.level, k);
    assert.equal(lod.resolution, 1024 / 2 ** k);
    assert.equal(lod.scale, lod.resolution * 96 / 0.0254);
  });
});

test("niveaux_vue", () => {
  const echelle = r => r * 96 / 0.0254;
  const numerotes = niveaux => niveaux.forEach((n, k) => assert.equal(n.level, k));

  // Sans échelle minimale : les 21 niveaux du tuilage L93.
  const tous = niveauxVue(null);
  assert.equal(tous.length, 21);
  numerotes(tous);
  tous.forEach((n, k) => {
    assert.equal(n.resolution, 1024 / 2 ** k);
    assert.equal(n.scale, echelle(n.resolution));
  });

  // Échelle minimale entre deux niveaux (entre 128 et 64 m/px) : un niveau à cette échelle
  // exactement, puis les niveaux L93 plus fins (à partir de 64 m/px).
  const mini = 378300;
  const niveaux = niveauxVue(mini);
  assert.equal(niveaux.length, 1 + 17);
  numerotes(niveaux);
  assert.equal(niveaux[0].scale, mini);
  assert.ok(Math.abs(niveaux[0].resolution - mini * 0.0254 / 96) < 1e-9);
  assert.equal(niveaux[1].resolution, 64);
  assert.equal(niveaux.at(-1).resolution, 1024 / 2 ** 20);

  // Échelle minimale égale à un niveau L93 : pas de doublon.
  const juste = niveauxVue(echelle(64));
  assert.equal(juste.length, 17);
  assert.equal(juste[0].resolution, 64);
  assert.equal(juste[1].resolution, 32);

  // Échelle minimale plus éloignée que le niveau 0 du tuilage : tous les niveaux après elle.
  assert.equal(niveauxVue(echelle(4096)).length, 22);
});

test("etendue_scene", () => {
  const scene = {
    calques: [],
    primitives: [
      { genre: "trait", points: Float64Array.from([1043000, 6298000, 1043100, 6298050]) },
      { genre: "surface", points: Float64Array.from([1042900, 6298200, NaN, 0, 1043050, 6297900]) },
    ],
  };
  assert.deepEqual(etendueScene(scene), [1042900, 6297900, 1043100, 6298200]);
  assert.equal(etendueScene({ calques: [], primitives: [] }), null);
  assert.equal(etendueScene({ calques: [], primitives: [{ genre: "trait", points: Float64Array.from([NaN, 1]) }] }), null);
});
