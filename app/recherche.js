// Recherche d'un lieu : une adresse (géocodage de la Géoplateforme, IGN) ou une parcelle par sa référence
// cadastrale (cadastre de la Métropole, noms de communes de geo.api.gouv.fr), et position de l'appareil
// ramenée en Lambert 93. Module pur, sans ArcGIS, avec un fetch injecté ; app/panneau.js (creerRecherche)
// affiche les résultats. Services vérifiés le 14 décembre 2026.

import { EMPRISE_METROPOLE } from "./calques.js";
import { lireService, requeteParcellesReference, lireParcellesReference } from "./lecture.js";
import { versL93 } from "./l93.js";
import { DELAI_FOND_MS } from "./fonds.js";

const URL_GEOCODAGE = "https://data.geopf.fr/geocodage/search";
/** Communes des Alpes-Maritimes, nom et code INSEE : la Métropole y est tout entière. */
export const URL_COMMUNES = "https://geo.api.gouv.fr/departements/06/communes?fields=nom,code";
/** Résultats montrés au plus ; le reste est compté. */
export const MAX_RESULTATS = 6;
const LONGUEUR_MIN = 3;

const FORMAT_NOMBRE = new Intl.NumberFormat("fr");
// Demi-côté de la vue cadrée (m) et nature affichée, selon le type de l'adresse trouvée.
const TYPES_ADRESSE = {
  housenumber: { demi: 100, detail: "" },
  street: { demi: 250, detail: "Voie" },
  locality: { demi: 500, detail: "Lieu-dit" },
  municipality: { demi: 2000, detail: "Commune" },
};

const simplifie = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
  .replace(/^st /, "saint ").replace(/^ste /, "sainte ");

const dansMetropole = ([x, y]) => x >= EMPRISE_METROPOLE[0] && x <= EMPRISE_METROPOLE[2] && y >= EMPRISE_METROPOLE[1] && y <= EMPRISE_METROPOLE[3];

/** Étendue [xmin, ymin, xmax, ymax] du carré de demi-côté `demi` (m) centré au point. */
export function etendueAutour([x, y], demi) {
  return [x - demi, y - demi, x + demi, y + demi];
}

/**
 * Référence cadastrale lue dans le texte : { commune, section, numero }, ou null si le texte n'en a pas la
 * forme. « BK 12 », « Cagnes BK12 », « Nice section KX n° 135 », « 06088 KX 135 » : une ou deux lettres
 * puis un numéro en fin de texte, précédés ou non d'une commune (nom ou code INSEE).
 */
export function referenceParcelle(texte) {
  const m = /^(?:(.*?)[\s,]+)?(?:section\s+)?([a-z]{1,2})\s*(?:n°\s*)?(\d{1,4})$/i.exec(texte.trim());
  if (!m || Number(m[3]) === 0) return null;
  return { commune: (m[1] ?? "").trim(), section: m[2].toUpperCase(), numero: Number(m[3]) };
}

/**
 * Communes [{ nom, code }] désignées par le texte : celle dont le nom ou le code est exactement le texte,
 * sinon celles dont le nom contient le texte en début de mot (« cagnes », « gaude », « st laurent »).
 */
export function communesDuTexte(texte, communes) {
  const t = simplifie(texte);
  if (!t) return [];
  const exactes = communes.filter((c) => c.code === t || simplifie(c.nom) === t);
  if (exactes.length) return exactes;
  return communes.filter((c) => ` ${simplifie(c.nom)}`.includes(` ${t}`));
}

/** Adresse de la recherche d'une adresse dans les Alpes-Maritimes. */
export function requeteAdresse(texte) {
  return `${URL_GEOCODAGE}?${new URLSearchParams({ q: texte, limit: "10", depcode: "06" })}`;
}

/**
 * Adresses trouvées dans l'emprise de la Métropole : [{ libelle, detail, point, etendue, lire }], coordonnées
 * en Lambert 93 (x et y de la réponse). `lire` : le point est lu comme un point touché (un numéro dans une
 * voie) ; une voie, un lieu-dit ou une commune sont seulement cadrés. Lève si la réponse n'a pas de liste.
 */
export function lireAdresses(json) {
  if (!Array.isArray(json?.features)) throw new Error("réponse sans features");
  return json.features.map((f) => f?.properties)
    .filter((p) => p && typeof p.label === "string" && p.label && Number.isFinite(p.x) && Number.isFinite(p.y) && dansMetropole([p.x, p.y]))
    .map((p) => {
      const { demi, detail } = TYPES_ADRESSE[p.type] ?? TYPES_ADRESSE.street;
      return { libelle: p.label, detail, point: [p.x, p.y], etendue: etendueAutour([p.x, p.y], demi), lire: p.type === "housenumber" };
    });
}

