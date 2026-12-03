// Servitudes d'utilité publique : classement des résultats d'identify des services
// de servitudes (électricité, gaz, aérien, forêts, captages, PPR) en éléments typés.
// Module pur, sans ArcGIS ni réseau. app/lecture.js lit les services, app/fiche.js affiche le résultat.

import { texte, rangerElements } from "./patrimoine.js";

const TEXTE_PPR = "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.";
const TEXTE_LIGNE = "Servitudes d'appui, de passage et d'élagage au profit de l'exploitant (RTE ou Enedis). Avant travaux : DT-DICT et distances de sécurité aux conducteurs.";

/** Types de servitude : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES_SERVITUDES = {
  "ligne-aerienne": { libelle: "Ligne électrique aérienne (I4)", contrainte: TEXTE_LIGNE },
  "ligne-souterraine": { libelle: "Ligne électrique souterraine (I4)", contrainte: TEXTE_LIGNE },
  "ligne": { libelle: "Ligne électrique (I4)", contrainte: TEXTE_LIGNE },
  "corridor-electrique": { libelle: "Corridor de 50 m d'une ligne électrique (I4)", contrainte: TEXTE_LIGNE },
  "zone-ligne": { libelle: "Zone de protection d'une ligne électrique (I4)", contrainte: TEXTE_LIGNE },
  "pt1": {
    libelle: "Protection radioélectrique contre les perturbations (PT1)",
    contrainte: "Interdiction de produire ou de propager des perturbations électromagnétiques gênant le centre ; en zone de garde, matériel électrique soumis à autorisation.",
  },
  "pt2": {
    libelle: "Protection radioélectrique contre les obstacles (PT2)",
    contrainte: "Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés.",
  },
  "canalisation-gaz": {
    libelle: "Canalisation de gaz (I3)",
    contrainte: "Bande non aedificandi et non sylvandi le long de la canalisation ; consulter l'exploitant avant tout projet, DT-DICT avant travaux.",
  },
  "zone-gaz": {
    libelle: "Zone tampon d'une canalisation de gaz (I3)",
    contrainte: "Tout projet fait l'objet d'une demande de renseignements auprès de l'exploitant ; les zones d'effets (I1) peuvent interdire certains ERP et IGH.",
  },
  "t5": {
    libelle: "Servitude aéronautique de dégagement (T5)",
    contrainte: "Hauteur des constructions, plantations et obstacles limitée par le plan de servitudes aéronautiques ; avis de l'aviation civile.",
  },
  "t4": {
    libelle: "Servitude aéronautique de balisage (T4)",
    contrainte: "Balisage des obstacles imposé par l'aviation civile.",
  },
  "foret": {
    libelle: "Forêt relevant du régime forestier (A1)",
    contrainte: "Articles du code forestier fondant la servitude A1 abrogés en 2012, sauf à Mayotte ; se renseigner auprès de l'ONF.",
  },
  "captage-rapproche": {
    libelle: "Périmètre de protection rapprochée d'un captage (AS1)",
    contrainte: "Travaux, activités, dépôts et constructions pouvant nuire à l'eau interdits ou réglementés par l'arrêté de DUP du captage.",
  },
  "captage-eloigne": {
    libelle: "Périmètre de protection éloignée d'un captage (AS1)",
    contrainte: "Travaux, activités, dépôts et constructions pouvant nuire à l'eau réglementés par l'arrêté de DUP du captage.",
  },
  "captage": {
    libelle: "Périmètre de protection d'un captage (AS1)",
    contrainte: "Prescriptions de l'arrêté de DUP du captage.",
  },
  "cote-ppr": {
    libelle: "Cote de référence",
    contrainte: "Planchers à caler au-dessus de la cote de référence, interpolée entre les cotes voisines.",
  },
  "ppr-inondation": { libelle: "Plan de prévention du risque inondation (PM1)", contrainte: TEXTE_PPR },
  "ppr-mouvement": { libelle: "Plan de prévention des risques de mouvements de terrain (PM1)", contrainte: TEXTE_PPR },
  "ppr-incendie": { libelle: "Plan de prévention du risque incendie de forêt (PM1)", contrainte: TEXTE_PPR },
  "ppr-seisme": { libelle: "Plan de prévention du risque sismique (PM1)", contrainte: TEXTE_PPR },
  "ppr-avalanche": { libelle: "Plan de prévention du risque avalanche (PM1)", contrainte: TEXTE_PPR },
  "ppr": { libelle: "Plan de prévention des risques naturels (PM1)", contrainte: TEXTE_PPR },
};

const ORDRE = Object.keys(CONTRAINTES_SERVITUDES);

// Attributs d'un résultat, objet vide si absents.
const attrs = (r) => (r && r.attributes) || {};

const el = (type, nom = "", detail = "") => ({ type, numero: "", nom, detail });

// Éléments des résultats dont la couche est dans `ids`, fabriqués par `fabrique(r, a)` (null ignoré).
function classer(resultats, ids, fabrique) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || !ids.includes(r.layerId)) continue;
    const e = fabrique(r, attrs(r));
    if (e) elements.push(e);
  }
  return rangerElements(elements, ORDRE);
}

/** Électricité : lignes (28), corridor (29, retiré si une ligne est touchée), PT1 (30) et PT2 (31). */
export function classerElectricite(resultats) {
  const elements = classer(resultats, [28, 29, 30, 31], (r, a) => {
    if (r.layerId === 28) {
      const t = texte(a.TYPE_);
      return el(/a[eé]rienne/i.test(t) ? "ligne-aerienne" : /souterrain/i.test(t) ? "ligne-souterraine" : "ligne");
    }
    if (r.layerId === 29) return el("corridor-electrique");
    const detail = [texte(a.ETEND_SER), r.layerId === 31 ? texte(a.HAUTEUR) : ""].filter(Boolean).join(", ");
    return r.layerId === 30
      ? el("pt1", texte(a.LIBELLE).replace(/^PT1\s*/i, ""), detail)
      : el("pt2", texte(a.LIBELLE).replace(/^PT2\s*/i, ""), detail);
  });
  return elements.some((e) => e.type.startsWith("ligne")) ? elements.filter((e) => e.type !== "corridor-electrique") : elements;
}

