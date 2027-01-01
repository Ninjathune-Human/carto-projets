// Fiches des règlements de PPR (et documents assimilés) : nom, dates, lien, sens des zones et principales
// dispositions par sujet, rédigées à partir des règlements en vigueur (lot 4 de la note d'enjeux).
// Module pur : la note (app/note.js) y prend l'en-tête du document, le sens des zones, les tableaux et les
// obligations des zones touchées.
//
// Fiche : { id (ID_GASPAR), nom, nomCourt, approbation, lien, lienLibelle?, reserve?, sujets,
//   familles: { f: { libelle, dispositions: { sujet: texte } } },
//   zones: { code: { famille (f ou null), sens, dispositions: { sujet: texte }, obligations: [texte] } } }

import { REGLEMENTS_INONDATION } from "./reglements-inondation.js";
import { REGLEMENTS_MOUVEMENTS } from "./reglements-mouvements.js";
import { REGLEMENTS_INCENDIE } from "./reglements-incendie.js";
import { REGLEMENTS_SISMIQUE } from "./reglements-sismique.js";
import { REGLEMENTS_AVALANCHE } from "./reglements-avalanche.js";
import { REGLEMENT_PLUM } from "./reglements-plum.js";
import { CONTRADICTIONS_PLUM } from "./contradictions-plum.js";

/** « A », « A et B », « A, B et C ». */
export const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");

/** Référence finale d'un texte : parenthèse contenant un chiffre, par exemple « (art. 2.3) ». */
export const REFERENCE = /\s\([^()]*\d[^()]*\)$/;

const FICHES = new Map([...REGLEMENTS_INONDATION, ...REGLEMENTS_MOUVEMENTS, ...REGLEMENTS_INCENDIE, ...REGLEMENTS_SISMIQUE, ...REGLEMENTS_AVALANCHE].map((f) => [f.id, f]));

/** Éléments d'une règle : le texte coupé aux points-virgules, majuscule en tête de chacun. */
export const elementsRegle = (texte) => texte.split(" ; ").map((e) => e.charAt(0).toUpperCase() + e.slice(1));

/**
 * Règles de la zone `code` d'une fiche (de PPR, ou du PLUm par ficheZonesPlum), pour la fiche du point :
 * { sens, lignes: [{ sujet, parties: [{ lieu, items }] }], obligations }, ou null si la fiche ne connaît pas
 * la zone. Par sujet, dans l'ordre du règlement : la règle de la zone (lieu null), les spécificités de
 * chaque commune (« À Cagnes-sur-Mer »), puis les dispositions de sa famille (« Zones B1 à B6 », « Toutes
 * zones » pour les dispositions générales du PLUm).
 */
export function reglesDeZone(fiche, code) {
  const z = fiche?.zones[code];
  if (!z) return null;
  const famille = fiche.familles?.[z.famille];
  const lignes = fiche.sujets.flatMap((s) => {
    const propres = z.parties?.[s] ?? (z.dispositions[s] ? [{ lieu: null, texte: z.dispositions[s] }] : []);
    const parties = [
      ...propres.map((p) => ({ lieu: p.lieu ? `À ${p.lieu}` : null, items: elementsRegle(p.texte) })),
      ...(famille?.dispositions[s] ? [{ lieu: famille.libelle.charAt(0).toUpperCase() + famille.libelle.slice(1), items: elementsRegle(famille.dispositions[s]) }] : []),
    ];
    return parties.length ? [{ sujet: s, parties }] : [];
  });
  return { sens: z.sens, lignes, obligations: z.obligations ?? [] };
}

/**
 * Clé de la zone d'un élément (`{ type, nom }`) dans sa fiche : un nom porté à la fois par une zone rouge et par
 * une zone bleue (« R » : zone rouge, ou ravinement en zone bleue) a dans la fiche sa variante bleue
 * « R (zone bleue) », prise pour une zone bleue ; sinon le nom seul.
 */
