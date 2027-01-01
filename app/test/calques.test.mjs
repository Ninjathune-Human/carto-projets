import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CALQUES, ORDRE_CARTE, indexCalque, CLE_CALQUES, calquesMemorises, memoriserCalques,
  CLE_SECTIONS, sectionsMemorisees, memoriserSections,
  texteCalqueInjoignable, COUCHES_PLUM, MENTION_UDAP, MENTION_SERVITUDE, groupesCalques,
  couchesDessinees, couchesTraits, URL_GPU, EMPRISE_METROPOLE, NICE_SEULEMENT, parametresGpu,
  URL_GEORISQUES_SERVICES, URL_GEORISQUES_API, MENTION_GEORISQUES, URL_PLUM } from "../calques.js";
import { classerMonumentsGpu, classerSitesGpu } from "../patrimoine.js";
import { ENJEUX } from "../enjeux.js";
import { classerElectriciteGpu, classerVoiesFerreesGpu, classerRadio, classerPprInondation, classerPprMouvements, classerPprAvalanche, classerPprIncendie, classerPprTechnologique, classerPprSismique } from "../servitudes.js";
import { classerArgiles, classerCavites, classerMouvements, classerSismicite, classerPeb, classerSubmersion } from "../risques.js";
import { classerInstallations, classerSolsPollues, classerRadon } from "../pollutions.js";
import { texteType } from "../fiche.js";

// Stockage minimal façon localStorage.
function stockage(valeurs = {}) {
  const m = new Map(Object.entries(valeurs));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
  };
}

