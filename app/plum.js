// Prescriptions et informations du PLUm (sous-couches du service de la Métropole autres que le zonage) :
// ce que chaque objet dit d'utile (repère, détails, date de validation), l'enjeu de la note qu'il concerne
// et son texte. Sous-couches et champs vérifiés sur le service le 7 décembre 2026. Module pur.

/** Longueur des champs LIB_VAL du service : une valeur qui l'atteint est coupée. */
const LIMITE_VALEUR = 80;

// Champs LIB_VAL gardés par sous-couche : ceux qui varient d'un objet à l'autre. Ailleurs ils répètent le nom
// de la sous-couche (« Protection des espaces boisés » pour un espace boisé classé).
const DETAILS = {
  0: [1], 3: [1], 4: [1], 5: [1], 6: [1, 2], 14: [1], 24: [1], 28: [1], 36: [1, 2], 37: [2], 38: [2], 39: [1, 2],
  40: [2], 41: [2], 43: [2], 44: [2], 49: [1], 51: [1], 53: [1], 55: [1], 60: [2], 70: [1, 2], 71: [1], 72: [1],
  75: [1], 76: [1], 80: [1], 81: [1], 95: [1, 2], 96: [1, 2],
};
// Hauteurs : le champ répète souvent « hauteurs maximales graphiques » ; seules les valeurs chiffrées comptent.
const CHIFFREES = new Set([43, 60]);
// Sous-couche sans libellé d'objet et au nom technique.
const NOMS = { 0: "Hauteur NGF portée au plan" };
// Périmètre d'information, qui ne prescrit rien par lui-même : opération d'intérêt national.
const INFORMATIONS = new Set([1]);

const ENJEUX_COUCHES = {
  eau: [46],
  biodiversite: [24, 35, 68, 71, 72, 73, 74, 75, 76, 77, 78, 79],
  patrimoine: [20, 67],
};
const ENJEU = Object.fromEntries(Object.entries(ENJEUX_COUCHES).flatMap(([enjeu, couches]) => couches.map((c) => [c, enjeu])));
// Reports d'information qui doublent une carte dédiée de la note : [enjeu, carte dédiée ou null].
// Le PSMV (sous-couche 2) est lu par la carte du site patrimonial remarquable, qui en porte la disposition.
const REPORTS = { 2: ["patrimoine", "spr"], 3: ["nuisances", "peb"], 83: ["inondation", "submersion"] };
const COUCHES_PPR = new Set([95, 96]);
const REPORTS_PPR = {
  PPRI: ["inondation", "ppri"], PPRIF: ["incendie", "pprif"], PPRMVT: ["sols", "pprmvt"], PPRS: ["sismique", "pprsismique"],
  PPRA: ["sols", null], // avalanches : pas de carte dédiée
};

// Valeur d'attribut remise au propre : espaces réduits ; « Null » (identify) et « <Nul> » (donnée) valent vide ;
// une paire de guillemets droits devient une paire de guillemets anglais (" Eco Vallée " → “Eco Vallée”).
function propre(valeur) {
  const t = valeur == null ? "" : String(valeur).replace(/\s+/g, " ").trim();
  return /^(?:null|<nul>)$/i.test(t) ? "" : t.replace(/"\s*([^"]*?)\s*"/g, "“$1”");
}

// « AAAAMMJJ » d'une date qui existe, sinon null.
function dateValide(valeur) {
  const t = propre(valeur);
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(t);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}

/**
 * Prescription lue d'un objet de la sous-couche `couche` (nom `nomCouche`) : { couche, nom, code, details,
 * date }. nom : libellé de l'objet, à défaut nom de la sous-couche ; code : repère du plan (champ TXT), vide
 * pour un sigle en capitales (« EBC ») ; details : valeurs utiles, telles quelles, « … » à la suite d'une
 * valeur coupée par le champ ; date : validation de l'objet (« AAAAMMJJ ») ou null ; insee : commune de l'objet,
 * quand le service la donne (rattachement aux listes du document n° 7).
 */
export function lirePrescription(couche, nomCouche, attributs) {
  const a = attributs ?? {};
  const nom = NOMS[couche] ?? (propre(a.LIBELLE).replace(/\s+-\s+Indiqué .*$/i, "") || propre(nomCouche));
  const texte = propre(a.TXT);
  const code = /^[A-Z_]+$/.test(texte) ? "" : texte;
  const details = [];
  const connus = [nom, code].map((t) => t.toLowerCase());
  for (const n of DETAILS[couche] ?? []) {
    const brut = a[`LIB_VAL${n}`];
    const v = propre(brut);
    if (!v || connus.includes(v.toLowerCase()) || /^zone (rouge|bleue)$/i.test(v)) continue;
    if (CHIFFREES.has(couche) && !/\d/.test(v)) continue;
    connus.push(v.toLowerCase());
    details.push(String(brut).length >= LIMITE_VALEUR ? `${v}…` : v);
  }
  const insee = propre(a.INSEE_SIREN);
  return { couche, nom, code, details, date: dateValide(a.DATVALID), ...(/^\d{5}$/.test(insee) ? { insee } : {}) };
}

/**
 * Enjeu de la note d'une prescription : { enjeu } ; pour un report d'information qui double une carte de
 * la note, { enjeu, carte } avec l'identifiant de cette carte, ou null s'il n'y en a pas (avalanches).
 * Sous-couche ou risque inconnu : urbanisme.
 */
export function enjeuPrescription({ couche, code }) {
  const report = REPORTS[couche] ?? (COUCHES_PPR.has(couche) ? REPORTS_PPR[String(code ?? "").split("-")[0]] : undefined);
  if (report) return { enjeu: report[0], carte: report[1] };
  return { enjeu: ENJEU[couche] ?? "urbanisme" };
}

/** Vrai pour un périmètre d'information (opération d'intérêt national), qui n'est pas une prescription. */
export const estInformation = (p) => INFORMATIONS.has(p.couche);

/** Repère tel qu'il s'écrit : « n° 61 » s'il est tout en chiffres, sinon tel quel. */
export const texteRepere = (code) => (/^\d+$/.test(code) ? `n°\u00a0${code}` : code);

/** « Nom (repère) : « détail » ; « détail » ». */
export function textePrescription({ nom, code, details, piece }) {
  const repere = nom + (code ? ` (${texteRepere(code)})` : "");
  // Pièce du document n° 7 : son texte entier remplace les valeurs coupées du service.
  if (piece) return `${repere} : ${piece.textes.join(" / ")} (${piece.source})`;
  return repere + (details.length ? ` : ${details.map((d) => `«\u00a0${d}\u00a0»`).join(" ; ")}` : "");
}

/** Clé d'une prescription : deux objets de même sous-couche, nom, repère et détails n'en font qu'une. */
export const clePrescription = (p) => [p.couche, p.nom, p.code, ...p.details].join("\u0000");
