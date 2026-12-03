// Protections patrimoniales en un point : classement des résultats d'identify des services
// Servitudes du PLU et AVAP / SPR en protections typées. Module pur, sans réseau.
// app/lecture.js lit les services, app/fiche.js affiche le résultat.

/** Couches lues : servitudes (monuments, abords, sites) et AVAP / SPR. */
export const COUCHES_SERVITUDES_LUES = [0, 21, 22];
export const COUCHES_SPR_LUES = [0];

/** Types de protection : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES = {
  "mh-classe": { libelle: "Monument historique classé", contrainte: "Travaux soumis à autorisation du préfet de région." },
  "mh-inscrit": { libelle: "Monument historique inscrit", contrainte: "Toute modification déclarée au préfet de région quatre mois avant." },
  "mh": { libelle: "Monument historique", contrainte: "Travaux soumis à autorisation ou déclaration auprès du préfet de région." },
  "abords": { libelle: "Abords du monument historique", contrainte: "Accord de l'ABF en cas de covisibilité (rayon de 500 m)." },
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
 * Protections d'un point : [{ type, nom }], dans l'ordre des types de CONTRAINTES, sans doublon.
 * Entrées : tableaux `results` d'identify (servitudes, AVAP / SPR). Le type `spr` est retiré
 * quand un secteur d'AVAP est présent. Ne lève pas sur des attributs manquants.
 */
export function classerPatrimoine(resultatsServitudes, resultatsSpr) {
  const trouvees = [];
  for (const r of resultatsServitudes || []) if (r) trouvees.push(depuisServitudes(r));
  for (const r of resultatsSpr || []) if (r) trouvees.push(depuisSpr(r));
  const protections = trouvees.filter(Boolean);
  const avecSecteur = protections.some((p) => p.type === "secteur-avap");
  const vus = new Set();
  const uniques = [];
  for (const p of protections) {
    if (avecSecteur && p.type === "spr") continue;
    const cle = `${p.type}\u0000${p.nom}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    uniques.push(p);
  }
  // Tri stable : à type égal, ordre d'arrivée.
  return uniques
    .map((p, i) => [p, i])
    .sort((a, b) => ORDRE.indexOf(a[0].type) - ORDRE.indexOf(b[0].type) || a[1] - b[1])
    .map(([p]) => p);
}

/**
 * Éléments rangés : retire les valeurs fausses et les doublons (même type, numéro et nom),
 * puis trie selon l'index du type dans `ordre` (tri stable : à type égal, ordre d'arrivée).
 */
export function rangerElements(elements, ordre) {
  const vus = new Set();
  const uniques = [];
  for (const e of elements || []) {
    if (!e) continue;
    const cle = `${e.type}\u0000${e.numero}\u0000${e.nom}`;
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
