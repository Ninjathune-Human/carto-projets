// Risques et bruit : classement en éléments typés des réponses de l'API Géorisques (argiles, sismicité,
// cavités souterraines, mouvements de terrain recensés) et des résultats d'identify du plan d'exposition
// au bruit (PEB) de l'aéroport Nice Côte d'Azur, publié dans le PLUm de la Métropole, et de la
// submersion marine (porter-à-connaissance de l'État, service PPR de la Métropole).
// Module pur, sans ArcGIS ni réseau. app/lecture.js lit les services, app/fiche.js affiche le résultat.

import { texte, rangerElements } from "./patrimoine.js";

const ELAN = "Étude géotechnique préalable à la vente d'un terrain constructible ; étude de conception ou dispositions constructives pour une maison individuelle (loi ELAN).";
const PARASISMIQUE_II = "Règles parasismiques pour les bâtiments neufs de catégorie d'importance II à IV, maisons individuelles comprises (arrêté du 22 octobre 2010).";
const PARASISMIQUE_III = "Règles parasismiques pour les bâtiments neufs de catégorie d'importance III et IV (arrêté du 22 octobre 2010).";
const PEB_FORT = "Logements interdits, sauf ceux nécessaires à l'activité aéronautique ou liés à elle ; zone de bruit fort.";

/** Types de risque : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES_RISQUES = {
  "argiles-forte": { libelle: "Exposition forte au retrait-gonflement des argiles", contrainte: ELAN },
  "argiles-moyenne": { libelle: "Exposition moyenne au retrait-gonflement des argiles", contrainte: ELAN },
  "argiles-faible": {
    libelle: "Exposition faible au retrait-gonflement des argiles",
    contrainte: "Pas d'obligation liée à la loi ELAN ; dispositions constructives recommandées.",
  },
  "argiles": { libelle: "Retrait-gonflement des argiles", contrainte: "Exposition à vérifier sur Géorisques." },
  "cavite": { libelle: "Cavité souterraine", contrainte: "Vide souterrain possible : à prendre en compte dans l'étude de sol du projet." },
  "mvt": { libelle: "Mouvement de terrain", contrainte: "Instabilité possible du terrain : à prendre en compte dans l'étude de sol du projet." },
  "sismicite-5": { libelle: "Zone de sismicité 5 (forte)", contrainte: PARASISMIQUE_II },
  "sismicite-4": { libelle: "Zone de sismicité 4 (moyenne)", contrainte: PARASISMIQUE_II },
  "sismicite-3": { libelle: "Zone de sismicité 3 (modérée)", contrainte: PARASISMIQUE_II },
  "sismicite-2": { libelle: "Zone de sismicité 2 (faible)", contrainte: PARASISMIQUE_III },
  "sismicite-1": { libelle: "Zone de sismicité 1 (très faible)", contrainte: "Pas de règle parasismique pour les bâtiments à risque normal." },
  "peb-a": { libelle: "Zone A du plan d'exposition au bruit", contrainte: PEB_FORT },
  "peb-b": { libelle: "Zone B du plan d'exposition au bruit", contrainte: PEB_FORT },
  "peb-c": {
    libelle: "Zone C du plan d'exposition au bruit",
    contrainte: "Constructions individuelles non groupées admises dans les secteurs déjà urbanisés et desservis, sans forte hausse de capacité d'accueil.",
  },
  "peb-d": { libelle: "Zone D du plan d'exposition au bruit", contrainte: "Constructions admises, avec isolation acoustique renforcée (L. 112-12)." },
  "peb": { libelle: "Zone du plan d'exposition au bruit", contrainte: "Règles du PEB selon la zone (code de l'urbanisme, L. 112-10)." },
  "submersion": {
    libelle: "Zone exposée à la submersion marine",
    contrainte: "Porter-à-connaissance de l'État, pris en compte par l'article R. 111-2 du code de l'urbanisme : projet refusé ou soumis à prescriptions selon le niveau marin.",
  },
};

const ORDRE = Object.keys(CONTRAINTES_RISQUES);
const EXPOSITIONS = { 1: "argiles-faible", 2: "argiles-moyenne", 3: "argiles-forte" };

const el = (type, nom = "", detail = "") => ({ type, numero: "", nom, detail });

// Enregistrements d'une réponse paginée de l'API (data), liste vide si absents.
const donnees = (json) => (Array.isArray(json?.data) ? json.data.filter(Boolean) : []);

/** Argiles (API rga) : exposition 1, 2 ou 3 ; autre code : libellé de l'API ; réponse vide (null) : aucun élément. */
export function classerArgiles(json) {
  const code = String(json?.codeExposition ?? "").trim();
  if (EXPOSITIONS[code]) return [el(EXPOSITIONS[code])];
  const exposition = texte(json?.exposition);
  return exposition ? [el("argiles", exposition)] : [];
}

