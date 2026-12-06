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

/** « A », « A et B », « A, B et C ». */
export const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");

/** Référence finale d'un texte : parenthèse contenant un chiffre, par exemple « (art. 2.3) ». */
export const REFERENCE = /\s\([^()]*\d[^()]*\)$/;

const FICHES = new Map([...REGLEMENTS_INONDATION, ...REGLEMENTS_MOUVEMENTS, ...REGLEMENTS_INCENDIE, ...REGLEMENTS_SISMIQUE].map((f) => [f.id, f]));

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
