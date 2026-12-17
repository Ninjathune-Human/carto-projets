// Études : modèle, géométrie plane (Lambert 93), fichier d'échange. Logique pure, testée en Node.

export const TYPE_FICHIER = "carto-projets/etude";
export const FORMAT_FICHIER = 1;
export const CHAMPS_REGLAGES = ["nom", "agence", "adresse", "telephone", "courriel", "logo"];

/** Étude vide. `maintenant` : date ISO. */
export function nouvelleEtude({ id, maintenant }) {
  return {
    id, nom: "Nouvelle étude", client: "", adresse: "", communes: [], programme: "",
    mode: "dessin", emprise: [], sommets: [], parcelles: [],
    creee: maintenant, modifiee: maintenant, dossier: null,
  };
}

/** Surface en m² d'anneaux (contour et trous en sens opposés, comme les rend le SDK). */
export function surfaceAnneaux(anneaux) {
  let somme = 0;
  for (const a of anneaux) {
    for (let i = 0; i < a.length; i++) {
      const [x1, y1] = a[i];
      const [x2, y2] = a[(i + 1) % a.length];
      somme += x1 * y2 - x2 * y1;
    }
  }
  return Math.abs(somme / 2);
}

function orientation([ax, ay], [bx, by], [cx, cy]) {
  const v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

function surSegment([ax, ay], [bx, by], [px, py]) {
  return Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);
}

function secoupent(a, b, c, d) {
  const o1 = orientation(a, b, c), o2 = orientation(a, b, d);
  const o3 = orientation(c, d, a), o4 = orientation(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  return (o1 === 0 && surSegment(a, b, c)) || (o2 === 0 && surSegment(a, b, d))
    || (o3 === 0 && surSegment(c, d, a)) || (o4 === 0 && surSegment(c, d, b));
}

/** Vrai si deux côtés non voisins du polygone fermé par `sommets` se coupent ou se touchent. */
export function seRecoupe(sommets) {
  const n = sommets.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue; // premier et dernier côtés : voisins
      if (secoupent(sommets[i], sommets[(i + 1) % n], sommets[j], sommets[(j + 1) % n])) return true;
    }
  }
  return false;
}

/** Ajoute la parcelle, ou la retire si elle y est déjà (même `ident`). */
export function basculerParcelle(parcelles, parcelle) {
  return parcelles.some(p => p.ident === parcelle.ident)
    ? parcelles.filter(p => p.ident !== parcelle.ident)
    : [...parcelles, parcelle];
}

/** Codes INSEE distincts des parcelles, dans l'ordre d'apparition. */
export function codesCommunes(parcelles) {
  return [...new Set(parcelles.map(p => p.commune))];
}

/** Somme des contenances cadastrales (m²). */
export function contenanceTotale(parcelles) {
  return parcelles.reduce((s, p) => s + (Number(p.contenance) || 0), 0);
}

/** Réglages de l'architecte ramenés aux six champs texte. */
export function reglagesNormalises(r) {
  const objet = r && typeof r === "object" ? r : {};
  const reglages = Object.fromEntries(CHAMPS_REGLAGES.map(c => [c, typeof objet[c] === "string" ? objet[c] : ""]));
  // Logo : image embarquée seulement, jamais une adresse distante venue d'un fichier.
  if (!reglages.logo.startsWith("data:image/")) reglages.logo = "";
  return reglages;
}

/** Contenu du fichier d'échange `.etude.json`. */
export function versFichier(etude, reglages) {
  return JSON.stringify({ type: TYPE_FICHIER, format: FORMAT_FICHIER, etude, reglages: reglagesNormalises(reglages) });
}

const point = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
const anneaux = a => Array.isArray(a) && a.every(r => Array.isArray(r) && r.every(point));

const DATE_INCONNUE = new Date(0).toISOString();
const chaine = v => (typeof v === "string" ? v : "");
const dateIso = v => (typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : null);

/**
 * Étude complète et typée, champs absents ou de mauvais type remplacés par leur valeur vide ; null si
 * l'identifiant ou la géométrie (emprise, sommets, anneaux des parcelles) ne vont pas.
 */
