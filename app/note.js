// Note d'enjeux : plan de la note en blocs (page de garde, sommaire, synthèse, contexte, enjeux relevés puis
// enjeux à compléter en sections numérotées, sources et réserves), liste et cadrage des vues, nom du fichier.
// Un lien s'écrit « [libellé](adresse) » (app/typo.js) ; la typographie est appliquée à la composition.
// Module pur, sans ArcGIS ni bibliothèque Word : app/note-docx.js compose le .docx, app/carte.js prend les vues.

import { CALQUES } from "./calques.js";
import { FONDS } from "./fonds.js";
import { texteType } from "./fiche.js";
import { surfaceAnneaux, contenanceTotale, texteCommunes } from "./etude.js";
import { cleZone, enumeration, ficheReglement, tableauxDocument, ficheZonesPlum, elementsRegle } from "./reglements.js";
import { dispositionType } from "./dispositions.js";
import { lienNote, hote } from "./typo.js";
import { textePrescription, texteRepere, estInformation } from "./plum.js";
import { tableauParcellesPlum, MENTION_PARCELLES_PLUM } from "./parcelles-plum.js";
import { proceduresDesCommunes, texteProcedures } from "./procedures-plum.js";
import { derogationsDesCommunes, texteDerogations } from "./derogations-plum.js";
import { CPA_PLUM, SUJETS_CPA, cpaDesCommunes } from "./cpa-plum.js";
import { OAP_PLUM, SUJETS_OAP, oapDesPrescriptions, orientationsCommunes } from "./oap-plum.js";

/** Nombre de parcelles au plus dans le tableau des données du PLUm par parcelle de la note. */
export const MAX_PARCELLES_NOTE = 30;

const POUCE_M = 0.0254;
const DPI = 96;
const ECHELLE_MIN = 500;
const ECHELLE_SITUATION_MIN = 25000;
/** Largeur d'une vue en pixels et largeur où elle est imprimée dans la note (17 cm, largeur utile de l'A4). */
export const LARGEUR_VUE_PX = 1600;
export const LARGEUR_PAPIER_M = 0.17;

// Les échelles de la note sont celles du papier : vraies au double décimètre sur la note imprimée.
/** Résolution (m par pixel de la vue) d'une échelle papier 1:echelle. */
export const resolutionEchelle = (echelle) => (echelle * LARGEUR_PAPIER_M) / LARGEUR_VUE_PX;
/** Échelle de la carte cachée (écran à 96 ppp) qui donne l'échelle papier 1:echelle. */
export const echelleEcran = (echelle) => (resolutionEchelle(echelle) * DPI) / POUCE_M;

// Plus petite échelle de la suite 1, 2, 2,5, 5 × 10ⁿ qui vaut au moins `e`.
function echelleNormale(e) {
  for (let n = 2; n < 9; n++) {
    for (const m of [1, 2, 2.5, 5]) if (m * 10 ** n >= e) return m * 10 ** n;
  }
  return 10 ** 9;
}

/** Échelle papier d'une vue de [l, h] px qui contient l'étendue plus `marge` de chaque côté ; 1:500 au moins. */
export function echelleVue([xmin, ymin, xmax, ymax], [l, h] = [LARGEUR_VUE_PX, 1000], marge = 0.15) {
  const resolution = Math.max(((xmax - xmin) * (1 + 2 * marge)) / l, ((ymax - ymin) * (1 + 2 * marge)) / h);
  return Math.max(ECHELLE_MIN, echelleNormale((resolution * l) / LARGEUR_PAPIER_M));
}

/** Échelle papier de la vue de situation : quatre fois celle de l'emprise, 1:25 000 au moins. */
export function echelleSituation(echelle) {
  return Math.max(ECHELLE_SITUATION_MIN, echelleNormale(4 * echelle));
}

/** Échelle graphique : plus longue distance 1, 2 ou 5 × 10ⁿ m qui tient en `maxPx` pixels. */
export function barreEchelle(resolution, maxPx) {
  let metres = 1;
  for (let n = -1; n < 7; n++) {
    for (const m of [1, 2, 5]) if ((m * 10 ** n) / resolution <= maxPx) metres = m * 10 ** n;
  }
  return { metres, px: metres / resolution, libelle: metres >= 1000 ? `${metres / 1000} km` : `${metres} m` };
}

const CALQUE = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
const FOND = Object.fromEntries(FONDS.map((f) => [f.id, f]));

/**
 * Vues de la note : situation (fond Aérien), emprise (fond Plan), puis une par carte relevée des enjeux
 * releves, dans leur ordre (hors cartes sans vue : prescriptions du PLUm rangées dans un autre enjeu).
 * { cle, fond, calque, legende « Intitulé – Source », situation?, proches }
 * ; proches : tous les éléments de la carte sont à moins de 1 km (vue cadrée sur l'emprise élargie).
 */
export function vuesNote(synthese) {
  const vues = [
    { cle: "situation", fond: "aerien", calque: null, legende: `Situation – ${FOND.aerien.attribution}`, situation: true, proches: false },
    { cle: "emprise", fond: "plan", calque: null, legende: `Emprise du projet – ${FOND.plan.attribution}`, proches: false },
  ];
  for (const enjeu of synthese) {
    if (enjeu.etat !== "releve") continue;
    for (const c of enjeu.cartes) {
      if (c.etat !== "releve" || c.sansVue) continue;
      const elements = c.resultat.elements ?? [];
      vues.push({
        cle: c.id, fond: "plan", calque: c.id, legende: `${c.nom} – ${CALQUE[c.id].attribution ?? FOND.plan.attribution}`,
        proches: elements.length > 0 && elements.every((e) => e.proche),
      });
    }
  }
  return vues;
}

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const FORMAT_M2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const m2 = (s) => `${FORMAT_M2.format(Math.round(s))} m²`;
const A_COMPLETER = "à compléter";
const TITRE_DISPOSITIONS = "Dispositions à prendre en compte en phase projet et en phase travaux";