test("calques_descriptions", () => {
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre", "solaire", "natura2000", "znieff", "continuite", "tvbplum", "captages", "ppri", "submersion",
    "sismicite", "pprsismique", "argiles", "cavites", "mvt", "pprmvt", "ppra", "radon", "pprif", "pprt", "icpe", "aerien", "radio", "gaz", "electricite",
    "voiesferrees", "monuments", "sites", "spr", "solspollues", "bruitroute", "bruitfer", "bruitindustrie", "peb"]);
  const racine = "https://cartes.nicecotedazur.org/";
  const SERV = racine + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  // PLUm : le zonage en couleurs par zone (service dynamique, dessous, sa légende), puis le PLUm complet par-dessus.
  assert.deepEqual(par.plum.services, [
    { url: racine + "inscrit2/rest/services/PLU/PLUm_Zonages/MapServer", couches: [1], seules: true },
    { url: racine + "heberge2/rest/services/PLU/PLUm/MapServer", couches: COUCHES_PLUM, legende: [] },
  ]);
  assert.equal(URL_PLUM, racine + "heberge2/rest/services/PLU/PLUm/MapServer");
  assert.equal(COUCHES_PLUM.length, 86);
  assert.deepEqual(COUCHES_PLUM.slice(-3), [83, 95, 96]);
  assert.equal(par.cadastre.services[0].url, racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer");
  assert.equal(par.cadastre.services[0].couches, undefined);
  assert.equal(par.cadastre.opacite, 1);
  assert.equal(par.cadastre.attribution, null);
  assert.deepEqual(par.spr.services, [{ url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", couches: [0] }]);
  assert.equal(par.electricite.nom, "Électricité");
  assert.equal(par.radio.nom, "Radioélectricité");
  assert.equal(par.radio.services[0].url, SERV);
  assert.deepEqual(par.radio.services[0].couches, [30, 31]);
  const PPR = racine + "heberge/rest/services/PPR/MapServer";
  assert.equal(par.ppri.nom, "PPR inondation");
  assert.equal(par.pprmvt.nom, "PPR mouvements de terrain");
  assert.deepEqual(par.ppri.services, [{ url: PPR, couches: [2, 3], seules: true }]);
  assert.deepEqual(par.pprmvt.services, [{ url: PPR, couches: [4, 5], seules: true }]);
  assert.deepEqual([par.ppra.nom, par.ppra.services, par.ppra.vide, par.ppra.classer], ["PPR avalanches",
    [{ url: PPR, couches: [0], seules: true }], "Aucune zone du PPR avalanches", classerPprAvalanche]);
  assert.deepEqual([par.pprif.services, par.pprt.services, par.submersion.services],
    [[{ url: PPR, couches: [6], seules: true }], [{ url: PPR, couches: [7], seules: true }], [{ url: PPR, couches: [9], seules: true }]]);
  assert.deepEqual([par.pprif.nom, par.pprt.nom, par.submersion.nom], ["PPR incendies de forêt", "PPR technologique", "Submersion marine"]);
  assert.deepEqual([par.pprif.vide, par.pprt.vide, par.submersion.vide],
    ["Aucune zone du PPR incendies de forêt", "Aucune zone du PPR technologique", "Hors des zones exposées à la submersion marine"]);
  assert.deepEqual([par.pprif.classer, par.pprt.classer, par.submersion.classer], [classerPprIncendie, classerPprTechnologique, classerSubmersion]);
  assert.equal(par.submersion.mention, "Indicatif : porter-à-connaissance de l'État, à confirmer auprès de la DDTM des Alpes-Maritimes");
  assert.deepEqual(par.pprsismique.services, [{ url: PPR, couches: [10], seules: true }]);
  assert.deepEqual([par.pprsismique.nom, par.pprsismique.vide, par.pprsismique.classer], ["PPR sismique", "Aucune zone du PPR sismique", classerPprSismique]);
  assert.equal(CALQUES.filter((c) => c.services?.some((s) => s.seules)).length, 11, "sept cartes du service PPR, trois cartes de bruit, le zonage du PLUm");
  // seules : sous-couches en ids croissants (ordre du service), sinon le SDK passe en dynamicLayers, refusé par PPR
  for (const s of CALQUES.flatMap((c) => c.services).filter((s) => s.seules))
    assert.deepEqual(s.couches, [...s.couches].sort((a, b) => a - b), s.url);
  assert.equal(par.electricite.vide, "Aucune servitude électrique");
  assert.equal(par.radio.vide, "Aucune servitude radioélectrique");
  assert.equal(par.ppri.vide, "Aucune zone du PPR inondation");
  assert.equal(par.pprmvt.vide, "Aucune zone du PPR mouvements de terrain");
  assert.deepEqual([par.monuments.classer, par.sites.classer, par.electricite.classer, par.radio.classer, par.ppri.classer, par.pprmvt.classer],
    [classerMonumentsGpu, classerSitesGpu, classerElectriciteGpu, classerRadio, classerPprInondation, classerPprMouvements]);
  for (const c of CALQUES) assert.ok(!("tolerance" in c), c.id);
  assert.equal(par.monuments.mention, MENTION_UDAP);
  assert.equal(par.sites.mention, MENTION_UDAP);
  for (const id of ["electricite", "radio", "gaz", "ppri", "pprmvt", "ppra", "pprif", "pprt", "pprsismique"]) assert.equal(par[id].mention, MENTION_SERVITUDE, id);
  const GPU = ["monuments", "sites", "electricite", "voiesferrees"];
  const DDTM = ["ppri", "pprmvt", "ppra", "pprif", "pprt", "submersion", "pprsismique"];
  const GEORISQUES = ["argiles", "cavites", "mvt", "sismicite", "icpe", "solspollues", "radon"];
  const PATRINAT = ["natura2000", "znieff"];
  for (const c of CALQUES) {
    assert.ok(c.nom && c.groupe, c.id);
    if (c.id !== "cadastre") assert.equal(c.attribution, GPU.includes(c.id) ? "Géoportail de l'urbanisme"
      : DDTM.includes(c.id) ? "Métropole Nice Côte d'Azur ; DDTM" : GEORISQUES.includes(c.id) ? "Géorisques (BRGM)"
        : PATRINAT.includes(c.id) ? "PatriNat (OFB, MNHN)" : "Métropole Nice Côte d'Azur", c.id);
    if (c.id === "plum" || c.id === "cadastre" || c.id === "solaire") { assert.equal(c.classer, undefined); continue; }
    assert.equal(typeof c.classer, "function", c.id);
    assert.ok(c.services.length >= 1, c.id);
    assert.ok(c.vide && c.mention, c.id);
    assert.equal(c.opacite, 0.8, c.id);
  }
  assert.deepEqual([...ORDRE_CARTE].sort(), CALQUES.map((c) => c.id).sort());
  assert.deepEqual(ORDRE_CARTE, ["bruitroute", "bruitfer", "bruitindustrie", "cadastre", "solaire", "znieff", "natura2000", "continuite", "tvbplum", "spr", "radon", "sismicite", "pprsismique", "argiles", "pprif", "pprmvt", "ppra", "submersion", "ppri", "pprt", "peb",
    "sites", "monuments", "captages", "gaz", "aerien", "electricite", "voiesferrees", "radio", "solspollues", "cavites", "mvt", "icpe", "plum"]);
});

// Cartes restées sur la donnée de la Métropole, qui ne couvre que Nice.
test("couverture", () => {
  assert.equal(NICE_SEULEMENT, "Nice seulement");
  const nice = ["radio", "gaz", "aerien", "captages", "pprsismique"];
  for (const c of CALQUES) {
    if (nice.includes(c.id)) assert.equal(c.couverture, "Nice seulement", c.id);
    else assert.ok(!("couverture" in c), c.id);
  }
});

// Couches du Géoportail de l'urbanisme : [type WFS, filtre, champs], de bas en haut.
test("services_gpu", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const gpu = (id) => par[id].services.map((s) => [s.gpu, s.filtre, s.champs]);
  assert.deepEqual(gpu("monuments"), [["assiette_sup_s", "suptype='ac1' AND (typeass IS NULL OR typeass<>'Monument historique')", ["typeass", "nomsuplitt"]],
    ["generateur_sup_s", "suptype='ac1'", ["type", "nomsuplitt"]]]);
  assert.deepEqual(gpu("sites"), [["generateur_sup_s", "suptype='ac2'", ["type", "nomsuplitt"]]]);
  assert.deepEqual(gpu("electricite"), [["assiette_sup_s", "suptype='i4'", ["typeass"]], ["generateur_sup_l", "suptype='i4'", ["type"]]]);
  assert.deepEqual(gpu("voiesferrees"), [["assiette_sup_s", "suptype='t1'", ["typeass"]]]);
  assert.deepEqual(parametresGpu(par.sites.services[0]), { service: "WFS", version: "2.0.0", request: "GetFeature",
    typeNames: "wfs_sup:generateur_sup_s", outputFormat: "application/json", srsName: "CRS:84", propertyName: "type,nomsuplitt,the_geom",
    cql_filter: "(suptype='ac2') AND BBOX(the_geom,1002044,6291137,1055972,6370110,'EPSG:2154')" });
  assert.equal(URL_GPU, "https://data.geopf.fr/wfs/ows");
  assert.deepEqual(EMPRISE_METROPOLE, [1002044, 6291137, 1055972, 6370110]);
});

test("parametres_gpu_patrinat", () => {
  assert.deepEqual(parametresGpu({ gpu: "patrinat_zps:zps", geom: "geom", srs: "EPSG:4326", champs: ["id_mnhn", "nom_site", "url_fiche"] }), {
    service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "patrinat_zps:zps", outputFormat: "application/json", srsName: "EPSG:4326",
    propertyName: "id_mnhn,nom_site,url_fiche,geom", cql_filter: "BBOX(geom,1002044,6291137,1055972,6370110,'EPSG:2154')" });
});

test("cartes_milieux_naturels", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const champs = ["id_mnhn", "nom_site", "url_fiche"];
  assert.deepEqual(par.natura2000.services.map((s) => [s.gpu, s.geom, s.champs, s.filtre]), [
    ["patrinat_sic:sic", "geom", champs, undefined], ["patrinat_zps:zps", "geom", champs, undefined]]);
  assert.deepEqual(par.znieff.services.map((s) => s.gpu), ["patrinat_znieff2:znieff2", "patrinat_znieff1:znieff1"]);
  // PatriNat : CRS:84 rend un membre crs « urn:ogc:def:crs:CRS::84 » refusé par la GeoJSONLayer ; EPSG:4326
  // rend « urn:ogc:def:crs:EPSG::4326 », accepté, coordonnées toujours en longitude puis latitude.
  for (const s of [...par.natura2000.services, ...par.znieff.services]) assert.equal(parametresGpu(s).srsName, "EPSG:4326", s.gpu);
  assert.equal(par.natura2000.services[1].rendu.symbol.style, "backward-diagonal");
  const [continuite] = par.continuite.services;
  assert.equal(continuite.url, "https://cartes.nicecotedazur.org/heberge2/rest/services/Environnement/Continuite_Ecologique/MapServer");
  assert.deepEqual([continuite.couches, continuite.entites, Object.keys(continuite.styles)], [[0, 1, 2], true, ["0", "1", "2"]]);
  assert.deepEqual(continuite.proches, { couches: [0], rayon: 50 });
  assert.deepEqual(continuite.styles[0].rendu.uniqueValueInfos.map((u) => u.value), ["corridor à conserver", "corridor à restaurer"]);
  // Trame verte et bleue du PLUm : service en cache, dessiné par entités ; lignes au-dessus de la bande
  // tampon puis des surfaces ; lignes lues jusqu'à 10 m du point ; symbologie du service sauf la bande.
  const [tvb] = par.tvbplum.services;
  assert.equal(tvb.url, "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/Trame_Verte_et_Bleue_PLUm/MapServer");
  assert.deepEqual([tvb.couches, tvb.entites, Object.keys(tvb.styles)], [[0, 2, 1], true, ["2"]]);
  assert.deepEqual(tvb.proches, { couches: [0], rayon: 10 });
  assert.equal(par.tvbplum.nom, "Trame verte et bleue (PLUm)");
  assert.match(par.tvbplum.mention, /document n° 5/);
  for (const id of ["natura2000", "znieff", "continuite", "tvbplum"]) assert.equal(par[id].groupe, "Biodiversité et milieux naturels", id);
  // Hors site, l'évaluation des incidences peut s'imposer aux projets listés (C. env., R. 414-19 II).
  assert.match(par.natura2000.mention, /hors site.*R\. 414-19/);
  // Corridors cherchés dans un carré de 100 m de côté : « à proximité », jamais une distance promise.
  assert.equal(par.continuite.vide, "Ni réservoir au point, ni corridor à proximité");
});

