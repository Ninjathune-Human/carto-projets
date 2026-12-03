// Protections patrimoniales en un point : classement des résultats d'identify des services
// Servitudes du PLU et AVAP / SPR en éléments typés { type, numero, nom, detail }, une fonction par
// carte (monuments, sites, SPR). Module pur, sans réseau. app/calques.js décrit les cartes,
// app/lecture.js lit les services, app/fiche.js affiche le résultat.

/** Types de protection : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES = {
  "mh-classe": { libelle: "Monument historique classé", contrainte: "Travaux soumis à autorisation du préfet de région." },
  "mh-inscrit": { libelle: "Monument historique inscrit", contrainte: "Toute modification déclarée au préfet de région quatre mois avant." },
  "mh": { libelle: "Monument historique", contrainte: "Travaux soumis à autorisation ou déclaration auprès du préfet de région." },
  "abords": { libelle: "Abords du monument historique", contrainte: "Accord de l'ABF en cas de covisibilité (rayon de 500 m)." },
  "abords-pda": { libelle: "Abords du monument historique (périmètre délimité)", contrainte: "Accord de l'ABF pour les travaux, sans condition de covisibilité." },
  "site-classe": { libelle: "Site classé", contrainte: "Autorisation spéciale, jamais tacite." },
  "site-inscrit": { libelle: "Site inscrit", contrainte: "Déclaration quatre mois avant les travaux, avis simple de l'ABF (accord pour une démolition)." },
  "site": { libelle: "Site protégé", contrainte: "Travaux soumis à déclaration ou autorisation, avis de l'ABF." },
  "psmv": { libelle: "Secteur sauvegardé", contrainte: "Accord de l'ABF dans la plupart des cas, règlement du PSMV à respecter." },
  "pss": { libelle: "Secteur sauvegardé", contrainte: "Accord de l'ABF dans la plupart des cas, règlement à respecter." },
  "secteur-avap": { libelle: "Site patrimonial remarquable", contrainte: "Accord de l'ABF dans la plupart des cas, règlement de l'AVAP à respecter." },
  "spr": { libelle: "Site patrimonial remarquable", contrainte: "Accord de l'ABF dans la plupart des cas, règlement à respecter." },
};

const ORDRE = Object.keys(CONTRAINTES);

/** Chaîne nettoyée (espaces multiples réduits à un) ; "Null" (valeur nulle d'identify) et toute non-chaîne valent "". */
export function texte(valeur) {
  if (typeof valeur !== "string") return "";
  const t = valeur.trim().replace(/\s+/g, " ");
  return t === "Null" ? "" : t;
}

function suffixe(statut, classe, inscrit) {
  return statut === "C" ? classe : statut === "I" ? inscrit : null;
}

// Protection d'un résultat de servitudes, ou null.
function depuisServitudes(r) {
  const a = (r && r.attributes) || {};
  const statut = texte(a.TYPE_);
  if (r.layerId === 0) {
    const type = statut === "C" ? "mh-classe" : statut === "I" ? "mh-inscrit" : "mh";
    return { type, nom: texte(a.LIBELLE_) };
  }
  if (r.layerId === 21) {
    const libelle = texte(a.LIBELLE);
    const parenthese = suffixe(statut, "(classé)", "(inscrit)");
    return { type: "abords", nom: parenthese ? `${libelle} ${parenthese}`.trim() : libelle };
  }
  if (r.layerId === 22) {
    const type = statut === "C" ? "site-classe" : statut === "I" ? "site-inscrit" : "site";
    return { type, nom: texte(a.LIBELLE) || texte(a.NOM) };
  }
  return null;
}

// Protection d'un résultat AVAP / SPR, ou null.
function depuisSpr(r) {
  if (r.layerId !== 0) return null;
  const a = r.attributes || {};
  const type = texte(a.TYPE);
  if (type === "PSMV") return { type: "psmv", nom: texte(a.NOM) };
  if (type === "PSS") return { type: "pss", nom: texte(a.NOM) };
  if (type === "SPR") return { type: "spr", nom: "" };
  if (type === "" && texte(a.AVAP) === "AVAP") {
    return { type: "secteur-avap", nom: `secteur ${texte(a.LIBELLE)} ${texte(a.NOM)}`.trim() };
  }
  // Valeur inconnue : elle ne disparaît pas, elle est classée « site patrimonial remarquable ».
  return { type: "spr", nom: "" };
}

