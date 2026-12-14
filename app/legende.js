// Légende des cartes allumées : encart replié en bas de la carte, qui s'ouvre vers le haut, une liste par
// carte (aperçu et libellé), dans l'ordre de la liste des cartes. Sans ArcGIS. Trois sources :
// - services de la Métropole : leur légende REST (`<service>/legend?f=json`, images en base64), lue une fois
//   par service à la première ouverture ; PLUm : le zonage seul (ses prescriptions se lisent au toucher) ;
// - rendus réglés par l'appli (Géoportail de l'urbanisme, points de Géorisques, styles remplacés) : aperçu
//   dessiné en SVG d'après le symbole, libellé du rendu (label) ou de la valeur ;
// - images du WMS de Géorisques : leur légende GetLegendGraphic, telle que le serveur la dessine.
// Les éléments sont créés par le document du conteneur (ownerDocument), ce qui permet de tester en Node.

import { CALQUES, URL_GEORISQUES_SERVICES } from "./calques.js";
import { chevron } from "./panneau.js";

const ESPACE_SVG = "http://www.w3.org/2000/svg";
const LARGEUR = 24;
const HAUTEUR = 16;
const INDISPONIBLE = "Légende indisponible";

/** Adresse de la légende REST d'un service de carte ArcGIS. */
export const adresseLegendeService = (url) => `${url}/legend?f=json`;

/** Adresse de la légende d'une couche du WMS de Géorisques (lien annoncé par les capacités du service). */
export const adresseLegendeGeorisques = (couche) => `${URL_GEORISQUES_SERVICES}?language=fre&version=1.3.0&service=WMS`
  + `&request=GetLegendGraphic&sld_version=1.1.0&layer=${encodeURIComponent(couche)}&format=image/png`;