// Texte de donnée remis en forme : « 500m » → « 500 m », « 08 octobre » → « 8 octobre ».
const MOIS = "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre";
const nettoyer = (t) => t.replace(/(\d)(k?m)\b/g, "$1 $2").replace(new RegExp(`\\b0(\\d) (${MOIS})\\b`, "g"), "$1 $2");
// Première lettre en minuscule, sauf sigle (« ZNIEFF »).
const minuscule = (t) => (/^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
// Lien de la note, sous le nom de son hôte (lisible à l'impression).
const lien = (adresse) => lienNote(hote(adresse), adresse);

// Mesures de la lecture (lot C). Part de l'emprise (0 à 1) d'une aire commune ; null sans mesure. Une zone
// qui couvre moins de 1 % de l'emprise est dite « en limite » : elle reste listée, à vérifier sur le plan.
const SEUIL_LIMITE = 0.01;
const partDe = (aire, surface) => (typeof aire === "number" && surface > 0 ? Math.min(1, aire / surface) : null);
const enLimite = (part) => part != null && part < SEUIL_LIMITE;
const pourcent = (part) => `${Math.round(part * 100)} %`;
const textePart = (part) => (part == null ? "" : enLimite(part) ? "en limite de l'emprise" : `${pourcent(part)} de l'emprise`);
// Part d'une zone ou d'un zonage : écrite seulement sous 10 % de l'emprise (part arrondie), où elle signale une
// zone marginale ; au-delà, elle n'apprend rien au lecteur. Les prescriptions du PLUm gardent leur part.
const petite = (part) => part != null && Math.round(part * 100) < 10;
const textePartZone = (part) => (petite(part) ? textePart(part) : "");
// Zones triées par part décroissante quand toutes sont mesurées (tri stable), sinon dans l'ordre reçu.
const parPart = (zones) => (zones.every((z) => z.part != null) ? [...zones].sort((a, b) => b.part - a.part) : zones);

const ROSE = ["au nord", "au nord-est", "à l'est", "au sud-est", "au sud", "au sud-ouest", "à l'ouest", "au nord-ouest"];
/** Direction d'un vecteur [dx, dy] (Lambert 93) sur la rose à huit branches : « à l'ouest ». */
export function orientation([dx, dy]) {
  return ROSE[(Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) + 8) % 8];
}

/** Distance arrondie : « à moins de 10 m », « à 40 m » (à 5 m près), « à 120 m » (à 10 m près), « à 1,2 km ». */
export function texteDistance(d) {
  if (d < 10) return "à moins de 10 m";
  if (d < 100) return `à ${Math.round(d / 5) * 5} m`;
  if (d < 995) return `à ${Math.round(d / 10) * 10} m`;
  return `à ${String(Math.round(d / 100) / 10).replace(".", ",")} km`;
}

// Proximité d'un élément seulement proche : sa distance mesurée (et sa direction), à défaut « à moins de 1 km ».
// Sans direction quand le point le plus proche se confond avec le centre de l'emprise (emprise en U).
const proximite = (e, direction = true) => (typeof e.distance === "number"
  ? texteDistance(e.distance) + (direction && e.vers && Math.hypot(...e.vers) >= 1 ? ` ${orientation(e.vers)}` : "") : "à moins de 1 km");

/**
 * Texte d'un élément lu : libellé, numéro, nom, puis entre parenthèses sa proximité (élément seulement
 * proche) et son détail, enfin sa part de l'emprise de `surface` m² (élément mesuré) ; null pour un type inconnu.
 */
export function texteElement(e, surface = 0) {
  const t = texteType(e.type);
  if (!t) return null;
  // Objet recensé resté sans mesure : sa position n'est pas affirmée (il n'est pas donné pour sur le terrain).
  const precisions = [e.proche ? proximite(e) : e.nonMesure ? "position non mesurée" : "", e.detail ? nettoyer(e.detail) : ""].filter(Boolean);
  const part = e.proche ? "" : textePartZone(partDe(e.aire, surface));
  return t.libelle + (e.numero ? ` n° ${e.numero}` : "") + (e.nom ? `, ${nettoyer(e.nom)}` : "")
    + (precisions.length ? ` (${precisions.join(" ; ")})` : "") + (part ? `, ${part}` : "");
}

// Numéros triés, suites de trois ou plus en « 40 à 44 ».
function suites(numeros) {
  const textes = [];
  for (let i = 0; i < numeros.length;) {
    let j = i;
    while (j + 1 < numeros.length && numeros[j + 1] === numeros[j] + 1) j++;
    if (j - i >= 2) textes.push(`${numeros[i]} à ${numeros[j]}`); else textes.push(...numeros.slice(i, j + 1).map(String));
    i = j + 1;
  }
  return textes;
}

/**
 * Parcelles par commune et section, numéros triés : « Nice, section OB n° 222 ; section OV n° 19, 20, 40 à 44 » ; avec leur
 * contenance si `avecContenance` (parcelles choisies), en suites sinon (parcelles touchées par une emprise
 * dessinée, dont la contenance entière ne dit rien de l'emprise) ; `avecContenance` = "prise" : surface prise
 * par l'emprise sur chacune (« 51 (300 m² sur 900 m²) », la contenance seule si la parcelle est prise en
 * entier, à 5 % près : la surface de la géométrie s'écarte de la contenance cadastrale). `communes` :
 * [{ code, nom }] de l'étude.
 */
