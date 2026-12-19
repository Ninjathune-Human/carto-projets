// Procédures qui ont fait évoluer le PLUm de la Métropole Nice Côte d'Azur depuis son approbation, d'après
// les délibérations du conseil métropolitain et les arrêtés préfectoraux (pièces administratives du PLUm en
// vigueur). `communes` : codes INSEE des communes que la procédure touche, null pour tout le territoire. Les
// mises à jour des annexes (arrêtés métropolitains) n'y figurent pas : elles ne changent pas les règles.
// Le règlement écrit consolidé de l'appli (app/reglements-plum.js) intègre ces procédures ; une procédure
// locale peut toutefois porter un zonage, une orientation ou une prescription propre à son site.

export const PROCEDURES_PLUM = [
  { nature: "approbation", objet: "élaboration du PLUm", date: "2019-10-25", acte: "délibération n° 23.1 du conseil métropolitain", communes: null },
  { nature: "modification simplifiée", objet: "modification simplifiée n° 1", date: "2021-10-21", acte: "délibération n° 8.3 du conseil métropolitain", communes: null },
  { nature: "modification", objet: "modification de droit commun n° 1", date: "2022-10-06", acte: "délibération n° 22.1 du conseil métropolitain", communes: null },
  { nature: "déclaration de projet", objet: "collège de Levens", date: "2022-12-14", acte: "délibération n° 8.2 du conseil métropolitain", communes: ["06075"] },
  { nature: "déclaration de projet", objet: "Pôle Santé", date: "2022-12-14", acte: "délibération n° 8.6 du conseil métropolitain", communes: ["06088"] },
  { nature: "déclaration de projet", objet: "Villa Eiffel", date: "2023-03-27", acte: "délibération n° 8.1 du conseil métropolitain", communes: ["06011"] },
  { nature: "déclaration de projet", objet: "centrale photovoltaïque de Levens", date: "2023-09-25", acte: "délibération n° 10.1 du conseil métropolitain", communes: ["06075"] },
  { nature: "mise en compatibilité par déclaration d'utilité publique", objet: "ligne 4 du tramway", date: "2023-10-26", acte: "arrêté préfectoral", communes: ["06088", "06123", "06027"] },
  { nature: "modification simplifiée", objet: "modification simplifiée n° 2", date: "2023-11-30", acte: "délibération n° 8.1 du conseil métropolitain", communes: null },
  { nature: "déclaration de projet", objet: "reconversion du site Enedis, avenue de Brancolar", date: "2023-11-30", acte: "délibération n° 8.3 du conseil métropolitain", communes: ["06088"] },
  { nature: "modification simplifiée", objet: "modification simplifiée n° 3", date: "2025-07-11", acte: "délibération n° 109.4 du conseil métropolitain", communes: null },
  { nature: "mise en compatibilité par déclaration d'utilité publique", objet: "groupe scolaire Les Bleuets, quartier de l'Ariane", date: "2026-02-20", acte: "arrêté préfectoral", communes: ["06088"] },
  { nature: "mise en compatibilité par déclaration d'utilité publique", objet: "reconstruction du cimetière de Saint-Martin-Vésubie", date: "2026-03-04", acte: "arrêté préfectoral", communes: ["06127"] },
  { nature: "mise en compatibilité par déclaration d'utilité publique", objet: "ligne 5 du tramway", date: "2026-07-27", acte: "arrêté préfectoral", communes: ["06088", "06149"] },
];

/** Procédures propres à l'une des communes (codes INSEE), par date. */
export function proceduresDesCommunes(codes) {
  return PROCEDURES_PLUM.filter((p) => p.communes?.some((c) => codes.includes(c)));
}

const DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dateTexte = (iso) => DATE.format(new Date(`${iso}T00:00:00Z`)).replace(/^1 /, "1er ");

/** Phrase de la note qui cite les procédures locales ; vide sans procédure. */
export function texteProcedures(procedures) {
  if (!procedures.length) return "";
  const debut = procedures.length > 1 ? "Procédures du PLUm propres à la commune, à vérifier pour le site" : "Procédure du PLUm propre à la commune, à vérifier pour le site";
  return `${debut} : ${procedures.map((p) => `${p.nature} « ${p.objet} », approuvée le ${dateTexte(p.date)} (${p.acte})`).join(" ; ")}.`;
}