export function normaliserEtude(e) {
  if (!e || typeof e !== "object" || typeof e.id !== "string" || !e.id) return null;
  if (!anneaux(e.emprise) || !Array.isArray(e.sommets) || !e.sommets.every(point) || !Array.isArray(e.parcelles)) return null;
  if (!e.parcelles.every(p => p && typeof p.ident === "string" && anneaux(p.anneaux))) return null;
  return {
    id: e.id, nom: chaine(e.nom), client: chaine(e.client), adresse: chaine(e.adresse),
    communes: Array.isArray(e.communes)
      ? e.communes.filter(c => c && typeof c.nom === "string" && c.nom).map(c => ({ code: chaine(c.code), nom: c.nom }))
      : [],
    programme: chaine(e.programme),
    mode: e.mode === "parcelles" ? "parcelles" : "dessin",
    emprise: e.emprise, sommets: e.sommets,
    parcelles: e.parcelles.map(p => ({
      ident: p.ident, section: chaine(p.section),
      numero: typeof p.numero === "number" || typeof p.numero === "string" ? p.numero : "",
      commune: chaine(p.commune),
      contenance: typeof p.contenance === "number" && Number.isFinite(p.contenance) ? p.contenance : null,
      anneaux: p.anneaux,
    })),
    creee: dateIso(e.creee) ?? DATE_INCONNUE, modifiee: dateIso(e.modifiee) ?? DATE_INCONNUE, dossier: dateIso(e.dossier),
  };
}

/** Lit un fichier d'étude ; lève une Error au message affichable si le fichier ne convient pas. */
export function depuisFichier(texte) {
  let donnees;
  try { donnees = JSON.parse(texte); } catch { throw new Error("Fichier d'étude illisible"); }
  if (!donnees || donnees.type !== TYPE_FICHIER) throw new Error("Ce fichier n'est pas une étude");
  const format = donnees.format;
  if (Number.isInteger(format) && format > FORMAT_FICHIER) throw new Error("Étude enregistrée par une version plus récente de l'appli");
  if (!Number.isInteger(format) || format < 1) throw new Error("Fichier d'étude illisible");
  const etude = normaliserEtude(donnees.etude);
  if (!etude) throw new Error("Fichier d'étude illisible");
  return { etude, reglages: reglagesNormalises(donnees.reglages) };
}

/** Nom du fichier d'échange : nom de l'étude sans caractères interdits. */
export function nomFichierEtude(etude) {
  const nom = String(etude.nom ?? "").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ").trim();
  return `${nom || "etude"}.etude.json`;
}

