// Lecture des cartes sur l'emprise d'une étude (polygone en Lambert 93, anneaux au format ArcGIS :
// contours dans le sens horaire, trous dans l'autre sens) : géométrie plane (simplification, WKT,
// échantillon de points), requêtes et lecture de toutes les cartes. Module pur, sans ArcGIS ; pendant
// de lirePoint (app/lecture.js), dont il reprend les classements.

const aireSignee = (anneau) => {
  let s = 0;
  for (let i = 0; i < anneau.length; i++) {
    const [x1, y1] = anneau[i];
    const [x2, y2] = anneau[(i + 1) % anneau.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
};

// Distance du point p au segment [a, b].
function distanceSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// Douglas-Peucker sur une ligne ouverte : premier et dernier points gardés.
function simplifierLigne(points, tolerance) {
  if (points.length < 3) return points;
  let max = -1, k = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceSegment(points[i], points[0], points[points.length - 1]);
    if (d > max) { max = d; k = i; }
  }
  if (max <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplifierLigne(points.slice(0, k + 1), tolerance).slice(0, -1), ...simplifierLigne(points.slice(k), tolerance)];
}

/** Anneaux fermés simplifiés (Douglas-Peucker, `tolerance` en m) ; un anneau réduit à moins de 4 points reste tel quel. */
export function simplifierAnneaux(anneaux, tolerance) {
  return anneaux.map((anneau) => {
    if (anneau.length < 5) return anneau;
    // Coupé au sommet le plus éloigné du premier : deux lignes ouvertes.
    let k = 1, max = -1;
    for (let i = 1; i < anneau.length - 1; i++) {
      const d = Math.hypot(anneau[i][0] - anneau[0][0], anneau[i][1] - anneau[0][1]);
      if (d > max) { max = d; k = i; }
    }
    const resultat = [...simplifierLigne(anneau.slice(0, k + 1), tolerance).slice(0, -1), ...simplifierLigne(anneau.slice(k), tolerance)];
    return resultat.length >= 4 ? resultat : anneau;
  });
}

function dansAnneau([x, y], anneau) {
  let dedans = false;
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i], [xj, yj] = anneau[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

const nombre = (v) => String(Math.round(v * 10) / 10);
const texteAnneau = (anneau) => `(${anneau.map(([x, y]) => `${nombre(x)} ${nombre(y)}`).join(",")})`;

/**
 * WKT de l'emprise : POLYGON, ou MULTIPOLYGON pour plusieurs contours ; chaque trou est rattaché au
 * contour qui contient son premier sommet (un trou orphelin devient un contour). Coordonnées à 0,1 m.
 */
export function versWkt(anneaux) {
  const contours = anneaux.filter((a) => aireSignee(a) < 0);
  const polygones = (contours.length ? contours : anneaux).map((c) => [c]);
  if (contours.length) {
    for (const trou of anneaux.filter((a) => aireSignee(a) >= 0)) {
      const p = polygones.find(([c]) => dansAnneau(trou[0], c));
      if (p) p.push(trou); else polygones.push([trou]);
    }
  }
  const texte = (p) => `(${p.map(texteAnneau).join(",")})`;
  return polygones.length === 1 ? `POLYGON${texte(polygones[0])}` : `MULTIPOLYGON(${polygones.map(texte).join(",")})`;
}

/** Centre de gravité des surfaces (trous déduits) ; moyenne des sommets si la surface est nulle. */
export function centreAnneaux(anneaux) {
  let a = 0, cx = 0, cy = 0;
  for (const anneau of anneaux) {
    for (let i = 0; i < anneau.length; i++) {
      const [x1, y1] = anneau[i];
      const [x2, y2] = anneau[(i + 1) % anneau.length];
      const f = x1 * y2 - x2 * y1;
      a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
    }
  }
  if (Math.abs(a) < 1e-9) {
    const points = anneaux.flat();
    return [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
  }
  return [cx / (3 * a), cy / (3 * a)];
}

/** Centre puis sommets répartis régulièrement (sans le point de fermeture), `max` points au plus. */
export function pointsEchantillon(anneaux, max = 9) {
  const sommets = anneaux.flatMap((a) => a.slice(0, -1));
  const n = max - 1;
  const choisis = sommets.length <= n ? sommets : Array.from({ length: n }, (_, i) => sommets[Math.floor((i * sommets.length) / n)]);
  return [centreAnneaux(anneaux), ...choisis];
}

/** Plus grande distance (m) du centre à un sommet. */
export function rayonEmprise(anneaux, [cx, cy]) {
  return Math.max(...anneaux.flat().map(([x, y]) => Math.hypot(x - cx, y - cy)));
}
