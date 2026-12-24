// Cahier des prescriptions architecturales du PLUm (modification simplifiée n° 3) : dispositions qui complètent
// l'article 2.2 (aspect extérieur) des zones, commune par commune, résumées par sujet dans app/cpa-plum-1.js à
// app/cpa-plum-3.js, chargés à la demande. Quatorze communes n'en ont pas (le cahier les nomme).

export const CPA_PLUM = {
  nom: "Cahier des prescriptions architecturales du PLUm",
  approbation: "modification simplifiée n° 3 approuvée le 11 juillet 2025",
  reserve: "Résumé par sujet : le cahier, avec son nuancier métropolitain, fait seul foi.",
};

/** Sujets du cahier, dans l'ordre des tableaux. */
export const SUJETS_CPA = [
  "Volumétrie", "Façades", "Menuiseries et ouvertures", "Toitures", "Clôtures et murs", "Couleurs et matériaux",
  "Devantures et enseignes", "Équipements techniques", "Annexes et abords", "Équipements publics",
];

const COMMUNES = {};
let chargement = null;

/** Résumés de toutes les communes, chargés une fois ; un échec est retenté au prochain appel. */
export function chargerCpa() {
  chargement ??= Promise.all([import("./cpa-plum-1.js"), import("./cpa-plum-2.js"), import("./cpa-plum-3.js")])
    .then((modules) => { for (const m of modules) Object.assign(COMMUNES, m.COMMUNES); })
    .catch((e) => { chargement = null; throw e; });
  return chargement;
}

/** Résumés déjà chargés des communes de codes INSEE `codes`, dans leur ordre, sans doublon ni commune sans cahier. */
export function cpaDesCommunes(codes) {
  return [...new Set(codes ?? [])].filter((c) => COMMUNES[c]).map((c) => ({ code: c, ...COMMUNES[c] }));
}