/**
 * Point à l'intérieur d'un polygone (anneaux, règle pair-impair) : milieu du premier segment intérieur de
 * l'horizontale passant à mi-hauteur. Le centre de l'étendue tomberait hors d'une parcelle en L ou en U.
 * null sans anneau exploitable.
 */
export function pointInterieur(anneaux) {
  const ys = anneaux.flat().map((p) => p[1]);
  if (!ys.length) return null;
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const xs = [];
  for (const anneau of anneaux) {
    for (let i = 0; i + 1 < anneau.length; i++) {
      const [x1, y1] = anneau[i], [x2, y2] = anneau[i + 1];
      if ((y1 > y) !== (y2 > y)) xs.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
    }
  }
  xs.sort((a, b) => a - b);
  return xs.length >= 2 ? [(xs[0] + xs[1]) / 2, y] : null;
}

function etendueAnneaux(anneaux) {
  const points = anneaux.flat();
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// Parcelles rangées par nom de commune ; une commune absente de la liste garde son code, en fin de liste.
function resultatsParcelles(parcelles, communes) {
  const nom = (code) => communes.find((c) => c.code === code)?.nom ?? null;
  return parcelles.map((p) => ({ p, nom: nom(p.commune), point: pointInterieur(p.anneaux) }))
    .filter((r) => r.point)
    .sort((a, b) => (a.nom === null) - (b.nom === null) || (a.nom ?? a.p.commune).localeCompare(b.nom ?? b.p.commune, "fr"))
    .map(({ p, nom: n, point }) => ({
      libelle: `${n ?? p.commune} · section ${p.section} n° ${p.numero}`,
      detail: p.contenance === null ? "" : `${FORMAT_NOMBRE.format(p.contenance)} m²`,
      point, etendue: etendueAnneaux(p.anneaux), lire: true,
    }));
}

const coupe = (resultats) => ({ resultats: resultats.slice(0, MAX_RESULTATS), reste: Math.max(0, resultats.length - MAX_RESULTATS) });

/**
 * Cherche `texte` : { resultats, reste, erreur? }. Un texte en forme de référence cadastrale est cherché au
 * cadastre (dans les communes qu'il nomme, sinon dans toute la Métropole) ; s'il nomme une commune inconnue
 * ou si aucune parcelle n'est trouvée, il est cherché comme une adresse. `communes()` rend la liste
 * [{ nom, code }] (vide si elle manque : les parcelles portent alors leur code INSEE). Ne rejette jamais.
 */
export async function chercher({ texte, fetch: fetchFn, signal, communes, delai = DELAI_FOND_MS }) {
  const t = texte.trim();
  if (t.length < LONGUEUR_MIN) return { resultats: [], reste: 0 };
  const reference = referenceParcelle(t);
  if (reference) {
    const liste = await communes();
    const visees = reference.commune ? communesDuTexte(reference.commune, liste) : [];
    if (!reference.commune || visees.length) {
      const parcelles = await lireService(fetchFn, requeteParcellesReference(reference, visees.map((c) => c.code)), lireParcellesReference, delai, signal);
      if (parcelles.erreur) return { resultats: [], reste: 0, erreur: true };
      const trouvees = resultatsParcelles(parcelles, liste);
      if (trouvees.length) return coupe(trouvees);
    }
  }
  const adresses = await lireService(fetchFn, requeteAdresse(t), lireAdresses, delai, signal);
  return adresses.erreur ? { resultats: [], reste: 0, erreur: true } : coupe(adresses);
}

/**
 * Liste des communes [{ nom, code }] : fonction qui la demande une fois et la garde ; en cas d'échec elle
 * rend [] et la demande est refaite à l'appel suivant.
 */
export function listeCommunes(fetchFn, delai = DELAI_FOND_MS) {
  let promesse = null;
  return () => (promesse ??= lireService(fetchFn, URL_COMMUNES,
    (liste) => liste.filter((c) => typeof c?.nom === "string" && typeof c?.code === "string"), delai,
  ).then((liste) => {
    if (Array.isArray(liste)) return liste;
    promesse = null;
    return [];
  }));
}

/** Position de l'appareil ({ longitude, latitude } en degrés) en Lambert 93 ; null hors de l'emprise de la Métropole. */
export function positionL93({ longitude, latitude }) {
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;
  const point = versL93(longitude, latitude);
  return dansMetropole(point) ? point : null;
}