export function texteParcelles(parcelles, communes, avecContenance) {
  const groupes = new Map();
  for (const p of parcelles) {
    const commune = communes.find((c) => c.code && c.code === p.commune)?.nom ?? "";
    const cle = `${commune}\u0000${p.section}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), p]);
  }
  let precedente = "";
  return [...groupes].sort(([a], [b]) => a.localeCompare(b, "fr")).map(([cle, liste]) => {
    const [commune, section] = cle.split("\u0000");
    const nouvelle = commune && commune !== precedente; // la commune n'est écrite qu'à sa première section
    precedente = commune;
    liste.sort((a, b) => Number(a.numero) - Number(b.numero));
    const entiers = liste.every((p) => typeof p.numero === "number" && Number.isInteger(p.numero));
    const prise = (p) => (typeof p.contenance !== "number" ? m2(p.prise) : p.prise >= 0.95 * p.contenance ? m2(p.contenance) : `${m2(p.prise)} sur ${m2(p.contenance)}`);
    const surface = (p) => (avecContenance === "prise" ? ` (${prise(p)})`
      : avecContenance && typeof p.contenance === "number" ? ` (${m2(p.contenance)})` : "");
    const numeros = avecContenance || !entiers ? liste.map((p) => `${p.numero}${surface(p)}`) : suites(liste.map((p) => p.numero));
    return `${nouvelle ? `${commune}, ` : ""}section ${section} n° ${numeros.join(", ")}`;
  }).join(" ; ");
}

// Liste ponctuée : « ; » à la fin de chaque puce, « . » à la dernière.
const ponctuer = (items) => items.map((t, i) => t.replace(/[\s.;]+$/, "") + (i === items.length - 1 ? "." : " ;"));

// Enjeux sans carte, pièces à rassembler par l'architecte (skill note-enjeux-projet).
const ENJEUX_A_COMPLETER = [
  ["Nappe et perméabilité", ["Études géotechniques et suivis piézométriques", "Niveaux de la nappe (m NGF) et perméabilité des sols"]],
  ["Sols et fondations", ["Sondages et étude géotechnique : stratigraphie, risque de liquéfaction", "Système de fondation envisagé"]],
  ["Mobilité et logistique", ["Étude de circulation", "Accès, desserte en transports en commun, stationnement", "Qualité de l'air aux abords des voies (AtmoSud)", "Classement sonore des voies (arrêté préfectoral)"]],
  ["Énergie", ["Exigences de la RE2020", "Énergies renouvelables et réseau de chaleur disponibles", "Potentiel solaire des toitures (carte de la Métropole, sans unité documentée)"]],
  ["Réseaux", ["Réseaux existants et postes de transformation (concessionnaires)", "Réseaux à dévoyer"]],
  ["Végétalisation", ["Pleine terre et coefficient de biotope du PLUm", "Désimperméabilisation, îlot de chaleur"]],
  ["Mémoire du site", ["Démolition ou réhabilitation", "Repérage de l'amiante avant démolition", "Diagnostic ressources et réemploi des matériaux"]],
];

// Phrase terminée par un seul point.
const phrase = (t) => t.trim().replace(/[\s.;]+$/, "") + ".";

// Faits courts de zones (triées, { code, part }) : « zones B6 et IGA (3 %) du PPRi » (part écrite sous 10 %),
// puis « zone R3 en limite » ; sans mesure, « zones B6 et IGA du PPRi ».
function resumeZones(zones, de) {
  const liste = (z, avecPart) => `${z.length > 1 ? "zones" : "zone"} ${enumeration(z.map((x) => (avecPart && petite(x.part) ? `${x.code} (${pourcent(x.part)})` : x.code)))}`;
  const limites = zones.filter((z) => enLimite(z.part));
  const autres = zones.filter((z) => !enLimite(z.part));
  if (!autres.length) return [`${liste(limites, false)} du ${de}, en limite`];
  return [`${liste(autres, true)} du ${de}`, ...(limites.length ? [`${liste(limites, false)} en limite`] : [])];
}

// Documents (fiches de règlement) des éléments `elements` dont la fiche connaît la zone, dans l'ordre
// d'apparition, leurs zones par part décroissante de l'emprise de `surface` m² quand elles sont mesurées ;
// rend aussi les éléments restants, sans fiche.
function documentsDesElements(elements, reglement, surface) {
  const documents = new Map();
  const restants = [];
  for (const e of elements) {
    const fiche = e.ppr ? reglement(e.ppr) : null;
    const nom = cleZone(fiche, e);
    if (!fiche?.zones[nom]) { restants.push(e); continue; }
    if (!documents.has(fiche.id)) documents.set(fiche.id, { fiche, aires: new Map() });
    const { aires } = documents.get(fiche.id);
    // Même zone sous deux types : aires sommées ; une aire inconnue laisse la zone sans mesure.
    aires.set(nom, aires.has(nom) ? (typeof aires.get(nom) === "number" && typeof e.aire === "number" ? aires.get(nom) + e.aire : undefined) : e.aire);
  }
  const blocs = [...documents.values()].map(({ fiche, aires }) => {
    const zones = parPart([...aires].map(([code, aire]) => ({ code, part: partDe(aire, surface) })));
    const codes = zones.map((z) => z.code);
    return {
      entete: [phrase(`${fiche.nom}, ${fiche.approbation}`), phrase(`${fiche.lienLibelle ?? "Règlement"} : ${lien(fiche.lien)}`),
        phrase(fiche.reserve ?? "Le règlement fait seul foi")].join(" "),
      nomCourt: fiche.nomCourt,
      resume: resumeZones(zones, fiche.nomCourt),
      sens: zones.map((z) => `Zone ${z.code}${petite(z.part) ? ` (${textePart(z.part)})` : ""} : ${fiche.zones[z.code].sens}`),
      tableaux: tableauxDocument(fiche, codes),
      obligations: obligationsDesZones(fiche, codes),
    };
  });
  return { documents: blocs, restants };
}

// Lignes d'un tableau de règles (une zone du PLUm, ou ses dispositions générales) : les sujets réglés, dans
// l'ordre du règlement ; chaque règle en parties (la sous-zone, puis chaque commune), chaque partie en éléments,
// coupés aux points-virgules, majuscule en tête. `parties` : sujet → [{ lieu, texte }].
function lignesRegles(sujets, parties) {
  return sujets.filter((s) => parties[s]).map((s) => ({ sujet: s, parties: parties[s].map((p) => ({ lieu: p.lieu, items: elementsRegle(p.texte) })) }));
}

// Obligations des zones touchées d'un document : celles communes à toutes ces zones une fois, sans préfixe ;
// les autres préfixées « Zone X : » quand plusieurs zones sont touchées.
function obligationsDesZones(fiche, codes) {
  // Une obligation n'est écrite qu'une fois : sans préfixe si toutes les zones touchées la portent, sinon
  // précédée des zones qui la portent.
  const zonesParObligation = new Map();
  for (const c of codes) for (const o of fiche.zones[c].obligations) zonesParObligation.set(o, [...(zonesParObligation.get(o) ?? []), c]);
  const propres = [];
  const communes = [];
  for (const [o, zones] of zonesParObligation) {
    if (zones.length === codes.length) communes.push(o);
    else propres.push(`${zones.length > 1 ? "Zones" : "Zone"} ${enumeration(zones)} : ${o.charAt(0).toLowerCase()}${o.slice(1)}`);
  }
  return [...propres, ...communes];
}

// Faits courts des éléments sans fiche de règlement, pour la synthèse : un fait par libellé, ses noms réunis
// (« zone bleue du PPR inondation, B6 et B5 »), suivi de la distance du plus proche quand tous sont seulement
// proches (« à 120 m », à défaut « à moins de 1 km »), de « en limite » quand tous le sont, ou de « position
// non mesurée » pour des objets recensés restés sans mesure.
function resumeElements(elements, surface) {
  const groupes = new Map();
  for (const e of elements) {
    const cle = `${texteType(e.type).libelle}\u0000${e.proche ? "proche" : e.nonMesure ? "non-mesure" : ""}`;
    const g = groupes.get(cle) ?? { n: 0, noms: [], distances: [], limites: [] };
    g.n++;
    if (e.nom && !g.noms.includes(nettoyer(e.nom))) g.noms.push(nettoyer(e.nom));
    g.distances.push(e.distance);
    g.limites.push(enLimite(partDe(e.aire, surface)));
    groupes.set(cle, g);
  }
  return [...groupes].map(([cle, { n, noms, distances, limites }]) => {
    const [libelle, etat] = cle.split("\u0000");
    const suite = etat === "non-mesure" ? " (position non mesurée)" : etat !== "proche" ? (limites.every(Boolean) ? ", en limite" : "")
      : ` (${distances.every((d) => typeof d === "number") ? texteDistance(Math.min(...distances)) : "à moins de 1 km"})`;
    // Au-delà de quatre éléments (anciens sites industriels d'un centre-ville), leur nombre.
    return minuscule(libelle) + (n > 4 ? `, ${n} éléments` : noms.length ? `, ${enumeration(noms)}` : "") + suite;
  });
}

// « AAAAMMJJ » d'une donnée en « 25 octobre 2019 ».
const dateDonnee = (t) => FORMAT_DATE.format(new Date(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8)));

// Suite de la référence du PLUm : validation la plus récente des objets relevés (zones et prescriptions). Un
// objet en plusieurs polygones ne garde que sa date la plus récente : une plage de dates serait fausse.
function validation(objets) {
  const dates = objets.map((o) => o.date).filter(Boolean).sort();
  return dates.length ? ` ; validation la plus récente des objets relevés : ${dateDonnee(dates.at(-1))}` : "";
}

// Faits des prescriptions : texte de chacune, suivi de sa part de l'emprise quand elle est mesurée. Les
// prescriptions de même nom qui n'ont qu'un repère (ni détail ni part) tiennent en une ligne, repères réunis
// dans l'ordre : « Patrimoine bâti remarquable (n° 7, 61 et 68) ».
function faitsPrescriptions(prescriptions, surface) {
  const part = (p) => partDe(p.aire, surface);
  const nue = (p) => p.code && !p.details.length && part(p) == null;
  const groupe = (p) => prescriptions.filter((q) => nue(q) && q.couche === p.couche && q.nom === p.nom);
  const ordre = new Intl.Collator("fr", { numeric: true });
  return prescriptions.flatMap((p) => {
    const memes = nue(p) ? groupe(p) : [p];
    if (memes.length < 2) return [textePrescription(p) + (part(p) != null ? `, ${textePart(part(p))}` : "")];
    if (memes[0] !== p) return [];
    const codes = memes.map((q) => q.code).sort(ordre.compare);
    return [`${p.nom} (${codes.every((c) => /^\d+$/.test(c)) ? "n°\u00a0" : ""}${enumeration(codes)})`];
  });
}

// Fait court des prescriptions d'une carte du PLUm : leurs noms entre guillemets jusqu'à trois, au-delà leur
// nombre. `report` : reports d'information (repère à la suite du nom) ; `seules` : carte sans zone, le PLUm
// n'est pas encore nommé.
function resumePrescriptions(prescriptions, report, seules) {
  if (!prescriptions.length) return [];
  const noms = [...new Set(prescriptions.map((p) => `« ${p.nom} »${report && p.code ? ` (${p.code})` : ""}`))];
  if (report) return [noms.length <= 3 ? `${noms.length > 1 ? "reports" : "report"} du PLUm, ${enumeration(noms)}` : `${prescriptions.length} reports du PLUm`];
  if (noms.length <= 3) return [enumeration(noms) + (seules ? " au PLUm" : "")];
  return [`${prescriptions.length} prescriptions${prescriptions.some(estInformation) ? " ou informations" : ""}${seules ? " du PLUm" : ""}`];
}

// Faits (n.1), faits courts (resume, pour la synthèse et le constat), dispositions générales (n.2), document de
// référence ou réserve d'une carte relevée, et documents des zones qui ont une fiche de règlement (en-tête,
// sens, tableaux, obligations). `n` : numéro de la section ; `surface` : celle de l'emprise, en m² ;
// `communes` : celles de l'étude ([{ code, nom }]), pour les spécificités locales du règlement du PLUm.
function faitsEtDispositions(c, reglement, n, surface, communes = []) {
  const r = c.resultat;
  if (r.zones) {
    // Règlement du PLUm : cité une fois, dans la référence, quand toutes les zones partagent la même adresse.
    const adresses = new Set(r.zones.map((z) => z.url ?? ""));
    const commune = adresses.size === 1 ? [...adresses][0] : "";
    const libelle = (z) => minuscule(z.libelle.replace(/^Zone\s+\S+\s*:\s*/i, ""));
    const zones = parPart(r.zones.map((z) => ({ ...z, part: partDe(z.aire, surface) })));
    // Prescriptions : repère et détails de la donnée, part de l'emprise des prescriptions surfaciques mesurées.
    const prescriptions = r.prescriptions ?? [];
    const faits = [
      ...zones.map((z) => `Zone ${z.code}${z.libelle ? ` (${libelle(z)})` : ""}${petite(z.part) ? `, ${textePart(z.part)}` : ""}${z.url && !commune ? ` ; règlement : ${lien(z.url)}` : ""}`),
      ...faitsPrescriptions(prescriptions, surface),
    ];
    const codes = zones.map((z) => z.code);
    // Zones qui ont leur fiche de règlement : un tableau de règles par zone (sujet, règle sur toute la largeur),
    // la plus étendue d'abord, puis les dispositions générales du règlement, et les obligations en n.2 ; les
    // autres zones gardent la phrase générale.
    const { fiche, codes: avecFiche, sansSpecificites } = ficheZonesPlum(codes, communes);
    const sansFiche = codes.filter((code) => !avecFiche.includes(code));
    // Spécificités locales non reprises (commune hors des fiches, ou inconnue) : le tableau ne donne que la règle
    // de la sous-zone, qu'elles peuvent durcir ou assouplir. La réserve suit le tableau et ouvre les obligations.
    const ailleurs = sansSpecificites === null ? "de la commune" : sansSpecificites.length ? `de ${enumeration(sansSpecificites)}` : "";
    const documents = !fiche ? [] : [{
      entete: [phrase(`${fiche.nom}, ${fiche.approbation}`), phrase(`${fiche.lienLibelle} : ${lien(fiche.lien)}`), phrase(fiche.reserve)].join(" "),
      nomCourt: fiche.nomCourt, sens: [], tableaux: [],
      regles: [
        ...zones.filter((z) => avecFiche.includes(z.code)).map((z) => ({
          titre: `Zone ${z.code}${z.libelle ? ` – ${libelle(z)}` : ""}${petite(z.part) ? ` (${textePart(z.part)})` : ""}`,
          lignes: lignesRegles(fiche.sujets, fiche.zones[z.code].parties),
        })),
        { titre: "Toutes zones – dispositions générales du règlement",
          lignes: lignesRegles(fiche.sujets, Object.fromEntries(Object.entries(fiche.familles.g.dispositions).map(([s, t]) => [s, [{ lieu: null, texte: t }]]))) },
      ],
      obligations: [...(ailleurs ? [`Les spécificités locales ${ailleurs}, non reprises ici, seront vérifiées aux articles cités du règlement : elles peuvent modifier les règles qui suivent`] : []),
        ...obligationsDesZones(fiche, avecFiche)],
      reserve: ailleurs ? `Les spécificités locales ${ailleurs} ne sont pas reprises : voir les articles cités du règlement.` : "",
    }];
    // Cahier des prescriptions architecturales : compléments de l'article 2.2 propres aux communes de l'étude.
    const cpa = codes.length ? cpaDesCommunes(communes.map((x) => x.code)) : [];
    if (cpa.length) documents.push({
      entete: [phrase(`${CPA_PLUM.nom}, ${CPA_PLUM.approbation}`), phrase(CPA_PLUM.reserve)].join(" "),
      nomCourt: CPA_PLUM.nom, sens: [], tableaux: [], obligations: [], reserve: "",
      regles: cpa.map((x) => ({
        titre: `${x.nom} – compléments de l'article 2.2 (${x.pages})`,
        lignes: lignesRegles(SUJETS_CPA, Object.fromEntries(Object.entries(x.dispositions).map(([s, t]) => [s, [{ lieu: null, texte: t }]]))),
      })),
    });
    // OAP sectorielles touchées : leurs orientations par sujet, puis les orientations communes à toutes et les
    // OAP thématiques qu'elles doivent respecter ; compatibilité exigée, en obligation.
    const oap = oapDesPrescriptions(prescriptions);
    if (oap.length) {
      const enParties = (o) => Object.fromEntries(Object.entries(o).map(([s, t]) => [s, [{ lieu: null, texte: t }]]));
      const { generales, thematiques } = orientationsCommunes();
      documents.push({
        entete: [phrase(`${OAP_PLUM.nom}, ${OAP_PLUM.approbation}`), phrase(OAP_PLUM.reserve)].join(" "),
        nomCourt: OAP_PLUM.nom, sens: [], tableaux: [], reserve: "",
        regles: [
          ...oap.map((o) => ({ titre: `${o.nom} (${o.pages})`, lignes: lignesRegles(SUJETS_OAP, enParties(o.orientations)) })),
          ...(Object.keys(generales).length ? [{ titre: "Toutes les OAP sectorielles – orientations communes", lignes: lignesRegles(Object.keys(generales), enParties(generales)) }] : []),
          ...thematiques.map((t) => ({ titre: `${t.nom} (${t.pages})`, lignes: lignesRegles(Object.keys(t.orientations), enParties(t.orientations)) })),
        ],
        obligations: [`Le projet devra être compatible avec ${oap.length > 1 ? `les OAP ${enumeration(oap.map((o) => o.nom.replace(/^OAP (thématique )?/, "")))}` : `l'${oap[0].nom}`} et avec les orientations communes aux OAP sectorielles`],
      });
    }
    const dispositions = [];
    if (sansFiche.length) dispositions.push(`Le projet devra respecter le règlement ${sansFiche.length > 1 ? "des zones" : "de la zone"} ${enumeration(sansFiche)} du PLUm`);
    // Un périmètre d'information (opération d'intérêt national) ne prescrit rien ; un report renvoie à son document.
    const aPrendre = c.report ? [] : prescriptions.filter((p) => !estInformation(p));
    if (aPrendre.length === 1) dispositions.push(`Le projet devra prendre en compte la prescription « ${aPrendre[0].nom} »${aPrendre[0].code ? ` (${texteRepere(aPrendre[0].code)})` : ""} du PLUm`);
    // Sans nombre : les lignes du n.1 réunissent des repères et comptent le périmètre d'information.
    if (aPrendre.length > 1) dispositions.push(`Le projet devra prendre en compte les prescriptions du PLUm relevées au ${n}.1`);
    if (c.report) {
      dispositions.push(prescriptions.length > 1 ? "Les périmètres reportés au PLUm à titre informatif seront vérifiés sur les documents d'origine"
        : "Le périmètre reporté au PLUm à titre informatif sera vérifié sur le document d'origine");
    }
    const resume = [];
    if (codes.length) resume.push(...resumeZones(zones, "PLUm"));
    resume.push(...resumePrescriptions(prescriptions, Boolean(c.report), !codes.length));
    return {
      faits, resume, dispositions, documents,
      reference: `Référence : Plan local d'urbanisme métropolitain (PLUm) de la Métropole Nice Côte d'Azur, règlement et documents graphiques${commune ? ` (${lien(commune)})` : ""}${validation([...r.zones, ...prescriptions])}.`,
    };
  }
  const { documents, restants } = documentsDesElements(r.elements, reglement, surface);
  const connus = restants.filter((e) => texteType(e.type));
  const faits = connus.map((e) => texteElement(e, surface) + (e.url ? ` ; fiche : ${lien(e.url)}` : ""));
  const dispositions = connus.map((e) => dispositionType(e.type) ?? texteType(e.type).contrainte);
  const resume = [...documents.flatMap((d) => d.resume), ...resumeElements(connus, surface)];
  // Réserve de la donnée : sans objet quand tous les éléments renvoient à leur règlement, cité plus haut.
  const mention = CALQUE[c.id].mention;
  const reserve = !mention || (documents.length && !connus.length) ? ""
    : /^Indicatif/.test(mention) ? mention.replace(/^Indicatif/, "Donnée indicative") : `Réserve : ${mention}`;
  return { faits, resume, dispositions, documents, reference: reserve };
}

