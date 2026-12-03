// Calques de la carte (PLUm et cadastre de la Métropole) en Lambert 93 : description, ordre de pose,
// mémoire de ceux qui sont allumés. Module pur, sans ArcGIS : app/carte.js construit les couches.

/**
 * Calques proposés, dans l'ordre des boutons du panneau.
 * - masquer : sous-couches du service à ne pas afficher ;
 * - attribution : crédit à afficher, null pour laisser celui du service.
 */
export const CALQUES = [
  {
    id: "plum",
    nom: "PLUm",
    url: "https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer",
    masquer: [84],   // groupe « FOND DE PLAN » (84, sous-couches 85 à 93)
    opacite: 0.8,
    attribution: "Métropole Nice Côte d'Azur",
  },
  {
    id: "cadastre",
    nom: "Cadastre",
    url: "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer",
    masquer: [],
    opacite: 1,
    attribution: null,
  },
];

/** Ordre de pose sur la carte, de bas en haut. */
export const ORDRE_CARTE = ["cadastre", "plum"];

/**
 * Index d'insertion du calque `id` parmi les calques déjà posés : nombre de calques de `affiches`
 * placés sous lui dans ORDRE_CARTE. Les calques restent tout en bas des couches de la carte
 * (sous les projets), quel que soit l'ordre d'allumage.
 */
export function indexCalque(id, affiches) {
  const rang = ORDRE_CARTE.indexOf(id);
  return affiches.filter((autre) => ORDRE_CARTE.indexOf(autre) < rang).length;
}

/** Clé localStorage des calques allumés (valeur : liste JSON d'identifiants de CALQUES). */
export const CLE_CALQUES = "carto-projets.calques";

/** Calques mémorisés allumés, dans l'ordre de CALQUES, sans doublon ; [] si absent ou illisible. */
export function calquesMemorises(stockage) {
  let ids = null;
  try { ids = JSON.parse(stockage?.getItem(CLE_CALQUES)); } catch { /* stockage refusé ou JSON illisible */ }
  if (!Array.isArray(ids)) return [];
  return CALQUES.map((c) => c.id).filter((id) => ids.includes(id));
}

/** Mémorise les calques allumés ; sans effet si le stockage est absent ou refuse l'écriture. */
export function memoriserCalques(stockage, ids) {
  try { stockage?.setItem(CLE_CALQUES, JSON.stringify(ids)); } catch { /* stockage refusé ou plein : choix non retenu */ }
}

/** Message d'un calque qui ne se charge pas. */
export function texteCalqueInjoignable(nom) {
  return `Calque ${nom} injoignable.`;
}
