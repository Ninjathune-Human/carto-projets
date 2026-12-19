import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTRAINTES_NATURE, classerNatura2000, classerZnieff, classerContinuite, classerTvbPlum } from "../nature.js";

test("classer_natura2000", () => {
  const r = [
    { layerId: "patrinat_zps:zps", attributes: { id_mnhn: "FR9312025", nom_site: "Basse Vallée du Var", url_fiche: "https://inpn.mnhn.fr/site/natura2000/FR9312025" } },
    { layerId: "patrinat_sic:sic", attributes: { id_mnhn: "FR9301569", nom_site: " Vallons obscurs de Nice  et de Saint Blaise", url_fiche: "javascript:alert(1)" } },
    { layerId: "autre", attributes: {} },
  ];
  assert.deepEqual(classerNatura2000(r), [
    { type: "zsc", numero: "FR9301569", nom: "Vallons obscurs de Nice et de Saint Blaise", detail: "", url: "" },
    { type: "zps", numero: "FR9312025", nom: "Basse Vallée du Var", detail: "", url: "https://inpn.mnhn.fr/site/natura2000/FR9312025" },
  ]);
  assert.deepEqual(classerNatura2000([]), []);
});

test("classer_znieff", () => {
  assert.deepEqual(classerZnieff([
    { layerId: "patrinat_znieff2:znieff2", attributes: { id_mnhn: "930020150", nom_site: "VALLÉE DU VAR", url_fiche: "https://inpn.mnhn.fr/zone/znieff/930020150" } },
    { layerId: "patrinat_znieff1:znieff1", attributes: { id_mnhn: "930012592", nom_site: "BASSES GORGES DU LOUP", url_fiche: null } },
  ]).map((e) => [e.type, e.numero, e.url]), [["znieff1", "930012592", ""], ["znieff2", "930020150", "https://inpn.mnhn.fr/zone/znieff/930020150"]]);
});

test("classer_continuite", () => {
  assert.deepEqual(classerContinuite([
    { layerId: 0, attributes: { enjeu_lib: "corridor à restaurer", etat_lib: "état dégradé" } },
    { layerId: 0, attributes: { enjeu_lib: "corridor à conserver", etat_lib: "état fonnctionnel" } },
    { layerId: 2, attributes: { id: 4 } },
    { layerId: 1, attributes: { nom_rb: "Arrière-Pays Niçois", mil_dom: "Forestier" } },
    { layerId: 1, attributes: { nom_rb: "Vallée de la Cagne", mil_dom: "0" } },
  ]), [
    { type: "reservoir-coeur", numero: "", nom: "Arrière-Pays Niçois", detail: "Milieu dominant : forestier", url: "" },
    { type: "reservoir-coeur", numero: "", nom: "Vallée de la Cagne", detail: "", url: "" },
    { type: "reservoir-elargi", numero: "", nom: "", detail: "", url: "" },
    { type: "corridor-conserver", numero: "", nom: "", detail: "État fonctionnel", url: "" },
    { type: "corridor-restaurer", numero: "", nom: "", detail: "État dégradé", url: "" },
  ]);
  for (const t of Object.keys(CONTRAINTES_NATURE)) assert.ok(CONTRAINTES_NATURE[t].libelle && CONTRAINTES_NATURE[t].contrainte, t);
  assert.equal(CONTRAINTES_NATURE.zsc.lien, "Fiche INPN");
  assert.equal(CONTRAINTES_NATURE["corridor-conserver"].libelle, "Corridor écologique à conserver, à proximité");
  assert.equal(CONTRAINTES_NATURE["corridor-restaurer"].libelle, "Corridor écologique à restaurer, à proximité");
});

// Trame verte et bleue du PLUm : lignes (0), surfaces (1) et bande tampon de 50 m des corridors (2),
// classées par le libellé de la prescription ; un libellé inconnu reste visible sous son nom.
test("classer_tvb_plum", () => {
  const l = (layerId, LIBELLE) => ({ layerId, attributes: { LIBELLE } });
  assert.deepEqual(classerTvbPlum([
    l(1, "Relais paysager avec rôle écologique potentiel"), l(1, "Réservoir de biodiversité marine"),
    l(0, "Relais écologiques (canaux et fossés)"), l(0, "Cours d'eau (fleuves, rivières, vallons)"), l(0, "Enjeu écologique très fort - Corridors"),
    { layerId: 2, attributes: { TYPE: "x" } },
    l(1, "Zones humides"), l(1, "Enjeu écologique en milieux anthropisés ou en développement"), l(1, "Enjeu écologique secondaire"),
    l(1, "Enjeu écologique fort"), l(1, "Enjeu écologique très fort - Réservoirs de biodiversité"), l(1, "Autre chose"), null,
  ]).map((e) => [e.type, e.nom]), [
    ["tvb-zone1", ""], ["tvb-zone2", ""], ["tvb-zone3", ""], ["tvb-zone4", ""], ["tvb-zones-humides", ""],
    ["tvb-corridor", ""], ["tvb-bande-corridor", ""], ["tvb-cours-eau", ""], ["tvb-canaux", ""],
    ["tvb-relais-paysager", ""], ["tvb-marin", ""], ["tvb-autre", "Autre chose"],
  ]);
  assert.match(CONTRAINTES_NATURE["tvb-bande-corridor"].contrainte, /inconstructible/);
  assert.match(CONTRAINTES_NATURE["tvb-zone1"].contrainte, /0,50 m/);
  assert.match(CONTRAINTES_NATURE["tvb-bande-corridor"].contrainte, /; murs et clôtures/, "pas de majuscule après le point-virgule");
  assert.match(CONTRAINTES_NATURE["tvb-relais-paysager"].libelle, /hors trame verte et bleue/);
});