// La liste des cartes est rangée comme la note : une section par enjeu, dans l'ordre de la note, avec les
// cartes de l'enjeu dans le même ordre ; l'urbanisme garde en plus le cadastre (contexte) et le potentiel
// solaire (dessiné, jamais lu).
test("groupes_calques", () => {
  assert.deepEqual(groupesCalques().map((g) => [g.nom, g.calques.map((c) => c.id)]),
    ENJEUX.map((e) => [e.intitule, e.id === "urbanisme" ? [...e.cartes, "cadastre", "solaire"] : e.cartes]));
});

// Cartes de Géorisques (BRGM), dessinées par l'appli : image ajustée aux échelles du serveur (argiles,
// sismicité) ou points lus sur le WFS (cavités, mouvements) ; lecture au toucher par l'API v1.
test("cartes_georisques", () => {
  assert.equal(URL_GEORISQUES_SERVICES, "https://www.georisques.gouv.fr/services");
  assert.equal(URL_GEORISQUES_API, "https://www.georisques.gouv.fr/api/v1");
  assert.equal(MENTION_GEORISQUES, "Indicatif, d'après Géorisques (BRGM)");
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const S = "https://www.georisques.gouv.fr/services";
  const point = (style, size, color, label) => ({ type: "simple", label, symbol: { type: "simple-marker", style, size, color, outline: { color: [255, 255, 255, 1], width: 1 } } });
  assert.deepEqual(par.argiles.services, [{ image: S, couche: "ALEARG_REALISE", echelles: [5000, 500000], api: "rga" }]);
  assert.deepEqual(par.cavites.services, [{ points: S, couche: "CAVITE_LOCALISEE", rendu: point("circle", 7, [110, 60, 160, 0.9], "Cavité recensée"), api: "cavites", rayon: 500 }]);
  assert.deepEqual(par.mvt.services, [{ points: S, couche: "MVT_LOCALISE", rendu: point("diamond", 8, [190, 90, 20, 0.9], "Mouvement de terrain recensé"), api: "mvt", rayon: 500 }]);
  assert.deepEqual(par.sismicite.services, [{ image: S, couche: "risq_zonage_sismique", echelles: [500, 12000000], api: "zonage_sismique" }]);
  // Lot G1 : installations classées dessinées par l'appli à partir de l'API (le WMS n'en montre qu'une partie),
  // sols pollués et radon par le WMS ; radon lu par communes.
  assert.deepEqual(par.icpe.services, [{ installations: URL_GEORISQUES_API, rendu: point("square", 8, [200, 30, 30, 0.9], "Installation classée"), api: "installations_classees", rayon: 500 }]);
  assert.deepEqual(par.solspollues.services, [{ image: S, couche: "SSP_ETABLISSEMENT,SSP_INSTRUCTION,SSP_CLASSIFICATION_SIS,SSP_CLASSIFICATION_SUP", echelles: [1000, 12000000], api: "ssp", rayon: 200 }]);
  assert.deepEqual(par.radon.services, [{ image: S, couche: "RADON", echelles: [500, 12000000], commune: true, api: "radon" }]);
  assert.deepEqual(["icpe", "solspollues", "radon"].map((id) => [par[id].nom, par[id].classer, par[id].vide]), [
    ["Installations classées", classerInstallations, "Aucune installation classée soumise à autorisation ou à enregistrement à moins de 500 m"],
    ["Sites et sols pollués", classerSolsPollues, "Aucun site ou sol pollué recensé à moins de 200 m"],
    ["Radon", classerRadon, "Potentiel radon faible (catégorie 1)"],
  ]);
  const ids = ["argiles", "cavites", "mvt", "sismicite"];
  assert.deepEqual(ids.map((id) => [par[id].nom, par[id].classer, par[id].vide]), [
    ["Argiles (retrait-gonflement)", classerArgiles, "Exposition a priori nulle au retrait-gonflement des argiles"],
    ["Cavités souterraines", classerCavites, "Aucune cavité recensée à moins de 500 m"],
    ["Mouvements de terrain recensés", classerMouvements, "Aucun mouvement de terrain recensé à moins de 500 m"],
    ["Sismicité", classerSismicite, "Zonage sismique non renseigné"],
  ]);
  for (const id of ids) assert.equal(par[id].mention, MENTION_GEORISQUES, id);
});

