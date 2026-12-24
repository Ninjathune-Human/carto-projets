// Prescriptions du PLUm rattachées aux listes du document n° 7 (app/doc7-plum.js) : emplacements réservés,
// emplacements réservés pour mixité sociale, servitudes de localisation et d'attente de projet, périmètres de
// mixité sociale. Le service ne donne qu'un objet coupé à 80 caractères et un code de bénéficiaire ; la liste
// donne l'objet entier, le type, le bénéficiaire et la surface. Les listes sont chargées à la demande.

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

let chargement = null;
/** Listes du document n° 7, chargées une fois ; un échec est retenté au prochain appel. */
export function chargerDoc7() {
  chargement ??= import("./doc7-plum.js").catch((e) => { chargement = null; throw e; });
  return chargement;
}

/** Prescriptions complétées de leur pièce (`piece`) quand une liste la donne ; les autres inchangées. */
export async function completerPrescriptions(prescriptions) {
  if (!prescriptions?.some((p) => p.couche in PIECES)) return prescriptions;
  const donnees = await chargerDoc7();
  return prescriptions.map((p) => {
    const piece = pieceDoc7(p, donnees);
    return piece ? { ...p, piece } : p;
  });
}