export function cleZone(fiche, e) {
  const bleue = `${e.nom} (zone bleue)`;
  return /-bleue$/.test(e.type ?? "") && fiche?.zones[bleue] ? bleue : e.nom;
}

/** Fiche du document d'identifiant `id` (ID_GASPAR), ou null. */
export function ficheReglement(id) {
  return FICHES.get(id) ?? null;
}

const TIRET_CADRATIN = "—";

/** Défauts de forme d'une fiche (champs manquants, références, sujets, familles) ; vide si la fiche est saine. */
export function problemesFiche(fiche) {
  const p = [];
  for (const champ of ["id", "nom", "nomCourt", "approbation"]) if (!fiche[champ]) p.push(`${champ} manquant`);
  if (!/^https:\/\//.test(fiche.lien ?? "")) p.push("lien manquant ou non https");
  const sujets = new Set(fiche.sujets ?? []);
  const textes = (ou, dispositions) => {
    for (const [sujet, t] of Object.entries(dispositions ?? {})) {
      if (!sujets.has(sujet)) p.push(`${ou} : sujet ${sujet} hors de la liste`);
      if (t && !REFERENCE.test(t)) p.push(`${ou} : ${sujet} sans référence`);
      if (t?.includes(TIRET_CADRATIN)) p.push(`${ou} : tiret cadratin`);
    }
  };
  for (const [f, famille] of Object.entries(fiche.familles ?? {})) {
    if (!famille.libelle) p.push(`famille ${f} sans libellé`);
    textes(`famille ${f}`, famille.dispositions);
  }
  for (const [code, z] of Object.entries(fiche.zones ?? {})) {
    if (!z.sens) p.push(`zone ${code} sans sens`);
    if (z.sens?.includes(TIRET_CADRATIN)) p.push(`zone ${code} : tiret cadratin`);
    if (z.famille !== null && !fiche.familles?.[z.famille]) p.push(`zone ${code} : famille ${z.famille} inconnue`);
    textes(`zone ${code}`, z.dispositions);
    for (const o of z.obligations ?? []) {
      if (!REFERENCE.test(o)) p.push(`zone ${code} : obligation sans référence`);
      if (o.includes(TIRET_CADRATIN)) p.push(`zone ${code} : tiret cadratin`);
    }
  }
  return p;
}

/**
 * Tableaux des principales dispositions pour les zones `codes` touchées : un groupe par famille (ordre
 * d'apparition), au plus deux colonnes particulières par tableau ; colonne des dispositions générales si la
 * famille en a, colonne d'une zone si elle a des dispositions propres ; les zones sans dispositions propres
 * sont nommées dans le premier tableau de leur famille ; lignes entièrement vides retirées.
 * Rend [{ titre, entetes, lignes }].
 */
export function tableauxDocument(fiche, codes) {
  const familles = new Map();
  for (const code of new Set(codes)) {
    const z = fiche.zones[code];
    if (!z || z.famille === null || !fiche.familles[z.famille]) continue;
    if (!familles.has(z.famille)) familles.set(z.famille, []);
    familles.get(z.famille).push(code);
  }
  const tableaux = [];
  for (const [f, zones] of familles) {
    const famille = fiche.familles[f];
    const generales = Object.values(famille.dispositions).some(Boolean);
    // Colonnes particulières : seulement les zones qui ont des dispositions propres, deux par tableau.
    const avecColonne = zones.filter((c) => Object.values(fiche.zones[c].dispositions).some(Boolean));
    const paquets = [];
    for (let i = 0; i < avecColonne.length; i += 2) paquets.push(avecColonne.slice(i, i + 2));
    if (!paquets.length) paquets.push([]);
    for (const [i, propres] of paquets.entries()) {
      const nommees = i === 0 ? zones.filter((c) => !avecColonne.includes(c) || propres.includes(c)) : propres;
      const entetes = ["Sujet", ...(generales ? [`Dispositions générales (${famille.libelle})`] : []),
        ...propres.map((c) => `Dispositions particulières (zone ${c})`)];
      const lignes = fiche.sujets
        .map((s) => [s, ...(generales ? [famille.dispositions[s] ?? ""] : []), ...propres.map((c) => fiche.zones[c].dispositions[s] ?? "")])
        .filter((l) => l.slice(1).some(Boolean));
      if (!lignes.length) continue;
      const nomZones = nommees.length > 1 ? `des zones ${enumeration(nommees)}` : `de la zone ${nommees[0]}`;
      tableaux.push({ titre: `Principales dispositions réglementaires ${nomZones} du ${fiche.nomCourt}`, entetes, lignes });
    }
  }
  return tableaux;
}

/**
 * Fiche de document du règlement du PLUm pour les zones `codes` touchées et les communes `communes`
 * ([{ code, nom }]) de l'étude : mêmes champs qu'une fiche de PPR (tableauxDocument s'y applique), une seule
 * famille « toutes zones » portant les dispositions générales du règlement. Les spécificités locales d'une
 * commune connue de la zone suivent la règle de la sous-zone (« À Cagnes-sur-Mer : … ») ; ses obligations
 * s'ajoutent, précédées du nom de la commune si l'étude en compte plusieurs. Chaque zone garde aussi les
 * `parties` de chaque règle ([{ lieu, texte }] : la sous-zone, lieu null, puis chaque commune), pour la note,
 * qui les présente séparément. Une commune saisie à la main n'a
 * pas de code INSEE : elle est reconnue à son nom, sans égard à la casse, aux accents ni aux traits d'union.
 * Rend { fiche (null si aucune zone n'a de fiche), codes (zones retenues, dans l'ordre demandé),
 * sansSpecificites (noms des communes de l'étude dont les spécificités ne sont pas reprises pour une zone
 * retenue ; null si les communes sont inconnues) }.
 */
export function ficheZonesPlum(codes, communes = []) {
  const { generales, zones: sources, ...document } = REGLEMENT_PLUM;
  const retenues = [...new Set(codes)].filter((c) => sources[c]);
  const cle = (nom) => nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!retenues.length) return { fiche: null, codes: [], sansSpecificites: communes.length ? [] : null };
  const sans = new Set();
  const zones = {};
  for (const code of retenues) {
    const z = sources[code];
    const locales = [];
    for (const c of communes) {
      const locale = z.communes[c.code] ?? Object.values(z.communes).find((l) => cle(l.nom) === cle(c.nom));
      if (locale) locales.push(locale);
      else sans.add(c.nom);
    }
    const dispositions = {};
    const parties = {};
    for (const s of document.sujets) {
      const morceaux = [...(z.dispositions[s] ? [{ lieu: null, texte: z.dispositions[s] }] : []),
        ...locales.filter((l) => l.dispositions[s]).map((l) => ({ lieu: l.nom, texte: l.dispositions[s] }))];
      if (!morceaux.length) continue;
      parties[s] = morceaux;
      dispositions[s] = morceaux.map((m) => (m.lieu ? `À ${m.lieu} : ${m.texte}` : m.texte)).join(". ");
    }
    const prefixe = (l, o) => (communes.length > 1 ? `À ${l.nom} : ${o.charAt(0).toLowerCase()}${o.slice(1)}` : o);
    const contradictions = CONTRADICTIONS_PLUM.filter((k) => k.zones.includes(code));
    const touchees = (k) => communes.filter((c) => c.code === k.commune);
    zones[code] = { famille: "g", sens: z.sens, dispositions, parties, obligations: [...z.obligations,
      ...contradictions.filter((k) => !k.commune).map((k) => k.texte),
      ...locales.flatMap((l) => l.obligations.map((o) => prefixe(l, o))),
      ...contradictions.flatMap((k) => touchees(k).map((c) => prefixe(c, k.texte)))] };
  }
  return {
    fiche: { ...document, familles: { g: { libelle: "toutes zones", dispositions: generales } }, zones },
    codes: retenues, sansSpecificites: communes.length ? [...sans] : null,
  };
}
