// Servitudes d'utilité publique : classement en éléments typés des entités du Géoportail de l'urbanisme
// (électricité, voies ferrées) et des résultats d'identify des services de la Métropole : servitudes (radio, gaz, aérien,
// captages) et zonages des PPR inondation, mouvements de terrain, incendies de forêt et technologique.
// Module pur, sans ArcGIS ni réseau. app/lecture.js lit les services, app/fiche.js affiche le résultat.

import { texte, rangerElements } from "./patrimoine.js";

const TEXTE_PPR = "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.";
const TEXTE_LIGNE = "Servitudes d'appui, de passage et d'élagage au profit de l'exploitant (RTE ou Enedis). Avant travaux : DT-DICT et distances de sécurité aux conducteurs.";

/** Types de servitude : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES_SERVITUDES = {
  "ligne-aerienne": { libelle: "Ligne électrique aérienne (I4)", contrainte: TEXTE_LIGNE },
  "ligne-souterraine": { libelle: "Ligne électrique souterraine (I4)", contrainte: TEXTE_LIGNE },
  "ligne": { libelle: "Ligne électrique (I4)", contrainte: TEXTE_LIGNE },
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
  "t1": {
    libelle: "Servitude de protection du domaine public ferroviaire (T1)",
    contrainte: "Distances minimales à l'emprise de la voie ferrée pour les constructions (2 m), les terrassements et les excavations ; SNCF Réseau informé de certains projets.",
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
  "ppri-rouge": { libelle: "Zone rouge du PPR inondation", contrainte: TEXTE_PPR },
  "ppri-bleue": { libelle: "Zone bleue du PPR inondation", contrainte: TEXTE_PPR },
  "ppri": { libelle: "Zone du PPR inondation", contrainte: TEXTE_PPR },
  "pac-digues-var": {
    libelle: "Zone inondable du porter-à-connaissance des digues du Var (CAP 3000, Grand Arénas)",
    contrainte: "Prescriptions du cahier de recommandations joint au porter-à-connaissance de l'État ; à confirmer auprès de la DDTM.",
  },
  "vallon": { libelle: "Vallon du PPR inondation", contrainte: TEXTE_PPR },
  "pprmvt-rouge": { libelle: "Zone rouge du PPR mouvements de terrain", contrainte: TEXTE_PPR },
  "pprmvt-bleue": { libelle: "Zone bleue du PPR mouvements de terrain", contrainte: TEXTE_PPR },
  "pprmvt": { libelle: "Zone du PPR mouvements de terrain", contrainte: TEXTE_PPR },
  "ppra-rouge": { libelle: "Zone rouge du PPR avalanches", contrainte: TEXTE_PPR },
  "ppra-bleue": { libelle: "Zone bleue du PPR avalanches", contrainte: TEXTE_PPR },
  "ppra": { libelle: "Zone du PPR avalanches", contrainte: TEXTE_PPR },
  "pprif-rouge": { libelle: "Zone rouge du PPR incendies de forêt", contrainte: TEXTE_PPR },
  "pprif-bleue": { libelle: "Zone bleue du PPR incendies de forêt", contrainte: TEXTE_PPR },
  "pprif": { libelle: "Zone du PPR incendies de forêt", contrainte: TEXTE_PPR },
  "pprt-rouge": { libelle: "Zone rouge du PPR technologique", contrainte: TEXTE_PPR },
  "pprt-bleue": { libelle: "Zone bleue du PPR technologique", contrainte: TEXTE_PPR },
  "pprt": { libelle: "Zone du PPR technologique", contrainte: TEXTE_PPR },
  "pprsismique": {
    libelle: "Zone du PPR sismique",
    contrainte: "Règles de construction parasismique du plan selon la zone (B0 à B4) ; zonage détaillé dans le document du PPR.",
  },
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

/** Voies ferrées du Géoportail de l'urbanisme : zone de protection de la servitude T1 (assiette_sup_s), un élément. */
export function classerVoiesFerreesGpu(resultats) {
  return rangerElements((resultats || []).filter((r) => r?.layerId === "assiette_sup_s").map(() => el("t1")), ORDRE);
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

/** Captages d'eau (couche 23), selon le type de périmètre. */
export function classerCaptages(resultats) {
  return classer(resultats, [23], (r, a) => {
    const t = texte(a.TYPE_);
    return el(/rapproch/i.test(t) ? "captage-rapproche" : /[eé]loign/i.test(t) ? "captage-eloigne" : "captage", texte(a.NOM));
  });
}

// Zone d'un PPR de la Métropole (attributs d'identify par alias) : rouge si « Code de la Zone » vaut R,
// bleue s'il vaut B (casse et espaces ignorés), sinon zone sans couleur ; nom = « Nom de la Zone » (code de la zone, par exemple R1).
function zonePpr(prefixe, a) {
  const code = texte(a["Code de la Zone"]).toUpperCase();
  return el(code === "R" ? `${prefixe}-rouge` : /^B[CF]?$/.test(code) ? `${prefixe}-bleue` : prefixe, texte(a["Nom de la Zone"]));
}

/** Identifiant du porter-à-connaissance des digues du Var (CAP 3000, Grand Arénas), servi avec les zonages des PPR inondation. */
export const ID_PAC_DIGUES_VAR = "NI_IN_2023";

/**
 * PPR inondation de la Métropole : vallons (couche 2) et zonages (couche 3) ; chaque zone garde l'identifiant
 * de son document (`ppr`, « Id Gaspar ») ; la zone du porter-à-connaissance des digues du Var a son propre type.
 */
export function classerPprInondation(resultats) {
  return classer(resultats, [2, 3], (r, a) => {
    const ppr = texte(a["Id Gaspar"]);
    if (r.layerId === 2) return { ...el("vallon", texte(a["Nom de la Zone"])), ppr };
    const zone = zonePpr("ppri", a);
    return { ...zone, type: ppr === ID_PAC_DIGUES_VAR ? "pac-digues-var" : zone.type, ppr };
  });
}

// Identifiant du document d'une zone de PPR (« Id Gaspar »), vide s'il manque.
const pprDe = (a) => texte(a["Id Gaspar"]);

/**
 * PPR sismique de Nice (couche 10) : zones B0 à B4, nommées par leur code ; le zonage national (06_SISM_2010),
 * servi sur la même couche et que la carte Sismicité donne déjà, est écarté.
 */
export function classerPprSismique(resultats) {
  return classer(resultats, [10], (r, a) => (pprDe(a) === "NI_SISM_2019"
    ? { ...el("pprsismique", texte(a["Code de la Zone"])), ppr: pprDe(a) } : null));
}

/** PPR mouvements de terrain de la Métropole (couche 4) et cavités de Cimiez (couche 5), avec le document de chaque zone. */
export function classerPprMouvements(resultats) {
  return classer(resultats, [4, 5], (r, a) => ({ ...zonePpr("pprmvt", a), ppr: pprDe(a) }));
}

/** PPR avalanches de la Métropole (couche 0) : rouge (R), bleue (code B, zone nommée A), sinon sans couleur (jaune J, verte V). */
export function classerPprAvalanche(resultats) {
  return classer(resultats, [0], (r, a) => ({ ...zonePpr("ppra", a), ppr: pprDe(a) }));
}

// Couleur d'une zone selon la première lettre d'un code (R0, B1a, b2…) : rouge (R), bleue (B), sinon sans couleur.
const couleurParLettre = (prefixe, code) => {
  const l = code.charAt(0).toUpperCase();
  return l === "R" ? `${prefixe}-rouge` : l === "B" ? `${prefixe}-bleue` : prefixe;
};

/**
 * PPR incendies de forêt de la Métropole (couche 6) : couleur selon le nom de la zone (R, R0, B0, B1a…),
 * que le serveur dessine ; le code est parfois incohérent (B0 codé R0).
 */
export function classerPprIncendie(resultats) {
  return classer(resultats, [6], (r, a) => {
    const nom = texte(a["Nom de la Zone"]);
    return { ...el(couleurParLettre("pprif", nom), nom), ppr: pprDe(a) };
  });
}

/** PPR technologique de la Métropole (couche 7) : couleur selon le code (R, r, B1, b2, G), nom = code, détail = nom de la zone. */
export function classerPprTechnologique(resultats) {
  return classer(resultats, [7], (r, a) => {
    const code = texte(a["Code de la Zone"]);
    return el(couleurParLettre("pprt", code), code, texte(a["Nom de la Zone"]));
  });
}
