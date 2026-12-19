import test from "node:test";
import assert from "node:assert/strict";
import {
  requeteParcellesPlumPoint, requeteParcellesPlumEmprise, lireParcellesPlum, lignesParcellePlum, tableauParcellesPlum,
  MENTION_PARCELLES_PLUM,
} from "../parcelles-plum.js";
import { URL_PARCELLES_PLUM } from "../calques.js";

// Deux parcelles de Cagnes-sur-Mer telles que le service les rend (lecture du 19 décembre 2026).
const AA326 = {
  SECT_CAD: "   AA", PARCELLE: 326, CODE_INSEE: "06027", COMMUNE: "CAGNES-SUR-MER", LIB_TAUX: "UFc1 : zones pavillonnaires",
  HAUTEUR_MAX: "7", CES: "10", ER: null, MARGE_RECUL: "Marge de recul par rapport à l'axe de la voie", EBC: null,
  PREEMPTION_URBAIN: null, PPRIF: "B1 : (100%)", PPRI: null,
  URL_GPU: "https://www.geoportail-urbanisme.gouv.fr/map/parcel-info/06_027_000_000_AA_0326/",
};
const AA66 = {
  SECT_CAD: "   AA", PARCELLE: 66, CODE_INSEE: "06027", COMMUNE: "CAGNES-SUR-MER", LIB_TAUX: "Na : zone naturelle inconstructible",
  HAUTEUR_MAX: "Non réglementé", CES: "Non réglementé", ER: null, MARGE_RECUL: null, EBC: "Espaces Boisés Classés : (100%)",
  PREEMPTION_URBAIN: null, PPRIF: "B1a : (60%), R : (40%)", PPRI: null, URL_GPU: "",
};
const reponse = (...attributs) => ({ features: attributs.map((attributes) => ({ attributes })) });

test("parcelles_plum_requetes", () => {
  const p = new URL(requeteParcellesPlumPoint([1035000.5, 6291000.25]));
  assert.equal(`${p.origin}${p.pathname}`, `${URL_PARCELLES_PLUM}/query`);
  assert.equal(p.searchParams.get("geometry"), "1035000.5,6291000.25");
  assert.equal(p.searchParams.get("geometryType"), "esriGeometryPoint");
  assert.equal(p.searchParams.get("inSR"), "2154");
  assert.equal(p.searchParams.get("spatialRel"), "esriSpatialRelIntersects");
  assert.equal(p.searchParams.get("returnGeometry"), "false");
  assert.match(p.searchParams.get("outFields"), /HAUTEUR_MAX/);
  const anneaux = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]];
  const e = requeteParcellesPlumEmprise(anneaux);
  const corps = new URLSearchParams(e.corps ?? new URL(e.adresse).search);
  assert.deepEqual(JSON.parse(corps.get("geometry")), { rings: anneaux, spatialReference: { wkid: 2154 } });
  assert.equal(corps.get("geometryType"), "esriGeometryPolygon");
});

test("parcelles_plum_lecture", () => {
  const [b, a] = lireParcellesPlum(reponse(AA326, AA66)); // rangées : AA 66 puis AA 326
  assert.deepEqual(a, {
    section: "AA", numero: 326, insee: "06027", commune: "Cagnes-sur-Mer", zonage: "UFc1 : zones pavillonnaires",
    hauteur: "7", emprise: "10", reserve: "", marge: "Marge de recul par rapport à l'axe de la voie", ebc: "",
    preemption: "", pprif: "B1 : (100%)", ppri: "", gpu: AA326.URL_GPU,
  });
  assert.equal(b.gpu, "");
  // Rangées par section et numéro, sans doublon (une parcelle coupée en deux objets).
  assert.deepEqual(lireParcellesPlum(reponse(AA326, AA66, AA326)).map((x) => x.numero), [66, 326]);
  assert.deepEqual(lireParcellesPlum({ features: [] }), []);
  // Parcelle sur deux zones : une ligne par zone, avec sa part (Cagnes-sur-Mer, BL 326).
  const [bl] = lireParcellesPlum(reponse({ ...AA326, SECT_CAD: "   BL",
    LIB_TAUX: "UEa : équipements d'intérêt collectif et services publics (99%)\nUCf : quartiers urbains denses discontinus (1%)" }));
  assert.equal(bl.zonage, "UEa : équipements d'intérêt collectif et services publics (99 %) ; UCf : quartiers urbains denses discontinus (1 %)");
  assert.throws(() => lireParcellesPlum({ error: { code: 400 } }));
  assert.throws(() => lireParcellesPlum(null));
});

test("parcelles_plum_lignes", () => {
  const [b, a] = lireParcellesPlum(reponse(AA326, AA66)); // rangées : AA 66 puis AA 326
  // Hauteur en mètres et emprise au sol en %, d'après le règlement (UFc1 : 7 m, 10 %) ; parts lisibles.
  assert.deepEqual(lignesParcellePlum(a), [
    ["Hauteur maximale", "7 m"], ["Emprise au sol", "10 %"],
    ["Marge de recul", "Marge de recul par rapport à l'axe de la voie"], ["PPR incendies de forêt", "B1 : 100 %"],
  ]);
  assert.deepEqual(lignesParcellePlum(b), [
    ["Hauteur maximale", "Non réglementé"], ["Emprise au sol", "Non réglementé"],
    ["Espace boisé classé", "Espaces Boisés Classés : 100 %"], ["PPR incendies de forêt", "B1a : 60 %, R : 40 %"],
  ]);
  assert.match(MENTION_PARCELLES_PLUM, /^Indicatif/);
});

test("parcelles_plum_tableau", () => {
  const t = tableauParcellesPlum(lireParcellesPlum(reponse(AA326, AA66)));
  assert.equal(t.titre, "Données du PLUm par parcelle (indicatives, Métropole Nice Côte d'Azur)");
  assert.deepEqual(t.entetes, ["Parcelle", "Zonage", "Hauteur maximale", "Emprise au sol", "Autres données"]);
  assert.deepEqual(t.lignes[0], ["AA 66", "Na : zone naturelle inconstructible", "Non réglementé", "Non réglementé",
    "Espace boisé classé : Espaces Boisés Classés : 100 % ; PPR incendies de forêt : B1a : 60 %, R : 40 %"]);
  assert.deepEqual(t.lignes[1].slice(0, 4), ["AA 326", "UFc1 : zones pavillonnaires", "7 m", "10 %"]);
  assert.equal(tableauParcellesPlum([]), null);
});