// Lot G2 : cartes de bruit stratégiques de la Métropole. Deux rasters lus par source (Lden, Ln), un seul
// dessiné (Lden, opaque) ; lecture par points sur l'emprise ; délai propre (le service répond parfois en 25 s).
test("cartes_bruit", () => {
  const BRUIT = "https://cartes.nicecotedazur.org/heberge2/rest/services/Bruit/Cartographie_Bruit/MapServer";
  const niveau = (layerId, v) => ({ layerId, attributes: { "Classify.Pixel Value": v } });
  for (const [id, nom, source, couches, adjectif] of [["bruitroute", "Bruit routier", "route", [1, 3], "routier"],
    ["bruitfer", "Bruit ferroviaire", "fer", [6, 8], "ferroviaire"], ["bruitindustrie", "Bruit industriel", "industrie", [17, 19], "industriel"]]) {
    const c = CALQUES.find((x) => x.id === id);
    assert.deepEqual([c.nom, c.groupe, c.attribution, c.opacite], [nom, "Pollutions et nuisances", "Métropole Nice Côte d'Azur", 0.8]);
    assert.deepEqual(c.services, [{ url: BRUIT, couches, dessinees: [couches[0]], seules: true, echantillon: true, delai: 40000 }]);
    assert.equal(c.vide, `Bruit ${adjectif} inférieur à 55 dB(A) en Lden et à 50 dB(A) en Ln`);
    assert.equal(c.mention, "Indicatif : carte de bruit stratégique de la Métropole Nice Côte d'Azur (novembre 2022), non opposable ; "
      + "niveaux calculés à 4 m du sol ; sur une emprise, les plus forts lus au centre et aux sommets");
    assert.deepEqual(c.classer([niveau(couches[0], "60"), niveau(couches[1], "40")]).map((e) => e.type), [`bruit-${source}`]);
    assert.doesNotMatch(texteType(`bruit-${source}`).contrainte + texteType(`bruit-${source}-limite`).contrainte, /non opposable/, "dit une fois, par la mention de la carte");
  }
  // Rasters opaques : sous toutes les autres cartes.
  assert.deepEqual(ORDRE_CARTE.slice(0, 3), ["bruitroute", "bruitfer", "bruitindustrie"]);
});

