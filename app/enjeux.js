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

// Près de l'aéroport (site sous le plan d'exposition au bruit), une carte Aérien vide est à vérifier : la
// donnée de la Métropole ne porte pas les surfaces de dégagement qui y plafonnent la hauteur.
const REMARQUE_AERIEN = "aucune servitude dans la donnée de la Métropole, hauteur maximale des constructions et des grues à vérifier auprès de la DGAC (site dans le périmètre du plan d'exposition au bruit de l'aéroport)";
const DISPOSITION_AERIEN = "La hauteur des constructions et des grues sera vérifiée auprès de la DGAC au regard du plan de servitudes aéronautiques de l'aéroport Nice Côte d'Azur";

/**
 * Synthèse par enjeu d'un résultat de lireEmprise : [{ id, intitule, etat, cartes: [{ id, nom, etat,
 * couverture, resultat }] }]. Un enjeu est relevé si une de ses cartes l'est, sinon injoignable si une
 * carte l'est, sinon hors-couverture si une carte l'est, sinon rien. Les communes viennent des parcelles
 * du cadastre ; inconnues, les cartes limitées à Nice disent « rien », avec leur mention de couverture, que
 * seul un site entièrement à Nice n'a pas. Une carte « a-verifier » (Aérien vide sous le PEB) porte une
 * remarque et une disposition ; son enjeu est « a-verifier » s'il n'a rien de relevé ni d'injoignable (une
 * carte injoignable garde l'invitation à relire).
 */
export function syntheseEnjeux(resultat) {
  const parcelles = resultat.cadastre?.parcelles;
  const connues = Array.isArray(parcelles) && parcelles.length > 0;
  const horsNice = connues && !parcelles.some((p) => p.commune === INSEE_NICE);
  const toutNice = connues && parcelles.every((p) => p.commune === INSEE_NICE);
  const premier = (lues) => ["releve", "injoignable", "a-verifier", "hors-couverture"].find((e) => lues.some((c) => c.etat === e)) ?? "rien";
  const sousPeb = etatCarte(resultat.peb, null, horsNice) === "releve";
  return ENJEUX.map(({ id, intitule, cartes }) => {
    const lues = cartes.map((c) => {
      const carte = {
        id: c, nom: NOMS[c], etat: etatCarte(resultat[c], COUVERTURES[c], horsNice), couverture: toutNice ? null : COUVERTURES[c], resultat: resultat[c] ?? null,
      };
      return c === "aerien" && carte.etat === "rien" && sousPeb
        ? { ...carte, etat: "a-verifier", remarque: REMARQUE_AERIEN, disposition: DISPOSITION_AERIEN } : carte;
    });
    return { id, intitule, etat: premier(lues), cartes: lues };
  });
}
