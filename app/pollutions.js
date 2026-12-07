// Pollutions et risques industriels lus sur l'API de Géorisques : installations classées voisines, sites et
// sols pollués, potentiel radon de la commune. Classement en éléments typés et textes des types. Champs et
// valeurs relevés sur l'API le 7 décembre 2026. Module pur, sans ArcGIS ni réseau.

import { texte, rangerElements } from "./patrimoine.js";
import { versL93 } from "./l93.js";

const SEVESO = "Zones d'effets possibles autour de l'établissement : à vérifier auprès de la DREAL (plan de prévention des risques technologiques ou porter-à-connaissance).";
const ICPE = "Dangers et nuisances possibles (bruit, trafic, rejets) : à prendre en compte dans le projet.";
const FICHE = "Fiche Géorisques";

/** Types d'élément : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES_POLLUTIONS = {
  "icpe-seveso-haut": { libelle: "Installation classée Seveso seuil haut", contrainte: SEVESO },
  "icpe-seveso-bas": { libelle: "Installation classée Seveso seuil bas", contrainte: SEVESO },
  "icpe-autorisation": { libelle: "Installation classée soumise à autorisation", contrainte: ICPE },
  "icpe-enregistrement": { libelle: "Installation classée soumise à enregistrement", contrainte: ICPE },
  "sis": {
    libelle: "Secteur d'information sur les sols (SIS)",
    contrainte: "Sur un terrain du secteur : étude de sols, et attestation d'un bureau d'études certifié jointe à la demande de permis (code de l'environnement, L. 556-2).",
    lien: FICHE,
  },
  "sup-sols": { libelle: "Servitude d'utilité publique liée à la pollution des sols", contrainte: "Restrictions d'usage fixées par l'arrêté de servitude.", lien: FICHE },
  "site-pollue": {
    libelle: "Site pollué ou potentiellement pollué suivi par l'administration",
    contrainte: "Pollution connue de l'administration : état des sols à vérifier sur la fiche du site.",
    lien: FICHE,
  },
  "casias": {
    libelle: "Ancien site industriel ou activité de service (CASIAS)",
    contrainte: "Pollution possible des sols : diagnostic conseillé avant tout changement d'usage.",
    lien: FICHE,
  },
  "radon-3": {
    libelle: "Potentiel radon significatif (catégorie 3)",
    contrainte: "Mesure du radon obligatoire dans certains établissements recevant du public (code de la santé publique, R. 1333-33) ; dispositions constructives recommandées.",
  },
  "radon-2": {
    libelle: "Potentiel radon faible, avec des facteurs géologiques qui peuvent faciliter son transfert vers les bâtiments (catégorie 2)",
    contrainte: "Pas d'obligation propre à la catégorie ; dispositions constructives recommandées.",
  },
};

const ORDRE = Object.keys(CONTRAINTES_POLLUTIONS);
const el = (type, nom = "", detail = "") => ({ type, numero: "", nom, detail });
// Enregistrements d'une réponse paginée de l'API (data), liste vide si absents.
const donnees = (json) => (Array.isArray(json?.data) ? json.data.filter(Boolean) : []);
const lien = (adresse) => (/^https?:\/\//.test(texte(adresse)) ? { url: texte(adresse) } : {});
const fini = (n) => typeof n === "number" && Number.isFinite(n);

// Type d'une installation retenue, null sinon : Seveso d'abord, puis autorisation et enregistrement. « Non
// ICPE » et « Autres régimes » (hôtels, banques, parkings) sont écartés.
function typeInstallation(d) {
  const seveso = texte(d?.statutSeveso);
  if (/seuil haut/i.test(seveso)) return "icpe-seveso-haut";
  if (/seuil bas/i.test(seveso)) return "icpe-seveso-bas";
  return { Autorisation: "icpe-autorisation", Enregistrement: "icpe-enregistrement" }[texte(d?.regime)] ?? null;
}

/** Vrai pour une installation à signaler : Seveso, ou soumise à autorisation ou à enregistrement. */
export const installationRetenue = (d) => typeInstallation(d) !== null;

/** Point [x, y] en Lambert 93 d'une installation : coordonnées de l'API, à défaut longitude et latitude ; null sinon. */
export function pointInstallation(d) {
  if (texte(d?.systemeCoordonneesAIOT) === "2154" && fini(d.coordonneeXAIOT) && fini(d.coordonneeYAIOT)) return [d.coordonneeXAIOT, d.coordonneeYAIOT];
  return fini(d?.longitude) && fini(d?.latitude) ? versL93(d.longitude, d.latitude) : null;
}

