// Données du PLUm par parcelle, publiées par la Métropole (service PLUm_Parcelles_Data, celui de son
// application « Zonages ») : zonage, hauteur maximale, emprise au sol, emplacement réservé, marge de recul,
// espace boisé classé, préemption, PPR incendies et inondation, lien vers la fiche du Géoportail de
// l'urbanisme. Donnée dérivée, indicative : le règlement fait seul foi. Module pur, sans ArcGIS.

import { URL_PARCELLES_PLUM } from "./calques.js";

const WKID = 2154;
const CHAMPS = ["SECT_CAD", "PARCELLE", "CODE_INSEE", "COMMUNE", "LIB_TAUX", "HAUTEUR_MAX", "CES", "ER", "MARGE_RECUL",
  "EBC", "PREEMPTION_URBAIN", "PPRIF", "PPRI", "URL_GPU"].join(",");
const MAX_ADRESSE = 6000;

export const MENTION_PARCELLES_PLUM = "Indicatif : données du PLUm par parcelle publiées par la Métropole ; le règlement fait seul foi.";

/** Adresse de la requête des parcelles au point [x, y] (Lambert 93). */
export function requeteParcellesPlumPoint([x, y]) {
  const p = new URLSearchParams({
    geometry: `${x},${y}`, geometryType: "esriGeometryPoint", inSR: String(WKID), spatialRel: "esriSpatialRelIntersects",
    outFields: CHAMPS, returnGeometry: "false", f: "json",
  });
  return `${URL_PARCELLES_PLUM}/query?${p}`;
}

/** Requête { adresse, corps } des parcelles qui coupent l'emprise (anneaux Lambert 93) ; POST si l'adresse est trop longue. */
export function requeteParcellesPlumEmprise(anneaux) {
  const corps = new URLSearchParams({
    geometry: JSON.stringify({ rings: anneaux, spatialReference: { wkid: WKID } }), geometryType: "esriGeometryPolygon",
    inSR: String(WKID), spatialRel: "esriSpatialRelIntersects", outFields: CHAMPS, returnGeometry: "false", f: "json",
  }).toString();
  const base = `${URL_PARCELLES_PLUM}/query`;
  const adresse = `${base}?${corps}`;
  return adresse.length <= MAX_ADRESSE ? { adresse, corps: null } : { adresse: base, corps };
}

const PARTICULES = new Set(["sur", "sous", "le", "la", "les", "de", "du", "des", "en", "aux", "et", "l", "d"]);
// « CAGNES-SUR-MER » → « Cagnes-sur-Mer ».
const nomCommune = (t) => String(t ?? "").toLowerCase()
  .replace(/[^\s\-']+/g, (m, i) => (i > 0 && PARTICULES.has(m) ? m : m.charAt(0).toUpperCase() + m.slice(1)));
const texte = (v) => (v == null ? "" : String(v).trim());
// Zonage : une zone par ligne, sa part entre parenthèses quand la parcelle en couvre plusieurs.
const zonage = (t) => t.split(/\s*\n\s*/).filter(Boolean).map((z) => z.replace(/\(\s*(\d+(?:[.,]\d+)?)\s*%\s*\)/, "($1 %)")).join(" ; ");

/**
 * Parcelles d'une réponse : [{ section, numero, insee, commune, zonage, hauteur, emprise, reserve, marge, ebc,
 * preemption, pprif, ppri, gpu }], rangées par commune, section et numéro, sans doublon. Lève si illisible.
 */
export function lireParcellesPlum(json) {
  if (!Array.isArray(json?.features)) throw new Error("réponse des parcelles du PLUm illisible");
  const vues = new Map();
  for (const { attributes: a = {} } of json.features) {
    const p = {
      section: texte(a.SECT_CAD), numero: Number(a.PARCELLE), insee: texte(a.CODE_INSEE), commune: nomCommune(a.COMMUNE),
      zonage: zonage(texte(a.LIB_TAUX)), hauteur: texte(a.HAUTEUR_MAX), emprise: texte(a.CES), reserve: texte(a.ER), marge: texte(a.MARGE_RECUL),
      ebc: texte(a.EBC), preemption: texte(a.PREEMPTION_URBAIN), pprif: texte(a.PPRIF), ppri: texte(a.PPRI), gpu: texte(a.URL_GPU),
    };
    const cle = `${p.insee} ${p.section} ${p.numero}`;
    if (!vues.has(cle)) vues.set(cle, p);
  }
  return [...vues.values()].sort((a, b) => a.insee.localeCompare(b.insee) || a.section.localeCompare(b.section) || a.numero - b.numero);
}

// « B1a : (51%);B1 : (49%) » (forme du service) → « B1a : 51 %, B1 : 49 % ».
const parts = (t) => t.replace(/\(\s*(\d+(?:[.,]\d+)?)\s*%\s*\)/g, "$1 %").replace(/\s*;\s*/g, ", ").replace(/\s+/g, " ").trim();
// Valeur numérique suivie de son unité (règlement du PLUm : hauteur en m, emprise au sol en %), texte sinon.
const mesure = (t, unite) => (/^\d+(?:[.,]\d+)?$/.test(t) ? `${t.replace(".", ",")} ${unite}` : t);

/** Lignes [libellé, valeur] d'une parcelle, sans les données vides, hors zonage. */
export function lignesParcellePlum(p) {
  return [
    ["Hauteur maximale", mesure(p.hauteur, "m")], ["Emprise au sol", mesure(p.emprise, "%")],
    ["Emplacement réservé", parts(p.reserve)], ["Marge de recul", parts(p.marge)], ["Espace boisé classé", parts(p.ebc)],
    ["Préemption urbaine renforcée", parts(p.preemption)], ["PPR incendies de forêt", parts(p.pprif)], ["PPR inondation", parts(p.ppri)],
  ].filter(([, v]) => v);
}

/** Tableau de la note { titre, entetes, lignes } : une ligne par parcelle ; null sans parcelle. */
export function tableauParcellesPlum(parcelles) {
  if (!parcelles.length) return null;
  const principales = new Set(["Hauteur maximale", "Emprise au sol"]);
  return {
    titre: "Données du PLUm par parcelle (indicatives, Métropole Nice Côte d'Azur)",
    entetes: ["Parcelle", "Zonage", "Hauteur maximale", "Emprise au sol", "Autres données"],
    lignes: parcelles.map((p) => {
      const l = lignesParcellePlum(p);
      const valeur = (n) => l.find(([x]) => x === n)?.[1] ?? "";
      return [`${p.section} ${p.numero}`, p.zonage, valeur("Hauteur maximale"), valeur("Emprise au sol"),
        l.filter(([x]) => !principales.has(x)).map(([x, v]) => `${x} : ${v}`).join(" ; ")];
    }),
  };
}
