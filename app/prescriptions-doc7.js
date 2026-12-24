// Prescriptions du PLUm rattachées à leur pièce : listes du document n° 7 (app/doc7-plum.js) pour les
// emplacements réservés, emplacements réservés pour mixité sociale, servitudes de localisation et d'attente de
// projet et périmètres de mixité sociale ; annexe patrimoniale (app/patrimoine-plum.js) pour le patrimoine bâti
// remarquable. Le service ne donne qu'un objet coupé à 80 caractères et un code de bénéficiaire, ou le seul
// numéro de la fiche ; la pièce donne le reste. Pièces chargées à la demande.

/** Pièce du document n° 7 par sous-couche du service PLU/PLUm. */
const PIECES = { 4: "er", 5: "er", 6: "erms", 51: "sp", 53: "pms", 55: "sap" };

export const SOURCES_DOC7 = {
  er: "liste des emplacements réservés du PLUm",
  erms: "liste des emplacements réservés pour mixité sociale du PLUm",
  sp: "liste des servitudes de localisation des voies et ouvrages publics du PLUm",
  sap: "liste des servitudes d'attente de projet du PLUm",
  pms: "liste des périmètres de mixité sociale du PLUm",
};

const M2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
// Type d'emplacement réservé tel que la liste l'écrit (sans accent), en minuscules pour la phrase.
const type = (t) => t.replace(/^E(?=quipement|lément)/, "É").toLowerCase();

/** Repère des listes : lettres, nombre sans zéros de tête, suffixe (« V060 » → « V60 ») ; null sans nombre. */
export function repereDoc7(code) {
  const m = /^([A-Z]+)\s*0*(\d+)\s*([a-z]*)$/.exec(String(code ?? "").trim());
  return m ? `${m[1]}${Number(m[2])}${m[3]}` : null;
}

/**
 * Pièce de la liste pour une prescription lue { couche, code, insee } : { source, textes } ou null (sous-couche
 * sans liste, commune inconnue, repère absent de la liste). Un périmètre de mixité sociale rend toutes les règles
 * de sa commune, le service ne disant pas laquelle s'applique.
 */
export function pieceDoc7({ couche, code, insee }, { DOC7, PMS }) {
  const piece = PIECES[couche];
  if (!piece || !insee) return null;
  if (piece === "pms") {
    const regles = PMS[insee];
    return regles?.length ? { source: SOURCES_DOC7.pms, textes: regles.map(([regle]) => regle) } : null;
  }
  const entree = DOC7[insee]?.[repereDoc7(code)];
  if (!entree || entree[0] !== piece) return null;
  const [, objet, typeOuLieu, beneficiaire, surface] = entree;
  const milieu = !typeOuLieu ? [] : piece === "erms" ? [`lieu : ${typeOuLieu}`] : [type(typeOuLieu)];
  const texte = [objet, ...milieu, `bénéficiaire : ${beneficiaire}`, `${M2.format(surface)} m²`].join(" ; ");
  return { source: SOURCES_DOC7[piece], textes: [texte] };
}

const COUCHE_PATRIMOINE = 20;
// Règle des bâtiments identifiés, résumée de l'article 17.2 des dispositions générales.
const REGLE_PATRIMOINE = "Démolition interdite sauf éléments sans incidence sur ses caractéristiques remarquables ; travaux "
  + "respectant ses caractéristiques structurelles et architecturales (toitures, modénature, baies, menuiseries, devantures) ; "
  + "extension limitée, sans remettre en cause son équilibre architectural (dispositions générales, art. 17.2)";

/**
 * Fiche de l'annexe patrimoniale d'un patrimoine bâti remarquable { couche: 20, code: n° de fiche, insee } :
 * { source, textes : [appellation, cadastre, adresse et éléments remarquables ; règle] } ou null.
 */
export function piecePatrimoine({ couche, code, insee }, { PATRIMOINE }) {
  if (couche !== COUCHE_PATRIMOINE || !insee) return null;
  const fiche = PATRIMOINE[insee]?.[String(code ?? "").replace(/^0+(?=\d)/, "")];
  if (!fiche) return null;
  const [titre, cadastre, adresse, tome, page, elements] = fiche;
  const premier = [titre, cadastre, adresse].filter(Boolean).join(", ")
    + (elements.length ? ` ; éléments remarquables : ${elements.map((e) => e.charAt(0).toLowerCase() + e.slice(1)).join(", ")}` : "");
  return { source: `annexe patrimoniale du PLUm, tome ${tome}, fiche n°\u00a0${code}, p.\u00a0${page}`, textes: [premier, REGLE_PATRIMOINE] };
}

const chargements = new Map();
// Pièce chargée une fois ; un échec est retenté au prochain appel.
const charger = (nom, importer) => {
  if (!chargements.has(nom)) chargements.set(nom, importer().catch((e) => { chargements.delete(nom); throw e; }));
  return chargements.get(nom);
};
/** Listes du document n° 7. */
export const chargerDoc7 = () => charger("doc7", () => import("./doc7-plum.js"));
/** Annexe patrimoniale. */
export const chargerPatrimoine = () => charger("patrimoine", () => import("./patrimoine-plum.js"));

/** Prescriptions complétées de leur pièce (`piece`) quand une pièce la donne ; les autres inchangées. */
export async function completerPrescriptions(prescriptions) {
  const doc7 = prescriptions?.some((p) => p.couche in PIECES);
  const patrimoine = prescriptions?.some((p) => p.couche === COUCHE_PATRIMOINE);
  if (!doc7 && !patrimoine) return prescriptions;
  const [listes, annexe] = await Promise.all([doc7 ? chargerDoc7() : null, patrimoine ? chargerPatrimoine() : null]);
  return prescriptions.map((p) => {
    const piece = (listes && pieceDoc7(p, listes)) || (annexe && piecePatrimoine(p, annexe));
    return piece ? { ...p, piece } : p;
  });
}