// PEB de l'aéroport : sous-couche 3 du PLUm (en cache), dessinée par entités avec un rendu par zone.
test("carte_peb", () => {
  const peb = CALQUES.find((c) => c.id === "peb");
  assert.equal(peb.nom, "Bruit de l'aéroport (PEB)");
  const [service] = peb.services;
  assert.equal(service.url, "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer");
  assert.deepEqual([service.couches, service.entites], [[3], true]);
  assert.equal(peb.classer, classerPeb);
  assert.equal(peb.vide, "Hors des zones du plan d'exposition au bruit");
  assert.equal(peb.mention, "PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC");
  const rendu = service.styles[3].rendu;
  assert.deepEqual([rendu.type, rendu.field], ["unique-value", "TXT"]);
  const zone = (rgb) => ["solid", [...rgb, 0.25], [...rgb, 0.9], 1.5];
  const symbole = (s) => [s.style, s.color, s.outline.color, s.outline.width];
  assert.deepEqual(rendu.uniqueValueInfos.map((i) => [i.value, ...symbole(i.symbol)]), [
    ["Zone A", ...zone([230, 0, 0])], ["Zone B", ...zone([255, 128, 0])], ["Zone C", ...zone([255, 210, 0])], ["Zone D", ...zone([255, 235, 140])],
  ]);
  assert.deepEqual(symbole(rendu.defaultSymbol), zone([160, 160, 160]));
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("cadastre", ["plum", "monuments"]), 0);
  assert.equal(indexCalque("monuments", ["cadastre", "plum"]), 1);
  assert.equal(indexCalque("plum", ["cadastre", "electricite", "monuments"]), 3);
  assert.equal(indexCalque("electricite", ["cadastre", "monuments", "plum"]), 2);
});

