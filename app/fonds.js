// Fonds de la carte en Lambert 93 (EPSG:2154) et mémoire du choix. Module pur, sans ArcGIS :
// app/carte.js construit les couches à partir de ces descriptions.

/**
 * Fonds proposés, dans l'ordre du sélecteur. Le premier est le fond par défaut.
 * - aerien : orthophoto IGN, WMTS de la Géoplateforme, couche en Lambert 93 ;
 * - plan : fond de plan de la Métropole, service ArcGIS dynamique (MapServer).
 */
export const FONDS = [
  {
    id: "aerien",
    nom: "Aérien",
    type: "wmts",
    url: "https://data.geopf.fr/wmts",
    couche: "HR.ORTHOIMAGERY.ORTHOPHOTOS.L93",
    attribution: "IGN",
  },
  {
    id: "plan",
    nom: "Plan",
    type: "map-image",
    url: "https://cartes.nicecotedazur.org/heberge/rest/services/Fond_de_plan/MapServer",
    attribution: "Métropole Nice Côte d'Azur",
  },
];

/** Clé localStorage du fond choisi (valeurs : identifiants de FONDS). */
export const CLE_FOND = "carto-projets.fond";

const FOND_DEFAUT = FONDS[0].id;

/** Fond mémorisé dans stockage (localStorage) ; le fond par défaut si absent, inconnu ou illisible. */
export function fondMemorise(stockage) {
  let valeur = null;
  try { valeur = stockage?.getItem(CLE_FOND); } catch { /* stockage refusé (navigation privée) */ }
  return FONDS.some((f) => f.id === valeur) ? valeur : FOND_DEFAUT;
}

/** Mémorise le fond choisi ; sans effet si le stockage est absent ou refuse l'écriture. */
export function memoriserFond(stockage, id) {
  try { stockage?.setItem(CLE_FOND, id); } catch { /* stockage refusé ou plein : choix non retenu */ }
}

/** Message d'un fond qui ne se charge pas. */
export function texteFondInjoignable(nom) {
  return `Fond ${nom} injoignable : choisissez l'autre fond.`;
}