/**
 * Éléments rangés : retire les valeurs fausses et les doublons (même type, numéro, nom et détail),
 * puis trie selon l'index du type dans `ordre` (tri stable : à type égal, ordre d'arrivée).
 */
export function rangerElements(elements, ordre) {
  const vus = new Set();
  const uniques = [];
  for (const e of elements || []) {
    if (!e) continue;
    const cle = `${e.type}\u0000${e.numero}\u0000${e.nom}\u0000${e.detail}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    uniques.push(e);
  }
  return uniques
    .map((e, i) => [e, i])
    .sort((a, b) => ordre.indexOf(a[0].type) - ordre.indexOf(b[0].type) || a[1] - b[1])
    .map(([e]) => e);
}

// Élément numéroté { type, numero, nom, detail } à partir d'une protection et du résultat d'identify.
function element(p, r) {
  const a = (r && r.attributes) || {};
  return { type: p.type, numero: texte(a.IDENT), nom: p.nom, detail: "" };
}

/** Éléments de la carte Monuments historiques : monuments (couche 0) et abords (couche 21). */
export function classerMonuments(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || (r.layerId !== 0 && r.layerId !== 21)) continue;
    elements.push(element(depuisServitudes(r), r));
  }
  return rangerElements(elements, ORDRE);
}

/** Éléments de la carte Sites classés et inscrits (couche 22 seulement). */
export function classerSites(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== 22) continue;
    elements.push(element(depuisServitudes(r), r));
  }
  return rangerElements(elements, ORDRE);
}

/** Éléments de la carte AVAP / SPR, sans numéro ; `spr` est retiré en présence d'un secteur d'AVAP. */
export function classerSpr(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r) continue;
    const p = depuisSpr(r);
    if (p) elements.push({ type: p.type, numero: "", nom: p.nom, detail: "" });
  }
  const avecSecteur = elements.some((e) => e.type === "secteur-avap");
  return rangerElements(avecSecteur ? elements.filter((e) => e.type !== "spr") : elements, ORDRE);
}

// Statut d'un générateur du GPU : "Classé" ou "Inscrit" (casse ignorée), sinon "".
function statutGpu(attributes) {
  const t = texte(attributes && attributes.type).toLowerCase();
  return t === "classé" ? "classe" : t === "inscrit" ? "inscrit" : "";
}

/**
 * Éléments de la carte Monuments historiques à partir du GPU : générateurs (statut dans `type`) et
 * assiettes (`typeass`) ; l'assiette « Monument historique » est ignorée, celle d'un périmètre
 * « délimité » donne `abords-pda`, les autres `abords`.
 */
export function classerMonumentsGpu(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r) continue;
    const a = r.attributes || {};
    const nom = texte(a.nomsuplitt);
    if (r.layerId === "generateur_sup_s") {
      const statut = statutGpu(a);
      elements.push({ type: statut ? `mh-${statut}` : "mh", numero: "", nom, detail: "" });
    } else if (r.layerId === "assiette_sup_s") {
      const typeass = texte(a.typeass).toLowerCase();
      if (typeass === "monument historique") continue;
      elements.push({ type: typeass.includes("délimité") ? "abords-pda" : "abords", numero: "", nom, detail: "" });
    }
  }
  return rangerElements(elements, ORDRE);
}

/** Éléments de la carte Sites à partir du GPU : générateurs seuls, nom sans le préfixe « Site Classé - ». */
export function classerSitesGpu(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r || r.layerId !== "generateur_sup_s") continue;
    const a = r.attributes || {};
    const statut = statutGpu(a);
    const nom = texte(a.nomsuplitt).replace(/^Site (Classé|Inscrit)\s*-\s*/i, "");
    elements.push({ type: statut ? `site-${statut}` : "site", numero: "", nom, detail: "" });
  }
  return rangerElements(elements, ORDRE);
}