const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Aperçus d'un rendu de l'appli : un par valeur (sans le symbole par défaut, réservé aux valeurs
// inconnues), ou un seul, sous le libellé du rendu, à défaut le nom de la carte.
function partiesRendu(rendu, nom) {
  if (rendu.uniqueValueInfos) return rendu.uniqueValueInfos.map((i) => ({ libelle: i.label ?? majuscule(String(i.value)), symbole: i.symbol }));
  return [{ libelle: rendu.label ?? nom, symbole: rendu.symbol }];
}

/**
 * Ce que montre la légende d'une carte, service par service : [{ libelle, symbole }] (rendu de l'appli),
 * [{ service, couche }] (entrées d'une sous-couche de la légende REST du service ; couche null : toutes),
 * [{ image }] (image de légende de Géorisques).
 */
export function partiesLegende(calque) {
  return calque.services.flatMap((s) => {
    if (s.image) return s.couche.split(",").map((couche) => ({ image: adresseLegendeGeorisques(couche) }));
    if (s.rendu) return partiesRendu(s.rendu, calque.nom);
    const couches = s.legende ?? s.dessinees ?? s.couches ?? [null];
    return couches.flatMap((id) => (s.styles?.[id]?.rendu ? partiesRendu(s.styles[id].rendu, calque.nom) : [{ service: s.url, couche: id }]));
  });
}

/**
 * Entrées d'une sous-couche (`couche`, ou toutes si null) d'une légende REST : [{ libelle, image }] ; un
 * libellé vide prend le nom de la sous-couche. Lève si la réponse est illisible ou n'a pas la sous-couche.
 */
export function entreesService(json, couche) {
  if (!Array.isArray(json?.layers)) throw new Error("légende illisible");
  const couches = couche === null ? json.layers : json.layers.filter((l) => l.layerId === couche);
  if (!couches.length) throw new Error("sous-couche absente de la légende");
  return couches.flatMap((l) => (l.legend ?? []).map((e) => ({ libelle: e.label || l.layerName, image: `data:${e.contentType};base64,${e.imageData}` })));
}

// Tirets d'un trait selon son style (trait plein : aucun).
const tirets = (style) => (!style || style === "solid" ? undefined : style === "dot" ? "1 2" : "3 2");
// Couleur [r, g, b, a] du SDK (a de 0 à 1).
const rgba = (c) => { const [r, g, b, a = 1] = c ?? [0, 0, 0, 0]; return `rgba(${r}, ${g}, ${b}, ${a})`; };
// Épaisseur ou taille en pt du SDK, en pixels, bornée pour rester lisible dans l'aperçu.
const px = (pt, min, max) => Math.min(max, Math.max(min, ((pt ?? 1) * 4) / 3));

// Traits d'une trame (styles de trame du SDK), au pas de 4 px, coupés aux bords de l'aperçu par le SVG.
function traitsTrame(style) {
  const t = [];
  const diagonales = (montante) => { for (let x = -HAUTEUR; x < LARGEUR; x += 4) t.push(montante ? [x, HAUTEUR, x + HAUTEUR, 0] : [x, 0, x + HAUTEUR, HAUTEUR]); };
  const horizontales = () => { for (let y = 2; y < HAUTEUR; y += 4) t.push([0, y, LARGEUR, y]); };
  const verticales = () => { for (let x = 2; x < LARGEUR; x += 4) t.push([x, 0, x, HAUTEUR]); };
  if (style === "forward-diagonal" || style === "diagonal-cross") diagonales(true);
  if (style === "backward-diagonal" || style === "diagonal-cross") diagonales(false);
  if (style === "horizontal" || style === "cross") horizontales();
  if (style === "vertical" || style === "cross") verticales();
  return t;
}

/** Aperçu SVG d'un symbole du SDK (simple-fill, simple-line, simple-marker). */
export function apercuSymbole(doc, s) {
  const forme = (nom, attributs) => {
    const e = doc.createElementNS(ESPACE_SVG, nom);
    for (const [k, v] of Object.entries(attributs)) if (v !== undefined) e.setAttribute(k, String(v));
    return e;
  };
  const svg = forme("svg", { class: "legende-apercu", viewBox: `0 0 ${LARGEUR} ${HAUTEUR}`, width: LARGEUR, height: HAUTEUR, "aria-hidden": "true" });
  const cx = LARGEUR / 2;
  const cy = HAUTEUR / 2;
  if (s.type === "simple-line") {
    svg.append(forme("line", { x1: 1, y1: cy, x2: LARGEUR - 1, y2: cy, stroke: rgba(s.color), "stroke-width": px(s.width, 1, 3), "stroke-dasharray": tirets(s.style) }));
  } else if (s.type === "simple-marker") {
    const t = px(s.size, 6, 12);
    const contour = { fill: rgba(s.color), stroke: rgba(s.outline?.color), "stroke-width": px(s.outline?.width, 0.5, 2) };
    if (s.style === "square") svg.append(forme("rect", { x: cx - t / 2, y: cy - t / 2, width: t, height: t, ...contour }));
    else if (s.style === "diamond") svg.append(forme("polygon", { points: `${cx},${cy - t / 2} ${cx + t / 2},${cy} ${cx},${cy + t / 2} ${cx - t / 2},${cy}`, ...contour }));
    else svg.append(forme("circle", { cx, cy, r: t / 2, ...contour }));
  } else {
    const tramee = s.style && s.style !== "solid" && s.style !== "none";
    svg.append(forme("rect", { x: 0, y: 0, width: LARGEUR, height: HAUTEUR, fill: tramee || s.style === "none" ? "none" : rgba(s.color) }));
    if (tramee) for (const [x1, y1, x2, y2] of traitsTrame(s.style)) svg.append(forme("line", { x1, y1, x2, y2, stroke: rgba(s.color), "stroke-width": 1 }));
    if (s.outline) {
      const w = px(s.outline.width, 0.5, 2.5);
      svg.append(forme("rect", { x: w / 2, y: w / 2, width: LARGEUR - w, height: HAUTEUR - w, fill: "none",
        stroke: rgba(s.outline.color), "stroke-width": w, "stroke-dasharray": tirets(s.outline.style) }));
    }
  }
  return svg;
}

/**
 * Encart de légende dans `conteneur` : { afficher(ids) } (identifiants des cartes allumées). Caché sans
 * carte allumée ; replié par défaut, sa commande « Légende » (nombre de cartes, chevron) en bas, le contenu
 * au-dessus. `lire(adresse)` rend le JSON d'une légende REST (promesse) ; chaque service n'est lu qu'une
 * fois, à la première ouverture qui en a besoin. Échec : « Légende indisponible » à la place.
 */
export function creerLegende(conteneur, { lire }) {
  const doc = conteneur.ownerDocument;
  const noeud = (balise, classe, texte) => {
    const e = doc.createElement(balise);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  };
  const corps = noeud("div", "legende-corps");
  corps.id = "legende-corps";
  corps.hidden = true;
  const nombre = noeud("span", "legende-nombre");
  const bouton = noeud("button", "legende-bouton");
  bouton.type = "button";
  bouton.setAttribute("aria-expanded", "false");
  bouton.setAttribute("aria-controls", corps.id);
  bouton.append(noeud("span", "legende-titre", "Légende"), nombre, chevron(doc));
  bouton.addEventListener("click", () => {
    corps.hidden = !corps.hidden;
    bouton.setAttribute("aria-expanded", String(!corps.hidden));
    rendre();
  });
  conteneur.replaceChildren(corps, bouton);
  conteneur.hidden = true;

  const services = new Map(); // adresse du service -> { attente } | { json } | { erreur }
  let ids = [];

  function charger(url) {
    services.set(url, { attente: true });
    new Promise((resoudre) => resoudre(lire(adresseLegendeService(url))))
      .then((json) => ({ json }), () => ({ erreur: true }))
      .then((etat) => { services.set(url, etat); rendre(); });
  }

  const entree = (apercu, libelle) => {
    const li = noeud("li", "legende-entree");
    li.append(apercu, noeud("span", "legende-libelle", libelle));
    return li;
  };
  const imageService = (src) => {
    const img = noeud("img", "legende-apercu-image");
    img.src = src;
    img.alt = "";
    return img;
  };
  // Image de Géorisques (libellés compris) ; si elle ne se charge pas, la mention la remplace.
  const imageGeorisques = (src, nom) => {
    const li = noeud("li", "legende-entree legende-entree-image");
    const img = noeud("img", "legende-image");
    img.src = src;
    img.alt = `Légende : ${nom}`;
    img.addEventListener("error", () => img.replaceWith(noeud("p", "legende-etat", INDISPONIBLE)));
    li.append(img);
    return li;
  };

  function rendre() {
    const blocs = [];
    for (const calque of CALQUES) {
      if (!ids.includes(calque.id)) continue;
      const liste = noeud("ul", "legende-liste");
      let attente = false;
      let indisponible = false;
      for (const p of partiesLegende(calque)) {
        if (p.symbole) liste.append(entree(apercuSymbole(doc, p.symbole), p.libelle));
        else if (p.image) liste.append(imageGeorisques(p.image, calque.nom));
        else {
          if (!services.has(p.service) && !corps.hidden) charger(p.service);
          const etat = services.get(p.service);
          if (!etat || etat.attente) attente = true;
          else if (etat.erreur) indisponible = true;
          else {
            try {
              for (const e of entreesService(etat.json, p.couche)) liste.append(entree(imageService(e.image), e.libelle));
            } catch { indisponible = true; }
          }
        }
      }
      const bloc = noeud("section", "legende-bloc");
      bloc.append(noeud("h3", "legende-carte", calque.nom), liste);
      if (attente) bloc.append(noeud("p", "legende-etat", "Chargement…"));
      else if (indisponible) bloc.append(noeud("p", "legende-etat", INDISPONIBLE));
      blocs.push(bloc);
    }
    corps.replaceChildren(...blocs);
  }

  return {
    afficher(nouveaux) {
      ids = [...nouveaux];
      conteneur.hidden = ids.length === 0;
      nombre.textContent = String(ids.length);
      rendre();
    },
  };
}
