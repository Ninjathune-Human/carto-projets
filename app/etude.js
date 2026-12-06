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
  return Object.fromEntries(CHAMPS_REGLAGES.map(c => [c, typeof objet[c] === "string" ? objet[c] : ""]));
}

/** Contenu du fichier d'échange `.etude.json`. */
export function versFichier(etude, reglages) {
  return JSON.stringify({ type: TYPE_FICHIER, format: FORMAT_FICHIER, etude, reglages: reglagesNormalises(reglages) });
}

const point = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
const anneaux = a => Array.isArray(a) && a.every(r => Array.isArray(r) && r.every(point));

/** Lit un fichier d'étude ; lève une Error au message affichable si le fichier ne convient pas. */
export function depuisFichier(texte) {
  let donnees;
  try { donnees = JSON.parse(texte); } catch { throw new Error("Fichier d'étude illisible"); }
  if (!donnees || donnees.type !== TYPE_FICHIER) throw new Error("Ce fichier n'est pas une étude");
  if (!(donnees.format <= FORMAT_FICHIER)) throw new Error("Étude enregistrée par une version plus récente de l'appli");
  const e = donnees.etude;
  const valide = e && typeof e === "object" && typeof e.id === "string" && typeof e.nom === "string"
    && anneaux(e.emprise) && Array.isArray(e.sommets) && e.sommets.every(point)
    && Array.isArray(e.parcelles) && e.parcelles.every(p => p && typeof p.ident === "string" && anneaux(p.anneaux));
  if (!valide) throw new Error("Fichier d'étude illisible");
  return { etude: e, reglages: reglagesNormalises(donnees.reglages) };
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