/**
 * Plan de la note : liste de blocs { type, ... } :
 * - garde { titre, nom, client, lieu, date, architecte: lignes non vides, logo, pied: texte du pied de page } ;
 * - sommaire (table des matières des titres) ;
 * - titre1 / titre2 / paragraphe { texte } ; puces { items } ; vue { cle } ; legende { texte } ; saut ;
 * - tableau { titre, entetes, lignes } (principales dispositions d'un règlement de PPR).
 * `synthese` : syntheseEnjeux ; `cadastre` : parcelles lues (si l'étude n'en a pas) ; `date` : Date ;
 * `reglement` : fiche d'un document par son identifiant (app/reglements.js), remplaçable pour les essais ;
 * `altitude` : { min, max } du terrain en m NGF (lireEmprise), ou rien.
 */
export function planNote({ etude, reglages, synthese, cadastre, date, reglement = ficheReglement, altitude = null, plumParcelles = null }) {
  const blocs = [];
  const dateTexte = FORMAT_DATE.format(date);
  const communes = texteCommunes(etude.communes);
  const lieu = [etude.adresse.trim(), communes].filter(Boolean).join(", ");
  const nom = etude.nom.trim() || "Étude sans nom";
  const vues = new Map(vuesNote(synthese).map((v) => [v.cle, v]));
  const vue = (cle) => [{ type: "vue", cle }, { type: "legende", texte: vues.get(cle).legende }];
  const surface = surfaceAnneaux(etude.emprise);
  // Enjeux détaillés : une carte relevée, ou à vérifier.
  const aRelever = (e) => e.cartes.some((c) => c.etat === "releve");
  const releves = synthese.filter((e) => e.cartes.some((c) => c.etat === "releve" || c.etat === "a-verifier"));
  // Cartes relevées de chaque enjeu détaillé, lues une fois : la synthèse et les sections en partent.
  const lues = new Map(releves.map((enjeu, i) => [enjeu.id,
    enjeu.cartes.filter((c) => c.etat === "releve").map((c) => ({ carte: c, ...faitsEtDispositions(c, reglement, i + 1, surface, etude.communes) }))]));
  // Faits courts d'un enjeu : ceux de ses cartes relevées, puis ses cartes à vérifier.
  const resumeEnjeu = (enjeu, aVerifier = true) => [
    ...lues.get(enjeu.id).flatMap((l) => l.resume),
    ...(aVerifier ? enjeu.cartes.filter((c) => c.etat === "a-verifier").map((c) => `${minuscule(c.nom)} à vérifier`) : []),
  ].join(" ; ");
  // Noms des cartes d'un état ; une carte limitée à un territoire, ou dont la donnée ne couvre pas tout, garde
  // sa réserve (« donnée disponible à Nice seulement », « hors ligne des Chemins de fer de Provence »).
  const cartesEtat = (etat) => synthese.flatMap((e) => e.cartes.filter((c) => c.etat === etat).map((c) => {
    const reserve = c.couverture ? `donnée disponible à ${c.couverture}` : c.reserve;
    return reserve && etat === "rien" ? `${c.nom} (${reserve})` : c.nom;
  }));

  blocs.push({
    type: "garde", titre: "Note d'enjeux", nom, client: etude.client.trim(), lieu, date: dateTexte,
    architecte: [reglages.nom, reglages.agence, reglages.adresse, reglages.telephone, reglages.courriel].map((t) => t.trim()).filter(Boolean),
    logo: reglages.logo || "", pied: `${nom} · ${dateTexte}`,
  });
  blocs.push({ type: "saut" }, { type: "sommaire" }, { type: "saut" });

  // Synthèse
  blocs.push({ type: "titre1", texte: "Synthèse" });
  blocs.push({ type: "paragraphe", texte: `La présente note établit les déterminants réglementaires et environnementaux du site de l'étude « ${nom} »${lieu ? `, ${lieu}` : ""}, pour en repérer les points bloquants en amont de la conception et fixer un cadre réaliste au projet.` });
  if (releves.length) {
    blocs.push({ type: "paragraphe", texte: "Les cartes consultées relèvent les enjeux suivants :" });
    blocs.push({ type: "puces", items: releves.map((e) => `${e.intitule} : ${resumeEnjeu(e)}.`) });
  } else {
    blocs.push({ type: "paragraphe", texte: "Les cartes consultées ne relèvent aucun enjeu." });
  }
  const rien = cartesEtat("rien");
  const absentes = cartesEtat("hors-couverture");
  const injoignables = cartesEtat("injoignable");
  if (rien.length) blocs.push({ type: "paragraphe", texte: `Sans contrainte relevée : ${rien.join(", ")}.` });
  if (absentes.length) blocs.push({ type: "paragraphe", texte: `Sans donnée sur ce site : ${absentes.join(", ")}.` });
  if (injoignables.length) blocs.push({ type: "paragraphe", texte: `Cartes injoignables lors de la production de la note, à consulter directement : ${injoignables.join(", ")}.` });
  blocs.push({ type: "paragraphe", texte: `La prise en compte de ces enjeux dès l'esquisse permet de maîtriser la procédure et la conception du projet. Les enjeux que les cartes ne couvrent pas font l'objet des sections ${releves.length + 1} à ${releves.length + ENJEUX_A_COMPLETER.length}, à compléter.` });

  // Contexte
  const parcelles = etude.parcelles.length ? etude.parcelles : (cadastre?.parcelles ?? []);
  const choisies = etude.parcelles.length > 0;
  const references = texteParcelles(parcelles, etude.communes, choisies);
  blocs.push({ type: "titre1", texte: "Contexte" });
  blocs.push({ type: "paragraphe", texte: `Client : ${etude.client.trim() || A_COMPLETER}.` });
  blocs.push({ type: "paragraphe", texte: `Adresse : ${lieu || A_COMPLETER}.` });
  blocs.push({ type: "paragraphe", texte: `Programme : ${etude.programme.trim().replace(/[\s.;:]+$/, "") || A_COMPLETER}.` });
  // Emprise dessinée et lecture mesurée : surface prise sur chaque parcelle, parcelles en limite (moins de
  // 1 % de l'emprise) à part ; sinon la liste des parcelles choisies ou touchées.
  if (!choisies && parcelles.length && parcelles.every((p) => typeof p.prise === "number")) {
    const limites = parcelles.filter((p) => enLimite(partDe(p.prise, surface)));
    const prises = parcelles.filter((p) => !limites.includes(p));
    if (prises.length) blocs.push({ type: "paragraphe", texte: `Parcelles de l'emprise : ${texteParcelles(prises, etude.communes, "prise")}.` });
    if (limites.length) blocs.push({ type: "paragraphe", texte: `Parcelles en limite de l'emprise : ${texteParcelles(limites, etude.communes, false)}.` });
  } else {
    blocs.push({ type: "paragraphe", texte: `${choisies || !references ? "Parcelles" : "Parcelles touchées par l'emprise"} : ${references || A_COMPLETER}.` });
  }
  blocs.push({
    type: "paragraphe",
    texte: etude.mode === "parcelles"
      ? `Contenance cadastrale totale : ${m2(contenanceTotale(etude.parcelles))}.`
      : `Surface de l'emprise : ${m2(surface)}.`,
  });
  // Altitude du terrain (IGN), quand la lecture l'a donnée.
  const NGF = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const cotes = typeof altitude?.min === "number" && typeof altitude?.max === "number"
    ? `${NGF.format(altitude.min) === NGF.format(altitude.max) ? NGF.format(altitude.min) : `${NGF.format(altitude.min)} à ${NGF.format(altitude.max)}`} m NGF` : "";
  if (cotes) blocs.push({ type: "paragraphe", texte: `Altitude du terrain : ${cotes} (IGN, RGE ALTI ; au centre et sur le contour de l'emprise).` });
  blocs.push(...vue("situation"), ...vue("emprise"));

  // Enjeux releves
  releves.forEach((enjeu, i) => {
    const n = i + 1;
    blocs.push({ type: "titre1", texte: `${n} – ${enjeu.intitule}` });
    blocs.push({ type: "titre2", texte: `${n}.1 Étude réglementaire` });
    const constat = resumeEnjeu(enjeu, false);
    if (constat) blocs.push({ type: "paragraphe", texte: `Les cartes relèvent : ${constat}.` });
    const parDocument = []; // obligations de chaque document de règlement : { titre, items }
    const dispositions = [];
    for (const { carte: c, faits, dispositions: d, documents, reference } of lues.get(enjeu.id)) {
      // Prescriptions du PLUm rangées dans cet enjeu : pas de vue (celle du PLUm est en urbanisme).
      blocs.push({ type: "paragraphe", texte: `${c.report ? `${c.nom}, report à titre informatif` : c.nom} :`, fort: true });
      if (!c.sansVue) blocs.push(...vue(c.id));
      if (faits.length) blocs.push({ type: "puces", items: faits });
      for (const doc of documents) {
        blocs.push({ type: "paragraphe", texte: doc.entete });
        if (doc.sens.length) blocs.push({ type: "puces", items: doc.sens });
        for (const t of doc.tableaux) blocs.push({ type: "tableau", ...t });
        for (const t of doc.regles ?? []) blocs.push({ type: "regles", ...t });
        if (doc.reserve) blocs.push({ type: "paragraphe", texte: doc.reserve });
        if (doc.obligations.length) parDocument.push({ titre: doc.nomCourt, items: doc.obligations });
      }
      if (reference) blocs.push({ type: "paragraphe", texte: reference.replace(/\.?$/, ".") });
      // PLUm : procédures propres aux communes de l'étude (déclarations de projet, mises en compatibilité).
      // et études dérogatoires (discontinuité loi Montagne, UTN…) des mêmes communes.
      const codesCommunes = etude.communes.map((x) => x.code).filter(Boolean);
      const procedures = c.id === "plum" ? texteProcedures(proceduresDesCommunes(codesCommunes)) : "";
      if (procedures) blocs.push({ type: "paragraphe", texte: procedures });
      const derogations = c.id === "plum" ? texteDerogations(derogationsDesCommunes(codesCommunes)) : "";
      if (derogations) blocs.push({ type: "paragraphe", texte: derogations });
      // PLUm : données par parcelle publiées par la Métropole, indicatives, après la référence du règlement.
      const parcelles = c.id === "plum" ? (plumParcelles?.parcelles ?? []) : [];
      if (parcelles.length) {
        blocs.push({ type: "tableau", ...tableauParcellesPlum(parcelles.slice(0, MAX_PARCELLES_NOTE)) },
          { type: "paragraphe", texte: MENTION_PARCELLES_PLUM });
        const reste = parcelles.length - MAX_PARCELLES_NOTE;
        if (reste > 0) blocs.push({ type: "paragraphe", texte: `Données des ${reste} autres parcelles non reproduites ; elles se lisent au toucher sur la carte.` });
      }
      for (const t of d) if (!dispositions.includes(t)) dispositions.push(t);
    }
    for (const x of enjeu.cartes) if (x.etat === "a-verifier" && !dispositions.includes(x.disposition)) dispositions.push(x.disposition);
    // Inondation : la cote d'implantation part d'une cote de référence, à rapprocher de l'altitude du terrain.
    if (enjeu.id === "inondation" && cotes && lues.get(enjeu.id).some((l) => l.carte.id === "ppri")) {
      blocs.push({ type: "paragraphe", texte: `Altitude du terrain : ${cotes} (IGN, RGE ALTI) ; la cote de référence se lit sur le plan de zonage du PPR.` });
    }
    const autres = enjeu.cartes.filter((x) => x.etat !== "releve").map((x) => `${x.nom} : ${x.etat === "a-verifier" ? x.remarque
      : x.etat === "rien" ? `rien à signaler${x.reserve ? ` (${x.reserve})` : ""}` : x.etat === "injoignable" ? "injoignable lors de la production" : "sans donnée sur ce site"}`);
    if (autres.length) blocs.push({ type: "paragraphe", texte: `${aRelever(enjeu) ? "Autres cartes" : "Cartes"} de l'enjeu. ${autres.join(" ; ")}.` });
    blocs.push({ type: "titre2", texte: `${n}.2 ${TITRE_DISPOSITIONS}` });
    if (parDocument.length > 1) {
      // Plusieurs règlements : une liste par document, sous son nom, puis les dispositions générales.
      for (const g of parDocument) {
        blocs.push({ type: "paragraphe", texte: `${g.titre[0].toUpperCase()}${g.titre.slice(1)} :`, fort: true });
        blocs.push({ type: "puces", items: ponctuer(g.items) });
      }
      if (dispositions.length) blocs.push({ type: "paragraphe", texte: "Autres dispositions :", fort: true }, { type: "puces", items: ponctuer(dispositions) });
    } else {
      const toutes = [...new Set([...parDocument.flatMap((g) => g.items), ...dispositions])];
      blocs.push(toutes.length ? { type: "puces", items: ponctuer(toutes) } : { type: "paragraphe", texte: "Pas de disposition particulière relevée." });
    }
  });

  // Enjeux sans carte : sections numérotées à la suite, à compléter par l'architecte.
  ENJEUX_A_COMPLETER.forEach(([intitule, pieces], i) => {
    const n = releves.length + i + 1;
    blocs.push({ type: "titre1", texte: `${n} – ${intitule}` });
    blocs.push({ type: "titre2", texte: `${n}.1 Étude réglementaire` });
    blocs.push({ type: "paragraphe", texte: "Enjeu non couvert par les cartes consultées. Pièces à rassembler :" });
    blocs.push({ type: "puces", items: ponctuer(pieces) });
    blocs.push({ type: "titre2", texte: `${n}.2 ${TITRE_DISPOSITIONS}` });
    blocs.push({ type: "paragraphe", texte: "À compléter." });
  });

  // Sources et réserves
  const sources = [...new Set([FOND.aerien.attribution, FOND.plan.attribution, ...CALQUES.map((c) => c.attribution).filter(Boolean)]
    .flatMap((a) => a.split(" ; ")))];
  blocs.push({ type: "titre1", texte: "Sources et réserves" });
  blocs.push({ type: "paragraphe", texte: `Note établie le ${dateTexte} à partir des données ouvertes consultées le ${dateTexte} : ${sources.join(", ")}.` });
  const lus = (champ) => synthese.flatMap((e) => e.cartes.flatMap((c) => c.resultat?.[champ] ?? []));
  const mesuree = [...lus("zones"), ...lus("elements"), ...lus("prescriptions")].some((x) => typeof x.aire === "number");
  if (mesuree) blocs.push({ type: "paragraphe", texte: "Les parts de l'emprise sont calculées sur les géométries des données consultées ; est dit « en limite » ce qui en couvre moins de 1 %, à vérifier sur le plan du document." });
  if (lus("prescriptions").some((p) => p.details?.length)) blocs.push({ type: "paragraphe", texte: "Les intitulés des prescriptions du PLUm sont repris de la donnée, limitée à 80 caractères par champ : le règlement et les documents graphiques font foi." });
  blocs.push({ type: "paragraphe", texte: "Ces données sont indicatives et ne sont pas opposables : seuls font foi les documents officiels (PLUm approuvé, règlements des PPR, arrêtés de servitude) et l'avis des services compétents." });
  return blocs;
}

/** Nom du fichier : « Note d'enjeux – <nom> – <AAAA-MM-JJ>.docx », caractères interdits remplacés. */
export function nomFichierNote(etude, date) {
  const nom = String(etude.nom ?? "").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ").trim() || "Étude";
  const jour = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return `Note d'enjeux – ${nom} – ${jour}.docx`;
}
