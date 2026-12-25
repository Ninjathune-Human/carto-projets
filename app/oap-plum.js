// Orientations d'aménagement et de programmation (OAP) du PLUm, modification simplifiée n° 3 : orientations de
// chaque OAP sectorielle résumées par sujet (app/oap-plum-1.js à -5.js), retrouvées par le libellé du périmètre
// lu sur le service (sous-couche 49, LIB_VAL1), orientations communes à toutes les OAP sectorielles et OAP
// thématiques qu'elles doivent respecter. Données chargées à la demande.

export const OAP_PLUM = {
  nom: "Orientations d'aménagement et de programmation du PLUm",
  approbation: "modification simplifiée n° 3 approuvée le 11 juillet 2025",
  reserve: "Le projet doit être compatible avec ces orientations ; résumé par sujet, l'OAP et ses schémas font seuls foi.",
};

export const COUCHE_OAP = 49;

/** Sujets des OAP sectorielles, dans l'ordre des tableaux. */
export const SUJETS_OAP = [
  "Vocation et programme", "Organisation et formes urbaines", "Hauteurs et densité", "Desserte et stationnement",
  "Paysage et espaces verts", "Environnement et risques", "Phasage et conditions d'ouverture",
];

// Libellés du service qui désignent des secteurs d'une même OAP.
const ALIAS = { "La Pinée (Le Broc)": "Les Castellas (Le Broc)", "Plan de l'Estéron (Le Broc)": "Les Castellas (Le Broc)" };
// OAP thématiques reprises dans la note : les deux que toute OAP sectorielle doit respecter, puis le commerce.
const THEMATIQUES_COMMUNES = ["OAP Climat Air Énergie Eau", "OAP Mobilité générale", "OAP Commerce"];

const DONNEES = { OAP: {}, GENERALES: {}, THEMATIQUES: {} };
let chargement = null;

/** OAP chargées une fois ; un échec est retenté au prochain appel. */
export function chargerOap() {
  chargement ??= Promise.all([1, 2, 3, 4, 5].map((n) => import(`./oap-plum-${n}.js`)))
    .then((modules) => {
      for (const m of modules) {
        Object.assign(DONNEES.OAP, m.OAP);
        Object.assign(DONNEES.GENERALES, m.GENERALES ?? {});
        Object.assign(DONNEES.THEMATIQUES, m.THEMATIQUES ?? {});
      }
    })
    .catch((e) => { chargement = null; throw e; });
  return chargement;
}

/** Clé de l'OAP d'un libellé de périmètre du service. */
export const cleOap = (libelle) => ALIAS[libelle] ?? libelle;

/**
 * OAP déjà chargées des périmètres lus (prescriptions de la sous-couche 49), sans doublon, dans l'ordre de
 * lecture : [{ cle, nom, commune, pages, orientations }] ; un libellé inconnu est ignoré.
 */
export function oapDesPrescriptions(prescriptions) {
  const cles = [...new Set((prescriptions ?? []).filter((p) => p.couche === COUCHE_OAP).map((p) => cleOap(p.details?.[0] ?? "")))];
  return cles.filter((c) => DONNEES.OAP[c]).map((c) => ({ cle: c, ...DONNEES.OAP[c] }));
}

/** Orientations communes à toutes les OAP sectorielles et OAP thématiques qu'elles doivent respecter. */
export function orientationsCommunes() {
  return {
    generales: DONNEES.GENERALES,
    thematiques: THEMATIQUES_COMMUNES.filter((t) => DONNEES.THEMATIQUES[t]).map((t) => ({ nom: t, ...DONNEES.THEMATIQUES[t] })),
  };
}