/**
 * Installations classées (API installations_classees) : raison sociale, adresse et état d'activité. Un
 * point partagé par trois établissements ou plus de la réponse est un centre de zone : « localisation
 * approchée », sans géométrie mais `nonMesure` (aucune distance ne peut en être tirée, et l'établissement
 * n'est pas donné pour situé sur le terrain).
 */
export function classerInstallations(json) {
  const lus = donnees(json);
  const points = lus.map(pointInstallation);
  const partages = new Map();
  for (const p of points) if (p) partages.set(p.join(), (partages.get(p.join()) ?? 0) + 1);
  const elements = [];
  lus.forEach((d, i) => {
    const type = typeInstallation(d);
    if (!type) return;
    const p = points[i];
    const approchee = p && partages.get(p.join()) >= 3;
    const adresse = [d.adresse1, d.adresse2, d.adresse3, d.commune].map(texte).filter(Boolean).join(", ");
    const detail = [adresse, texte(d.etatActivite).toLowerCase(), approchee ? "localisation approchée" : ""].filter(Boolean).join(" ; ");
    elements.push({ ...el(type, texte(d.raisonSociale), detail), ...(p && !approchee ? { geometrie: { x: p[0], y: p[1] } } : { nonMesure: true }) });
  });
  return rangerElements(elements, ORDRE);
}

// Géométrie GeoJSON en WGS84 sous la forme ArcGIS en Lambert 93 : { x, y } ou { rings } (anneaux retournés :
// contour dans le sens horaire) ; null si elle est absente ou illisible.
function geometrieL93(g) {
  const point = (p) => (Array.isArray(p) && fini(p[0]) && fini(p[1]) ? versL93(p[0], p[1]) : null);
  if (g?.type === "Point") {
    const p = point(g.coordinates);
    return p ? { x: p[0], y: p[1] } : null;
  }
  const polygones = g?.type === "Polygon" ? [g.coordinates] : g?.type === "MultiPolygon" ? g.coordinates : null;
  if (!Array.isArray(polygones)) return null;
  const rings = [];
  for (const polygone of polygones) {
    for (const anneau of (Array.isArray(polygone) ? polygone : [])) {
      const points = (Array.isArray(anneau) ? anneau : []).map(point);
      if (points.length < 4 || points.some((p) => !p)) return null;
      rings.push(points.reverse());
    }
  }
  return rings.length ? { rings } : null;
}

/**
 * Sites et sols pollués (API ssp : casias, instructions, conclusions_sis, conclusions_sup) : secteurs
 * d'information sur les sols, servitudes, sites suivis par l'administration (ex-BASOL), anciens sites
 * industriels et activités de service, avec le lien vers leur fiche et leur géométrie (`nonMesure` sans elle).
 */
export function classerSolsPollues(json) {
  const site = (type, d, nom, suite) => {
    const geometrie = geometrieL93(d.geom);
    return { ...el(type, texte(nom), [texte(d.adresse), suite].filter(Boolean).join(" ; ")), ...lien(d.fiche_risque), ...(geometrie ? { geometrie } : { nonMesure: true }) };
  };
  const statut = (d) => texte(d.statut).toLowerCase();
  return rangerElements([
    ...donnees(json?.conclusions_sis).map((d) => site("sis", d, d.nom, "")),
    ...donnees(json?.conclusions_sup).map((d) => site("sup-sols", d, d.nom ?? d.nom_etablissement, "")),
    ...donnees(json?.instructions).map((d) => site("site-pollue", d, d.nom_etablissement, statut(d) ? `instruction ${statut(d)}` : "")),
    ...donnees(json?.casias).map((d) => site("casias", d, d.nom_etablissement, statut(d) === "indéterminé" ? "" : statut(d))),
  ], ORDRE);
}

/**
 * Radon (API radon, par communes) : catégorie la plus forte des communes rendues ; catégorie 1 : aucun
 * élément. Sur plusieurs communes, le nom de celles qui portent la catégorie retenue. Lève si aucune commune
 * n'est rendue ou si une catégorie est illisible : la carte ne peut alors pas dire « rien ».
 */
export function classerRadon(json) {
  const communes = donnees(json).map((d) => ({ classe: Number(d.classe_potentiel), nom: texte(d.libelle_commune) }));
  if (!communes.length || communes.some((c) => ![1, 2, 3].includes(c.classe))) throw new Error("potentiel radon illisible");
  const classe = Math.max(...communes.map((c) => c.classe));
  if (classe === 1) return [];
  const noms = communes.length > 1 ? communes.filter((c) => c.classe === classe).map((c) => c.nom).filter(Boolean) : [];
  const liste = noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)}` : noms.join("");
  return [el(`radon-${classe}`, liste)];
}