/** Stock des études au-dessus d'un support { tout, ecrire, effacer } (voir stock.js). */
export function creerStockEtudes(support) {
  async function lister() {
    return (await support.tout()).slice().sort((a, b) =>
      a.modifiee < b.modifiee ? 1 : a.modifiee > b.modifiee ? -1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  async function enregistrer(etude) {
    await support.ecrire(etude);
  }
  async function supprimer(id) {
    const etude = (await support.tout()).find(e => e.id === id) || null;
    if (etude) await support.effacer(id);
    return etude;
  }
  return { lister, enregistrer, supprimer };
}

export const CLE_REGLAGES = "carto-projets.architecte";

/** Coordonnées de l'architecte mémorisées ; champs vides si absentes, illisibles ou stockage refusé. */
export function reglagesMemorises(stockage) {
  let r = null;
  try { r = JSON.parse(stockage?.getItem(CLE_REGLAGES)); } catch { /* stockage refusé ou JSON illisible */ }
  return reglagesNormalises(r);
}

/** Mémorise les coordonnées ; faux si le stockage refuse l'écriture. */
export function memoriserReglages(stockage, reglages) {
  try { stockage.setItem(CLE_REGLAGES, JSON.stringify(reglagesNormalises(reglages))); return true; } catch { return false; }
}

/** Anneau fermé, dans le sens horaire (contour extérieur selon la convention ArcGIS), des sommets d'un polygone. */
export function anneauHoraire(sommets) {
  let somme = 0;
  for (let i = 0; i < sommets.length; i++) {
    const [x1, y1] = sommets[i];
    const [x2, y2] = sommets[(i + 1) % sommets.length];
    somme += x1 * y2 - x2 * y1;
  }
  const points = somme > 0 ? [...sommets].reverse() : [...sommets];
  return [...points, points[0]];
}

const FORMAT_M2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const m2 = (s) => `${FORMAT_M2.format(Math.round(s))} m²`;
const MAX_REFERENCES = 8;
const references = (parcelles) => {
  const texte = parcelles.slice(0, MAX_REFERENCES).map(p => `${p.section} ${p.numero}`).join(", ");
  const reste = parcelles.length - MAX_REFERENCES;
  return reste > 0 ? `${texte} et ${reste} ${reste > 1 ? "autres" : "autre"}` : texte;
};

/**
 * Ligne de résumé de l'emprise d'une étude ; `edition` : emprise en cours de modification. Méthode Dessin :
 * surface des polygones fermés (leur nombre s'ils sont plusieurs), puis le tracé en cours s'il y en a un ; en
 * modification, le nombre de sommets et comment ajouter un polygone.
 */
export function resumeEmprise(etude, edition) {
  if (etude.mode === "parcelles") {
    if (etude.parcelles.length) return `${references(etude.parcelles)} · ${m2(contenanceTotale(etude.parcelles))}`;
    return edition ? "Touchez les parcelles de l'emprise" : "Pas d'emprise";
  }
  const surface = etude.emprise.length ? m2(surfaceAnneaux(etude.emprise)) : "";
  const n = etude.sommets.length;
  if (n) {
    const trace = n >= 3 && edition ? `${n} sommets · touchez le premier pour fermer`
      : (n === 1 ? "1 sommet posé" : `${n} sommets posés`) + (edition ? "" : ", polygone non fermé");
    return surface ? `${surface} · ${trace}` : trace;
  }
  if (surface) {
    const p = etude.emprise.length;
    const parties = [surface];
    if (p > 1) parties.push(`${p} polygones`);
    if (edition) parties.push(`${etude.emprise.reduce((t, a) => t + a.length - 1, 0)} sommets`);
    if (etude.parcelles.length) parties.push(references(etude.parcelles));
    if (edition) parties.push("touchez ailleurs pour un autre polygone");
    return parties.join(" · ");
  }
  return edition ? "Touchez la carte pour poser les sommets" : "Pas d'emprise";
}

/** Libellé de la commande de l'emprise : ce qu'elle fait dans l'état de l'étude ; « Terminer » pendant le tracé. */
export function libelleEmprise(etude, edition) {
  if (edition) return "Terminer";
  if (etude.emprise.length) return "Modifier l'emprise";
  return etude.mode === "parcelles" ? "Choisir les parcelles" : "Dessiner l'emprise";
}


/**
 * Changement de méthode (dessin ou parcelles) : l'emprise de la méthode quittée est mise en réserve, celle
 * de la méthode choisie en est reprise si elle y est. Rend { etat: { mode, emprise, sommets, parcelles },
 * reserve } ; `reserve` ({ dessin?, parcelles? }) n'est pas modifiée.
 */
export function changerModeEmprise(etude, mode, reserve) {
  const { emprise, sommets, parcelles } = etude;
  const suite = { ...reserve, [etude.mode]: { emprise, sommets, parcelles } };
  return { etat: { mode, ...(suite[mode] ?? { emprise: [], sommets: [], parcelles: [] }) }, reserve: suite };
}

/**
 * Vrai si la note peut reprendre `lecture` ({ statut, emprise, date, resultat }) au lieu de relire les
 * cartes : lecture faite ce jour, sur cette emprise (le même tableau), toutes cartes lues.
 */
export function lectureReprise(lecture, emprise, maintenant) {
  if (lecture?.statut !== "faite" || lecture.emprise !== emprise || !lecture.resultat) return false;
  if (new Date(lecture.date).toDateString() !== maintenant.toDateString()) return false;
  return Object.values(lecture.resultat).every(r => r && !r.erreur);
}

/** Communes en texte : noms séparés par des virgules. */
export function texteCommunes(communes) {
  return communes.map(c => c.nom).join(", ");
}

const memeCommune = (a, b) => (a.code && a.code === b.code) || a.nom.toLocaleLowerCase("fr") === b.nom.toLocaleLowerCase("fr");

/** Ajoute aux communes celles des `ajouts` qui n'y sont pas (même code ou même nom). */
export function completerCommunes(communes, ajouts) {
  const suite = [...communes];
  for (const c of ajouts) if (!suite.some(x => memeCommune(x, c))) suite.push(c);
  return suite;
}

/** Communes saisies (noms séparés par des virgules) ; un nom déjà connu garde son code INSEE. */
export function communesDepuisTexte(texte, communes) {
  return texte.split(",").map(t => t.trim()).filter(Boolean).map(nom =>
    communes.find(c => c.nom.toLocaleLowerCase("fr") === nom.toLocaleLowerCase("fr")) ?? { code: "", nom });
}

/** Détail d'une ligne de la liste : « communes · MM/AAAA » (date du dernier dossier), parties absentes omises. */
export function detailEtude(etude) {
  const parties = [];
  if (etude.communes.length) parties.push(texteCommunes(etude.communes));
  const d = etude.dossier ? new Date(etude.dossier) : null;
  if (d && Number.isFinite(d.getTime())) parties.push(`${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`);
  return parties.join(" · ");
}

/** Étendue [xmin, ymin, xmax, ymax] d'anneaux, ou null s'il n'y a aucun point. */
export function etendueAnneaux(anneaux) {
  const points = anneaux.flat();
  if (!points.length) return null;
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// ---------------------------------------------------------------- retouche de l'emprise dessinée

/**
 * Contours que l'on retouche sur la carte : [{ sommets, ferme, anneau }]. Chaque polygone de l'emprise
 * dessinée (fermé, sans son point de fermeture ; anneau : son rang dans l'emprise), puis le tracé en cours
 * (ouvert, anneau null) s'il y en a un. [] en méthode Parcelles.
 */
export function contoursEditables(etude) {
  if (etude.mode !== "dessin") return [];
  const contours = etude.emprise.map((a, anneau) => ({ sommets: a.slice(0, -1), ferme: true, anneau }));
  if (etude.sommets.length) contours.push({ sommets: etude.sommets, ferme: false, anneau: null });
  return contours;
}

/** Milieu de chaque côté, dans l'ordre des sommets ; fermé, le côté qui revient au premier sommet en dernier. */
export function milieux(sommets, ferme) {
  const n = ferme ? sommets.length : sommets.length - 1;
  const res = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1] = sommets[i], [x2, y2] = sommets[(i + 1) % sommets.length];
    res.push([(x1 + x2) / 2, (y1 + y2) / 2]);
  }
  return res;
}

/**
 * Emprise après retouche d'un contour (de contoursEditables) : polygone, { emprise } (nouveau tableau, ce
 * polygone remis en sens horaire à son rang, les autres inchangés) ; tracé en cours, { sommets }. Les points
 * restent les mêmes objets : un sommet sélectionné se retrouve après une remise en sens horaire.
 */
export function appliquerContour(etude, contour, sommets) {
  if (!contour.ferme) return { sommets };
  return { emprise: etude.emprise.map((a, k) => (k === contour.anneau ? anneauHoraire(sommets) : a)) };
}

/** Tracé en cours fermé : il s'ajoute aux polygones de l'emprise. */
export function fermerTrace(etude) {
  return { emprise: [...etude.emprise, anneauHoraire(etude.sommets)], sommets: [] };
}

/** Emprise sans son polygone de rang `k`. */
export function retirerAnneau(etude, k) {
  return { emprise: etude.emprise.filter((_, i) => i !== k) };
}

/**
 * Vrai si l'anneau fermé touche ou chevauche l'un des `autres` : deux côtés se coupent ou se touchent, ou
 * l'un est à l'intérieur de l'autre. Les polygones d'une emprise dessinée restent séparés.
 */
export function chevauche(anneau, autres) {
  return autres.some((autre) => {
    for (let i = 0; i < anneau.length - 1; i++) {
      for (let j = 0; j < autre.length - 1; j++) {
        if (secoupent(anneau[i], anneau[i + 1], autre[j], autre[j + 1])) return true;
      }
    }
    return dansAnneaux(anneau[0], [autre]) || dansAnneaux(autre[0], [anneau]);
  });
}

/** Indice du point (à l'écran, null ignoré) le plus proche de `cible` à `rayon` pixels près ; -1 sinon. */
export function plusProche(points, cible, rayon) {
  let meilleur = -1, distance = rayon;
  points.forEach((p, i) => {
    if (!p) return;
    const d = Math.hypot(p[0] - cible[0], p[1] - cible[1]);
    if (d <= distance) { meilleur = i; distance = d; }
  });
  return meilleur;
}

/** Vrai si le point est dans l'emprise (règle pair-impair sur tous les anneaux : un trou en est exclu). */
export function dansAnneaux([x, y], anneaux) {
  let dedans = false;
  for (const anneau of anneaux) {
    for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
      const [xi, yi] = anneau[i], [xj, yj] = anneau[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
    }
  }
  return dedans;
}