test("memoire_calques", () => {
  const s = stockage();
  memoriserCalques(s, ["cadastre", "plum"]);
  assert.equal(CLE_CALQUES, "carto-projets.calques");
  assert.deepEqual(calquesMemorises(s), ["plum", "cadastre"]);
  const s2 = stockage();
  memoriserCalques(s2, ["monuments", "plum"]);
  assert.deepEqual(calquesMemorises(s2), ["plum", "monuments"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["patrimoine","gaz"]' })), ["gaz"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["forets","gaz","ppr-paillon"]' })), ["gaz"], "cartes retirées");
  assert.deepEqual(calquesMemorises(stockage()), [], "absent");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: "{" })), [], "JSON illisible");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '"plum"' })), [], "pas une liste");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["inconnu","plum","plum"]' })), ["plum"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["ppr","ppri"]' })), ["ppri"], "carte PPR du GPU retirée");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["peb","pprmvt","ppri"]' })), ["ppri", "pprmvt", "peb"], "ordre de la liste des cartes");
  assert.deepEqual(calquesMemorises(undefined), []);
  const quiLeve = { getItem() { throw new DOMException("refusé", "SecurityError"); }, setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.deepEqual(calquesMemorises(quiLeve), []);
  assert.doesNotThrow(() => memoriserCalques(quiLeve, ["plum"]));
  assert.doesNotThrow(() => memoriserCalques(undefined, ["plum"]));
});

test("memoire_sections", () => {
  const s = stockage();
  memoriserSections(s, ["Pollutions et nuisances", "Urbanisme"]);
  assert.equal(CLE_SECTIONS, "carto-projets.sections");
  assert.deepEqual(sectionsMemorisees(s), ["Urbanisme", "Pollutions et nuisances"]);
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: '["Inconnu","Servitudes","Servitudes"]' })), ["Servitudes"]);
  assert.deepEqual(sectionsMemorisees(stockage()), [], "absent");
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: "{" })), [], "JSON illisible");
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: '"Urbanisme"' })), [], "pas une liste");
  assert.deepEqual(sectionsMemorisees(undefined), []);
  const quiLeve = { getItem() { throw new DOMException("refusé", "SecurityError"); }, setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.deepEqual(sectionsMemorisees(quiLeve), []);
  assert.doesNotThrow(() => memoriserSections(quiLeve, ["Urbanisme"]));
  assert.doesNotThrow(() => memoriserSections(undefined, ["Urbanisme"]));
});

test("texte_injoignable", () => {
  assert.equal(texteCalqueInjoignable("PLUm"), "Calque PLUm injoignable.");
  assert.equal(texteCalqueInjoignable("Monuments historiques"), "Calque Monuments historiques injoignable.");
});

// Les serveurs en cache PLU_Servitudes et PLUm dessinent toutes leurs couches quel que soit le filtre
// demandé : leurs cartes (sauf le PLUm lui-même) sont dessinées par le navigateur, une couche d'entités
// par sous-couche.
test("cartes_dessinees_par_entites", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const duServiceServitudes = CALQUES.filter((c) => c.services[0].url === SERV).map((c) => c.id);
  assert.deepEqual(duServiceServitudes, ["captages", "aerien", "radio", "gaz"]);
  const parEntites = [...duServiceServitudes, "peb", "continuite", "tvbplum"];
  for (const c of CALQUES) assert.equal(c.services[0].entites === true, parEntites.includes(c.id), c.id);
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  for (const id of ["gaz", "aerien", "captages"]) assert.equal(par[id].services[0].etiquettes, undefined, id);
});

test("couches_dessinees", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  // de bas en haut : la première couche listée est la plus haute, comme dans la table du service
  const radio = couchesDessinees(par.radio.services[0]);
  assert.deepEqual(radio.map((c) => [c.url.slice(SERV.length), c.etiquette?.champ ?? null, c.style?.surfacique ?? null]), [
    ["/31", "LIBELLE", true], ["/30", "LIBELLE", true],
  ]);
  assert.deepEqual(couchesDessinees(par.gaz.services[0]).map((c) => [c.url, c.etiquette, c.style]), [
    [SERV + "/27", null, null], [SERV + "/26", null, null],
  ]);
  assert.deepEqual(couchesDessinees({ url: "https://x/MapServer", couches: [], entites: true }), []);
});

