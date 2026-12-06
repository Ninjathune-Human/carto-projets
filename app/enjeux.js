// Enjeux de la note : correspondance des cartes et des enjeux (spec de la note d'enjeux), synthèse d'une
// lecture de l'emprise par enjeu. Module pur, sans ArcGIS ni réseau.

import { CALQUES } from "./calques.js";

/** Enjeux dans l'ordre de la note, avec leurs cartes (le cadastre sert au contexte, pas à un enjeu). */
export const ENJEUX = [
  { id: "urbanisme", intitule: "Urbanisme", cartes: ["plum"] },
  { id: "biodiversite", intitule: "Biodiversité et milieux naturels", cartes: ["natura2000", "znieff", "continuite"] },
  { id: "eau", intitule: "Ressource en eau", cartes: ["captages"] },
  { id: "inondation", intitule: "Risque inondation", cartes: ["ppri", "submersion"] },
  { id: "sismique", intitule: "Risque sismique", cartes: ["sismicite"] },
  { id: "sols", intitule: "Sols et autres risques naturels", cartes: ["argiles", "cavites", "mvt", "pprmvt"] },
  { id: "incendie", intitule: "Risques incendie et technologique", cartes: ["pprif", "pprt"] },
  { id: "servitudes", intitule: "Servitudes", cartes: ["aerien", "radio", "gaz", "electricite"] },
  { id: "patrimoine", intitule: "Patrimoine", cartes: ["monuments", "sites", "spr"] },
  { id: "nuisances", intitule: "Nuisances", cartes: ["peb"] },
];

const NOMS = Object.fromEntries(CALQUES.map((c) => [c.id, c.nom]));

// État d'une carte lue : releve (un élément, proches compris ; PLUm : une zone ou une prescription),
// injoignable (erreur, ou absente du résultat), rien.
function etatCarte(r) {
  if (!r || r.erreur) return "injoignable";
  const releve = r.elements ? r.elements.length > 0 : (r.zones?.length ?? 0) + (r.prescriptions?.length ?? 0) > 0;
  return releve ? "releve" : "rien";
}

/**
 * Synthèse par enjeu d'un résultat de lireEmprise : [{ id, intitule, etat, cartes: [{ id, nom, etat,
 * resultat }] }]. Un enjeu est relevé si une de ses cartes l'est, sinon injoignable si une carte l'est,
 * sinon rien.
 */
export function syntheseEnjeux(resultat) {
  return ENJEUX.map(({ id, intitule, cartes }) => {
    const lues = cartes.map((c) => ({ id: c, nom: NOMS[c], etat: etatCarte(resultat[c]), resultat: resultat[c] ?? null }));
    const etat = lues.some((c) => c.etat === "releve") ? "releve" : lues.some((c) => c.etat === "injoignable") ? "injoignable" : "rien";
    return { id, intitule, etat, cartes: lues };
  });
}