/** Électricité du Géoportail de l'urbanisme : lignes (generateur_sup_l) et zone de protection (assiette_sup_s, retirée si une ligne est présente). */
export function classerElectriciteGpu(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r) continue;
    if (r.layerId === "generateur_sup_l") {
      const t = texte(attrs(r).type);
      elements.push(el(/^a[eé]rien/i.test(t) ? "ligne-aerienne" : /^souterrain/i.test(t) ? "ligne-souterraine" : "ligne"));
    } else if (r.layerId === "assiette_sup_s") elements.push(el("zone-ligne"));
  }
  const rangees = rangerElements(elements, ORDRE);
  return rangees.some((e) => e.type.startsWith("ligne")) ? rangees.filter((e) => e.type !== "zone-ligne") : rangees;
}

/** Radio : PT1 (couche 30) et PT2 (couche 31). */
export function classerRadio(resultats) {
  return classer(resultats, [30, 31], (r, a) => {
    const detail = [texte(a.ETEND_SER), r.layerId === 31 ? texte(a.HAUTEUR) : ""].filter(Boolean).join(", ");
    return r.layerId === 30
      ? el("pt1", texte(a.LIBELLE).replace(/^PT1\s*/i, ""), detail)
      : el("pt2", texte(a.LIBELLE).replace(/^PT2\s*/i, ""), detail);
  });
}

/** Gaz : canalisation (26) et zone tampon (27). */
export function classerGaz(resultats) {
  return classer(resultats, [26, 27], (r) => el(r.layerId === 26 ? "canalisation-gaz" : "zone-gaz"));
}

/** Servitudes aéronautiques : dégagement T5 (33 et 34) et balisage T4 (32). */
export function classerAerien(resultats) {
  return classer(resultats, [32, 33, 34], (r) => el(r.layerId === 32 ? "t4" : "t5"));
}

/** Forêts relevant du régime forestier (couche 20). */
export function classerForets(resultats) {
  return classer(resultats, [20], (r, a) => el("foret", texte(a.NOM)));
}

/** Captages d'eau (couche 23), selon le type de périmètre. */
export function classerCaptages(resultats) {
  return classer(resultats, [23], (r, a) => {
    const t = texte(a.TYPE_);
    return el(/rapproch/i.test(t) ? "captage-rapproche" : /[eé]loign/i.test(t) ? "captage-eloigne" : "captage", texte(a.NOM));
  });
}

const FORMAT_COTE = new Intl.NumberFormat("fr", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Cotes de référence du PPR (couche 25), triées par valeur croissante. */
export function classerPpr(resultats) {
  const cotes = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== 25) continue;
    const v = Number(texte(attrs(r).COTE_PPR).replace(",", "."));
    if (texte(attrs(r).COTE_PPR) !== "" && Number.isFinite(v)) cotes.push(v);
  }
  cotes.sort((a, b) => a - b);
  return rangerElements(cotes.map((v) => el("cote-ppr", `${FORMAT_COTE.format(v)} m\u00a0NGF`)), ORDRE);
}

const TYPES_PPR = { PPRI: "ppr-inondation", PPRMVT: "ppr-mouvement", PPRIF: "ppr-incendie", PPRSISM: "ppr-seisme", PPRA: "ppr-avalanche" };

const FORMAT_ACTE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// « acte du 9 décembre 2011 » d'après le nom du fichier (..._AAAAMMJJ_act.pdf), vide si la date est absente ou impossible.
function detailActe(fichier) {
  const m = /_(\d{4})(\d{2})(\d{2})_act\.pdf$/.exec(texte(fichier));
  if (!m) return "";
  const [annee, mois, jour] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(annee, mois - 1, jour));
  if (d.getUTCFullYear() !== annee || d.getUTCMonth() !== mois - 1 || d.getUTCDate() !== jour) return "";
  return `acte du ${FORMAT_ACTE.format(d)}`;
}

/** Plans de prévention des risques naturels (PM1) du Géoportail de l'urbanisme (assiette_sup_s), selon le code du nom. */
export function classerRisquesGpu(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== "assiette_sup_s") continue;
    const a = attrs(r);
    const code = /^PM1_([A-Za-z]+)_/.exec(texte(a.nomass));
    elements.push(el(TYPES_PPR[code ? code[1].toUpperCase() : ""] || "ppr", "", detailActe(a.fichier)));
  }
  return rangerElements(elements, ORDRE);
}