// Étiquettes : noms des monuments et des sites en vue rapprochée, libellés des zones radioélectriques.
test("etiquettes", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const VIOLET = [112, 48, 160, 1];
  const [abords, monuments] = par.monuments.services;
  assert.deepEqual(monuments.etiquette, { expression: "$feature.nomsuplitt", couleur: VIOLET, echelleMax: 5000 });
  assert.deepEqual(par.sites.services[0].etiquette, {
    expression: 'Replace(Replace($feature.nomsuplitt, "Site Classé - ", ""), "Site Inscrit - ", "")', couleur: VIOLET, echelleMax: 25000,
  });
  for (const s of [abords, ...par.electricite.services]) assert.equal(s.etiquette, undefined, s.gpu);
  const radio = par.radio.services[0].etiquettes;
  assert.deepEqual(Object.fromEntries(Object.entries(radio).map(([k, e]) => [k, [e.champ, e.echelleMax]])),
    { 30: ["LIBELLE", 60000], 31: ["LIBELLE", 60000] });
});

// Styles réglés par l'appli (le reste vient du service) : trames lisibles en superposition de la
// trame orange en diagonale descendante du site patrimonial remarquable (image du service AVAP_SPR).
test("styles_cartes", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const gpu = (id, type) => par[id].services.find((s) => s.gpu === type);
  // sites : contour plein pour un site classé, tirets pour un site inscrit ou de statut inconnu
  const sites = gpu("sites", "generateur_sup_s").rendu;
  assert.equal(sites.type, "unique-value");
  assert.equal(sites.field, "type");
  const classe = sites.uniqueValueInfos.find((i) => i.value === "Classé").symbol;
  const inscrit = sites.uniqueValueInfos.find((i) => i.value === "Inscrit").symbol;
  assert.equal(classe.style, "forward-diagonal");
  assert.equal(classe.outline.style, "solid");
  assert.equal(inscrit.style, "forward-diagonal");
  assert.equal(inscrit.outline.style, "dash");
  assert.deepEqual(sites.defaultSymbol, inscrit);
  // lignes électriques : aérien plein, souterrain en tirets, épaisseur selon l'échelle
  const lignes = gpu("electricite", "generateur_sup_l");
  assert.equal(lignes.rendu.type, "unique-value");
  assert.equal(lignes.rendu.field, "type");
  const trait = (valeur) => lignes.rendu.uniqueValueInfos.find((i) => i.value === valeur).symbol;
  assert.deepEqual([trait("Aérien").type, trait("Aérien").style, trait("Aérien").color], ["simple-line", "solid", [0, 92, 230, 1]]);
  assert.deepEqual([trait("Souterrain").type, trait("Souterrain").style, trait("Souterrain").color], ["simple-line", "dash", [205, 137, 102, 1]]);
  assert.deepEqual(lignes.rendu.defaultSymbol, trait("Aérien"));
  assert.deepEqual(lignes.paliers, [[2000, 5], [10000, 3], [50000, 1.5], [250000, 0.75]]);
  assert.equal(lignes.surfacique, false);
  // surfaces : [rendu, style du fond, fond, style du contour, contour, largeur]
  const surface = ({ rendu: { type, symbol: s } }) => [type, s.style, s.color, s.outline.style, s.outline.color, s.outline.width];
  assert.deepEqual(surface(gpu("monuments", "assiette_sup_s")), ["simple", "solid", [232, 190, 255, 0.5], "solid", [255, 0, 197, 0.5], 2]);
  assert.deepEqual(surface(gpu("monuments", "generateur_sup_s")), ["simple", "solid", [255, 190, 232, 0.5], "solid", [169, 0, 230, 0.5], 2]);
  assert.deepEqual(surface(gpu("electricite", "assiette_sup_s")), ["simple", "solid", [190, 232, 255, 0.4], "solid", [110, 110, 110, 0.4], 0.4]);
  // parmi les couches du GPU, seuls les lignes électriques et le contour de la zone des voies ferrées ont une épaisseur selon l'échelle
  for (const s of CALQUES.flatMap((c) => c.services).filter((s) => s.gpu && s !== lignes && s !== par.voiesferrees.services[0])) assert.equal(s.paliers, undefined, s.gpu);
  // radio : épaisseur des contours des zones PT1 et PT2 selon l'échelle
  for (const n of [30, 31]) {
    assert.deepEqual(par.radio.services[0].styles[n], { paliers: [[2000, 3], [10000, 2], [50000, 1.25], [250000, 0.75]], surfacique: true }, n);
  }
});