/** Sismicité (API zonage_sismique) : zone 1 à 5 du premier enregistrement. */
export function classerSismicite(json) {
  const zone = String(donnees(json)[0]?.code_zone ?? "").trim();
  return /^[1-5]$/.test(zone) ? [el(`sismicite-${zone}`)] : [];
}

/** Cavités souterraines (API cavites) : nom et type, dans l'ordre de l'API. */
export function classerCavites(json) {
  return rangerElements(donnees(json).map((d) => el("cavite", texte(d.nom), texte(d.type))), ORDRE);
}

// Date d'un mouvement selon sa précision : JJ/MM/AAAA, MM/AAAA ou AAAA ; "" si inconnue ou mal formée.
function dateMouvement({ date_debut, precision_date }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texte(date_debut));
  if (!m) return "";
  const [, a, mo, j] = m;
  return { Jour: `${j}/${mo}/${a}`, Mois: `${mo}/${a}`, "Année": a }[texte(precision_date)] ?? "";
}

/** Mouvements de terrain recensés (API mvt) : type, lieu et date s'ils sont connus. */
export function classerMouvements(json) {
  return rangerElements(donnees(json).map((d) =>
    el("mvt", texte(d.type), [texte(d.lieu), dateMouvement(d)].filter(Boolean).join(", "))), ORDRE);
}

/** PEB (sous-couche 3 du PLUm) : zone A à D selon TXT (« Zone B »), niveau de bruit (LIB_VAL1) en détail. */
export function classerPeb(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== 3) continue;
    const a = r.attributes || {};
    const zone = texte(a.TXT);
    const lettre = /^zone ([abcd])$/i.exec(zone)?.[1].toLowerCase();
    elements.push(lettre ? el(`peb-${lettre}`, "", texte(a.LIB_VAL1)) : el("peb", zone, texte(a.LIB_VAL1)));
  }
  return rangerElements(elements, ORDRE);
}

const FORMAT_NIVEAU = new Intl.NumberFormat("fr", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Niveaux « actuel - 2100 » (« 1,71704 - 2,11704 ») en phrase, arrondis au centimètre ; texte tel quel s'il est illisible.
function niveauxMarins(valeur) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*$/.exec(valeur);
  if (!m) return valeur;
  const [actuel, futur] = [m[1], m[2]].map((v) => FORMAT_NIVEAU.format(Number(v.replace(",", "."))));
  return `Niveau marin : ${actuel} m aujourd'hui, ${futur} m en 2100`;
}

/**
 * Submersion marine (couche 9 du service PPR) : type de secteur (plage, port ; « autre » omis) et niveaux
 * marins. Attributs d'identify par alias, dont « Niveau actuel - Niveau 2100 » suivi d'une espace.
 */
export function classerSubmersion(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== 9) continue;
    const a = r.attributes || {};
    const cle = Object.keys(a).find((k) => /^niveau actuel/i.test(k.trim()));
    const type = texte(a.Type);
    elements.push(el("submersion", type === "autre" ? "" : type, niveauxMarins(texte(cle ? a[cle] : ""))));
  }
  return rangerElements(elements, ORDRE);
}
