// Cartes thématiques de la Métropole (PLUm, cadastre, patrimoine, servitudes) en Lambert 93 : description,
// ordre de pose, mémoire de celles qui sont allumées. Module pur, sans ArcGIS : app/carte.js construit les
// couches, app/lecture.js interroge les cartes qui ont un classement. Ajouter une carte = une entrée de
// CALQUES (et son id dans ORDRE_CARTE).

import { classerMonuments, classerSites, classerSpr } from "./patrimoine.js";
import { classerElectricite, classerGaz, classerAerien, classerForets, classerCaptages, classerPpr } from "./servitudes.js";

const SERVEUR = "https://cartes.nicecotedazur.org/";
const SERV = SERVEUR + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
const SPR = SERVEUR + "heberge/rest/services/PLU/AVAP_SPR/MapServer";
const ATTRIBUTION = "Métropole Nice Côte d'Azur";

/** Sous-couches du PLUm lues au toucher : 0 à 83 (hors fond de plan), puis 95 et 96. */
export const COUCHES_PLUM = [...Array(84).keys(), 95, 96];

export const MENTION_UDAP = "Indicatif, à confirmer auprès de l'UDAP 06";
export const MENTION_SERVITUDE = "Indicatif, à confirmer auprès du gestionnaire de la servitude";

// Carte lue : identify sur services[0] (couches), résultats classés par `classer`. Les cartes du service
// Servitudes sont dessinées par entités (voir CALQUES).
const carteLue = (id, nom, groupe, url, couches, classer, vide, mention, { tolerance, etiquettes } = {}) => ({
  id, nom, groupe,
  services: [{ url, couches, ...(url === SERV ? { entites: true } : {}), ...(etiquettes ? { etiquettes } : {}) }],
  opacite: 0.8, attribution: ATTRIBUTION, classer, vide, mention, ...(tolerance ? { tolerance } : {}),
});

/**
 * Cartes proposées, dans l'ordre des boutons du panneau. Une carte est posée comme un groupe de
 * couches : une par service, ou une par sous-couche pour un service dessiné par entités.
 * - groupe : titre de la section du panneau ;
 * - services : { url, couches?, entites?, etiquettes? } ; couches = sous-couches lues au toucher (et
 *   dessinées si entites) ; sans entites, le service s'affiche en entier : les services en cache de la
 *   Métropole (PLU_Servitudes, PLUm) dessinent toutes leurs couches quel que soit le filtre demandé
 *   (constaté le 3 décembre 2026). entites : dessiné par le navigateur, une couche d'entités par
 *   sous-couche de couches, la première listée en haut ; etiquettes = { sous-couche: champ affiché } ;
 * - opacite : appliquée au groupe ;
 * - attribution : crédit à afficher, null pour laisser celui des services ;
 * - classer(results) : éléments { type, numero, nom, detail } d'un identify sur services[0] ; absent
 *   pour les cartes lues autrement (PLUm, cadastre) ;
 * - vide : texte de la fiche sans élément ; mention : réserve affichée sous les éléments ;
 * - tolerance : tolérance d'identify en pixels (3 par défaut).
 */
export const CALQUES = [
  { id: "plum", nom: "PLUm", groupe: "Urbanisme", services: [{ url: SERVEUR + "heberge2/rest/services/PLU/PLUm/MapServer", couches: COUCHES_PLUM }], opacite: 0.8, attribution: ATTRIBUTION },
  { id: "cadastre", nom: "Cadastre", groupe: "Urbanisme", services: [{ url: SERVEUR + "heberge2/rest/services/Cadastre/Cadastre/MapServer" }], opacite: 1, attribution: null },
  carteLue("monuments", "Monuments historiques", "Patrimoine", SERV, [0, 21], classerMonuments, "Aucun monument historique", MENTION_UDAP,
    { etiquettes: { 0: "IDENT" } }),
  carteLue("sites", "Sites classés et inscrits", "Patrimoine", SERV, [22], classerSites, "Aucun site classé ou inscrit", MENTION_UDAP,
    { etiquettes: { 22: "IDENT" } }),
  carteLue("spr", "Site patrimonial remarquable", "Patrimoine", SPR, [0], classerSpr, "Aucun site patrimonial remarquable", MENTION_UDAP),
  carteLue("electricite", "Électricité et radioélectricité", "Servitudes", SERV, [28, 29, 30, 31], classerElectricite, "Aucune servitude électrique ou radioélectrique", MENTION_SERVITUDE),
  carteLue("gaz", "Gaz", "Servitudes", SERV, [26, 27], classerGaz, "Aucune servitude de gaz", MENTION_SERVITUDE),
  carteLue("aerien", "Aérien", "Servitudes", SERV, [32, 33, 34], classerAerien, "Aucune servitude aéronautique", MENTION_SERVITUDE),
  carteLue("forets", "Bois et forêts", "Servitudes", SERV, [20], classerForets, "Aucune forêt relevant du régime forestier", MENTION_SERVITUDE),
  carteLue("captages", "Captages d'eau", "Servitudes", SERV, [23], classerCaptages, "Aucun périmètre de captage", MENTION_SERVITUDE),
  carteLue("ppr-paillon", "PPR du Paillon", "Servitudes", SERV, [25], classerPpr, "Aucune cote de référence à moins de 25 m",
    "PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur", { tolerance: 95 }),
];

/** Cartes par groupe, dans l'ordre de première apparition : [{ nom, calques }]. */
export function groupesCalques(calques = CALQUES) {
  const groupes = [];
  for (const c of calques) {
    let g = groupes.find((x) => x.nom === c.groupe);
    if (!g) groupes.push(g = { nom: c.groupe, calques: [] });
    g.calques.push(c);
  }
  return groupes;
}

/**
 * Couches d'entités d'un service dessiné par entités, de bas en haut : [{ url, etiquette }], où
 * etiquette est le champ affiché sur la carte ou null. La première sous-couche de `couches` est la
 * plus haute, comme dans la table du service.
 */
export function couchesDessinees(service) {
  return [...service.couches].reverse().map((id) => ({ url: `${service.url}/${id}`, etiquette: service.etiquettes?.[id] ?? null }));
}

/** Ordre de pose sur la carte, de bas en haut. */
export const ORDRE_CARTE = ["cadastre", "spr", "sites", "monuments", "forets", "captages", "gaz", "ppr-paillon", "aerien", "electricite", "plum"];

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