test("couches_traits", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const CADASTRE = "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer";
  assert.deepEqual(par.cadastre.services[0].traits, { couches: [5, 7, 8, 10], facteur: 2 });
  // de bas en haut, commune au-dessus
  assert.deepEqual(couchesTraits(par.cadastre.services[0]), [
    { url: CADASTRE + "/10", facteur: 2 }, { url: CADASTRE + "/8", facteur: 2 },
    { url: CADASTRE + "/7", facteur: 2 }, { url: CADASTRE + "/5", facteur: 2 },
  ]);
  assert.deepEqual(couchesTraits({ url: CADASTRE }), []);
  for (const c of CALQUES.filter((x) => x.id !== "cadastre")) assert.equal(c.services[0].traits, undefined, c.id);
});

// Lot G3 : servitude T1 du Géoportail de l'urbanisme (zone de protection des voies ferrées de la SNCF).
test("carte_voies_ferrees", () => {
  const c = CALQUES.find((x) => x.id === "voiesferrees");
  assert.deepEqual([c.nom, c.groupe, c.attribution, c.opacite, c.classer], ["Voies ferrées", "Servitudes", "Géoportail de l'urbanisme", 0.8, classerVoiesFerreesGpu]);
  assert.equal(c.vide, "Hors de la zone de protection des voies ferrées (T1)");
  // Ce qui est dessiné et lu est la zone de protection, pas l'emprise elle-même.
  assert.equal(c.mention, "Indicatif, à confirmer auprès de SNCF Réseau : zone de protection autour de l'emprise ferroviaire de la SNCF "
    + "(donnée du 15 juin 2023), sans la ligne des Chemins de fer de Provence");
  // Réserve gardée quand la carte ne relève rien : la donnée ne couvre pas cette ligne.
  assert.equal(c.reserve, "hors ligne des Chemins de fer de Provence");
  assert.deepEqual(CALQUES.filter((x) => x.reserve).map((x) => x.id), ["voiesferrees"]);
  const [s] = c.services;
  // Trame croisée noire, contour épais selon l'échelle (la trame la distingue du contour noir de l'emprise d'une étude).
  assert.deepEqual([s.rendu.type, s.rendu.symbol.type, s.rendu.symbol.style, s.rendu.symbol.color, s.rendu.symbol.outline.style, s.rendu.symbol.outline.color],
    ["simple", "simple-fill", "diagonal-cross", [0, 0, 0, 1], "solid", [0, 0, 0, 1]]);
  assert.deepEqual([s.paliers, s.surfacique], [[[2000, 4], [10000, 3], [50000, 2], [250000, 1]], true]);
});

// Lot G3 : potentiel solaire des toitures, calque seul. La Métropole ne documente ni l'unité ni la méthode :
// la carte se dessine, rien n'est lu ; la mention le dit dans la fiche du point.
test("calque_solaire", () => {
  const c = CALQUES.find((x) => x.id === "solaire");
  assert.deepEqual(c, {
    id: "solaire", nom: "Potentiel solaire des toitures", groupe: "Urbanisme",
    services: [{ url: "https://cartes.nicecotedazur.org/heberge2/rest/services/Environnement/Potentiel_Solaire/MapServer" }],
    opacite: 0.8, attribution: "Métropole Nice Côte d'Azur",
    mention: "Carte à lire à l'écran, du vert (valeurs les plus basses) au rouge (les plus hautes) : la Métropole n'en documente ni l'unité ni la méthode, aucune valeur n'est lue",
  });
  // Points des toitures : juste au-dessus du cadastre, dont le bâti, opaque, les masquerait (vérifié : 88 % des points).
  assert.deepEqual(ORDRE_CARTE.slice(2, 6), ["bruitindustrie", "cadastre", "solaire", "znieff"]);
});

// --- cartes lues au point touché ---

test("calques_a_lire", async () => {
  const { calquesALire, CALQUES_PAR_DEFAUT } = await import("../calques.js");
  assert.deepEqual(CALQUES_PAR_DEFAUT, ["plum", "cadastre"]);
  // Sans carte allumée, le toucher lit quand même le PLUm et le cadastre.
  assert.deepEqual(calquesALire([], false), ["plum", "cadastre"]);
  assert.deepEqual(calquesALire(["znieff"], false), ["znieff"]);
  // « Lire toutes les cartes » : toutes, allumées ou non.
  assert.deepEqual(calquesALire(["znieff"], true), CALQUES.map(c => c.id));
});
