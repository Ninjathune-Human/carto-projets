// Enjeux de la note : correspondance des cartes et des enjeux (spec de la note d'enjeux), synthèse d'une
// lecture de l'emprise par enjeu. Module pur, sans ArcGIS ni réseau.

import { CALQUES } from "./calques.js";

/** Enjeux dans l'ordre de la note, avec leurs cartes (le cadastre sert au contexte, pas à un enjeu). */
export const ENJEUX = [
  { id: "urbanisme", intitule: "Urbanisme", cartes: ["plum"] },
  { id: "biodiversite", intitule: "Biodiversité et milieux naturels", cartes: ["natura2000", "znieff", "continuite"] },
  { id: "eau", intitule: "Ressource en eau", cartes: ["captages"] },
  { id: "inondation", intitule: "Risque inondation", cartes: ["ppri", "submersion"] },
  { id: "sismique", intitule: "Risque sismique", cartes: ["sismicite", "pprsismique"] },
  { id: "sols", intitule: "Sols et autres risques naturels", cartes: ["argiles", "cavites", "mvt", "pprmvt"] },
  { id: "incendie", intitule: "Risques incendie et technologique", cartes: ["pprif", "pprt"] },
  { id: "servitudes", intitule: "Servitudes", cartes: ["aerien", "radio", "gaz", "electricite"] },
  { id: "patrimoine", intitule: "Patrimoine", cartes: ["monuments", "sites", "spr"] },
  { id: "nuisances", intitule: "Nuisances", cartes: ["peb"] },
];

const NOMS = Object.fromEntries(CALQUES.map((c) => [c.id, c.nom]));
const COUVERTURES = Object.fromEntries(CALQUES.map((c) => [c.id, c.couverture ?? null]));
// Les cartes à couverture partielle (couverture : NICE_SEULEMENT) ne couvrent que Nice.
const INSEE_NICE = "06088";

// État d'une carte lue : releve (un élément, proches compris ; PLUm : une zone ou une prescription),
// injoignable (erreur, ou absente du résultat), hors-couverture (rien de lu par une carte limitée à Nice
// sur des parcelles toutes hors de Nice), rien.
function etatCarte(r, couverture, horsNice) {
  if (!r || r.erreur) return "injoignable";
  const releve = r.elements ? r.elements.length > 0 : (r.zones?.length ?? 0) + (r.prescriptions?.length ?? 0) > 0;
  if (releve) return "releve";
  return couverture && horsNice ? "hors-couverture" : "rien";
}

/**
 * Synthèse par enjeu d'un résultat de lireEmprise : [{ id, intitule, etat, cartes: [{ id, nom, etat,
 * couverture, resultat }] }]. Un enjeu est relevé si une de ses cartes l'est, sinon injoignable si une
 * carte l'est, sinon hors-couverture si une carte l'est, sinon rien. Les communes viennent des parcelles
 * du cadastre ; inconnues, les cartes limitées à Nice disent « rien », avec leur mention de couverture, que
 * seul un site entièrement à Nice n'a pas.
 */
export function syntheseEnjeux(resultat) {
  const parcelles = resultat.cadastre?.parcelles;
  const connues = Array.isArray(parcelles) && parcelles.length > 0;
  const horsNice = connues && !parcelles.some((p) => p.commune === INSEE_NICE);
  const toutNice = connues && parcelles.every((p) => p.commune === INSEE_NICE);
  const premier = (lues) => ["releve", "injoignable", "hors-couverture"].find((e) => lues.some((c) => c.etat === e)) ?? "rien";
  return ENJEUX.map(({ id, intitule, cartes }) => {
    const lues = cartes.map((c) => ({
      id: c, nom: NOMS[c], etat: etatCarte(resultat[c], COUVERTURES[c], horsNice), couverture: toutNice ? null : COUVERTURES[c], resultat: resultat[c] ?? null,
    }));
    return { id, intitule, etat: premier(lues), cartes: lues };
  });
}
