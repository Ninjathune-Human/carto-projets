// Calques de la carte (PLUm, cadastre et patrimoine de la Métropole) en Lambert 93 : description, ordre de pose,
// mémoire de ceux qui sont allumés. Module pur, sans ArcGIS : app/carte.js construit les couches.

const SERVEUR = "https://cartes.nicecotedazur.org/";

/**
 * Calques proposés, dans l'ordre des boutons du panneau. Un calque est posé comme un groupe de
 * couches, une par service.
 * - services : { url, masquer } ; masquer = sous-couches du service à ne pas afficher ;
 * - opacite : appliquée au groupe ;
 * - attribution : crédit à afficher, null pour laisser celui des services.
 */
export const CALQUES = [
  {
    id: "plum",
    nom: "PLUm",
    services: [
      { url: SERVEUR + "heberge2/rest/services/PLU/PLUm/MapServer", masquer: [84] }, // groupe « FOND DE PLAN » (84, sous-couches 85 à 93)
    ],
    opacite: 0.8,
    attribution: "Métropole Nice Côte d'Azur",
  },
  {
    id: "cadastre",
    nom: "Cadastre",
    services: [
      { url: SERVEUR + "heberge2/rest/services/Cadastre/Cadastre/MapServer", masquer: [] },
    ],
    opacite: 1,
    attribution: null,
  },
  {
    id: "patrimoine",
    nom: "Patrimoine",
    services: [
      { url: SERVEUR + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer", masquer: [20, 23, 24, 7, 10, 13, 30, 31, 32, 19] },
      { url: SERVEUR + "heberge/rest/services/PLU/AVAP_SPR/MapServer", masquer: [] },
    ],
    opacite: 0.8,
    attribution: "Métropole Nice Côte d'Azur",
  },
];

/** Ordre de pose sur la carte, de bas en haut. */
export const ORDRE_CARTE = ["cadastre", "patrimoine", "plum"];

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
