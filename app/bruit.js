// Bruit routier, ferroviaire et industriel : classement en éléments typés des niveaux lus par identify sur
// les cartes de bruit stratégiques de la Métropole Nice Côte d'Azur (service Bruit/Cartographie_Bruit,
// 4e échéance, novembre 2022). Documents d'information, non opposables.
// Module pur, sans ArcGIS ni réseau. app/lecture.js lit le service, app/fiche.js affiche le résultat.

/**
 * Sources de bruit : sous-couches raster des niveaux Lden et Ln, et valeurs limites [Lden, Ln] en dB(A)
 * (arrêté du 4 avril 2006, art. 7 : route, voie ferrée conventionnelle, activité industrielle).
 */
export const SOURCES_BRUIT = {
  route: { lden: 1, ln: 3, limites: [68, 62] },
  fer: { lden: 6, ln: 8, limites: [73, 65] },
  industrie: { lden: 17, ln: 19, limites: [71, 60] },
};

// Niveaux à partir desquels les cartes de bruit tracent leurs isophones (arrêté du 4 avril 2006, art. 4).
const SEUILS = [55, 50];

const INDICATIVE = "Carte de bruit indicative.";
const LIMITE = "Valeur limite dépassée sur la carte de bruit, indicative.";
const CLASSEMENT = " Isolement des façades : voir le classement sonore des voies (arrêté préfectoral).";

/** Types de bruit : libellé affiché et contrainte, dans l'ordre d'affichage. */
export const CONTRAINTES_BRUIT = {
  "bruit-route-limite": { libelle: "Bruit routier au-dessus de la valeur limite", contrainte: LIMITE + CLASSEMENT },
  "bruit-route": { libelle: "Bruit routier", contrainte: INDICATIVE + CLASSEMENT },
  "bruit-fer-limite": { libelle: "Bruit ferroviaire au-dessus de la valeur limite", contrainte: LIMITE + CLASSEMENT },
  "bruit-fer": { libelle: "Bruit ferroviaire", contrainte: INDICATIVE + CLASSEMENT },
  "bruit-industrie-limite": { libelle: "Bruit industriel au-dessus de la valeur limite", contrainte: LIMITE },
  "bruit-industrie": { libelle: "Bruit industriel", contrainte: INDICATIVE },
};

const FORMAT = new Intl.NumberFormat("fr", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Niveau en dB(A) d'un résultat d'identify (« 68.819000 » ou « 62,366001 »), arrondi au dixième comme il
// est affiché (un « 68,0 » n'est ainsi jamais dit au-dessus de 68) ; null s'il est absent ou illisible
// (« NoData » en mer).
function niveau(resultat) {
  const brut = String(resultat?.attributes?.["Classify.Pixel Value"] ?? "").trim().replace(",", ".");
  return brut && Number.isFinite(Number(brut)) ? Math.round(Number(brut) * 10) / 10 : null;
}

/**
 * Classement des résultats d'identify d'une source (« route », « fer », « industrie ») : résultats d'un
 * point, ou de plusieurs points réunis (emprise), dont le niveau le plus fort de chaque indicateur est
 * retenu. Rien sous 55 dB(A) en Lden et 50 en Ln ; sinon un élément, « au-dessus de la valeur limite »
 * quand l'une est dépassée. Lève si aucun niveau n'est lisible, ou si l'un manque quand l'autre est sous
 * son seuil : la carte ne peut alors pas dire « rien ».
 */
export function classerBruit(source) {
  const { lden, ln, limites } = SOURCES_BRUIT[source];
  return (resultats) => {
    const plusFort = (couche) => (resultats || []).filter((r) => r?.layerId === couche).map(niveau)
      .reduce((max, n) => (n != null && (max == null || n > max) ? n : max), null);
    const niveaux = [plusFort(lden), plusFort(ln)];
    if (niveaux.every((n) => n == null)) throw new Error("aucun niveau de bruit lu");
    if (!niveaux.some((n, i) => n != null && n >= SEUILS[i])) {
      if (niveaux.some((n) => n == null)) throw new Error("un niveau de bruit non lu");
      return [];
    }
    const depasse = niveaux.some((n, i) => n != null && n > limites[i]);
    const lus = ["Lden", "Ln"].map((nom, i) => (niveaux[i] == null ? "" : `${nom} ${FORMAT.format(niveaux[i])} dB(A)`)).filter(Boolean).join(", ");
    return [{
      type: `bruit-${source}${depasse ? "-limite" : ""}`, numero: "", nom: "",
      detail: lus + (depasse ? ` ; valeurs limites ${limites[0]} et ${limites[1]} dB(A)` : ""),
    }];
  };
}
