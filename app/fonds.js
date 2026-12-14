// Fonds de la carte en Lambert 93 (EPSG:2154), mémoire du choix, issue et délai d'un chargement.
// Module pur, sans ArcGIS : app/carte.js construit les couches à partir de ces descriptions.

/**
 * Fonds proposés, dans l'ordre du sélecteur. Le premier est le fond par défaut.
 * - aerien : orthophoto IGN, WMTS de la Géoplateforme, couche en Lambert 93 ;
 * - plan : fond de plan de la Métropole, service ArcGIS dynamique (MapServer).
 */
export const FONDS = [
  {
    id: "aerien",
    nom: "Photo aérienne",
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

/** Message d'un fond en cours de chargement (sans alerte). */
export function texteChargementFond(nom) {
  return `Chargement du fond ${nom}…`;
}

/**
 * Issue du chargement du fond `id` : { affiche, memoriser }.
 * - affiche : fond à l'écran ensuite (identifiant de FONDS, null si aucun) ;
 * - memoriser : fond à mémoriser, seulement après un chargement réussi (null sinon).
 * Un fond qui échoue laisse à l'écran celui qui y était ; si c'est lui qui échoue, ou si aucun fond
 * n'était affiché (démarrage), il n'y a plus de fond. `affiche` : fond à l'écran avant (null si aucun).
 */
export function issueChoixFond(affiche, id, reussi) {
  if (reussi) return { affiche: id, memoriser: id };
  return { affiche: affiche === id ? null : affiche, memoriser: null };
}

/** Délai de chargement d'un fond, en ms : au-delà, le fond est tenu pour injoignable. */
export const DELAI_FOND_MS = 15000;

/**
 * Rend la promesse de charger(signal), rejetée au bout de `ms` millisecondes si elle n'est pas encore
 * tenue ; le signal (AbortSignal) passé à charger est alors interrompu. La minuterie est annulée dès
 * que la promesse est tenue ou rejetée.
 */
export function sousDelai(charger, ms) {
  const controle = new AbortController();
  let minuterie;
  const delai = new Promise((_, rejeter) => {
    minuterie = setTimeout(() => {
      const erreur = new Error(`délai de ${ms} ms dépassé`);
      controle.abort(erreur);
      rejeter(erreur);
    }, ms);
  });
  const chargement = new Promise(tenir => tenir(charger(controle.signal)));   // une exception devient un rejet
  return Promise.race([chargement, delai]).finally(() => clearTimeout(minuterie));
}
