// Panneau de l'appli : texte des lignes de la liste des projets, bandeau d'annulation et zone de
// message, règle de restauration de la liste, marges de la carte sous le panneau. Sans ArcGIS. Les
// éléments sont créés par le document du conteneur (ownerDocument), ce qui permet de tester ces
// fonctions en Node avec un DOM factice.

import { comparerFiches } from "./stock.js";

/** Durée d'affichage du bandeau « supprimé » ou « remplacé », en ms. */
export const DUREE_BANDEAU_MS = 6000;

const FORMAT_DATE = new Intl.DateTimeFormat("fr", { dateStyle: "medium" });

/**
 * Texte d'une ligne de la liste des projets : { nom, detail }, avec detail = « <date> · <système> »
 * (date courte française, année comprise : « 2 déc. 2026 »). Une date illisible ou un système
 * absent sont omis. `maintenant` (Date) fait partie de l'interface ; le format retenu ne
 * dépend pas de la date du jour.
 */
export function ligneProjet(fiche, maintenant) {
  void maintenant;
  const parties = [];
  const t = Date.parse(fiche.date);
  if (Number.isFinite(t)) parties.push(FORMAT_DATE.format(t));
  if (fiche.systeme) parties.push(fiche.systeme);
  return { nom: fiche.nom, detail: parties.join(" · ") };
}

/**
 * Bandeau d'annulation dans `conteneur` : un texte et un bouton « Annuler ».
 * montrer(texte, annuler) l'affiche DUREE_BANDEAU_MS ; Annuler appelle `annuler` une seule fois et
 * masque le bandeau. Un nouveau bandeau remplace le précédent, dont l'action est alors perdue.
 */
export function creerBandeau(conteneur) {
  const doc = conteneur.ownerDocument;
  const texte = doc.createElement("p");
  texte.className = "bandeau-texte";
  const bouton = doc.createElement("button");
  bouton.type = "button";
  bouton.className = "btn";
  bouton.setAttribute("data-variant", "secondaire");
  const libelle = doc.createElement("span");
  libelle.textContent = "Annuler";
  bouton.append(libelle);
  conteneur.replaceChildren(texte, bouton);
  conteneur.hidden = true;

  let action = null;
  let minuterie = null;

  function masquer() {
    clearTimeout(minuterie);
    minuterie = null;
    action = null;
    conteneur.hidden = true;
  }

  bouton.addEventListener("click", () => {
    const annuler = action;
    masquer();
    annuler?.();
  });

  return {
    montrer(message, annuler) {
      clearTimeout(minuterie);
      action = annuler;
      conteneur.hidden = false;
      texte.textContent = message;
      minuterie = setTimeout(masquer, DUREE_BANDEAU_MS);
    },
  };
}

/**
 * Zone de message : une ligne (li) par clé, dans l'ordre d'apparition des clés.
 * Rend message(cle, texte, alerte) ; un texte vide ou null efface la ligne de cette clé.
 */
export function creerMessages(liste) {
  const messages = new Map();
  return function message(cle, texte, alerte = false) {
    if (texte) messages.set(cle, { texte, alerte });
    else messages.delete(cle);
    liste.replaceChildren(...[...messages.values()].map(m => {
      const li = liste.ownerDocument.createElement("li");
      li.textContent = m.texte;
      if (m.alerte) li.className = "alerte";
      return li;
    }));
  };
}

/**
 * Liste des projets après le rétablissement de `entree` ({ fiche, … }) par Annuler. Une entrée de
 * même clé (même dessin maître importé entre-temps) est remplacée par le projet rétabli : la liste
 * garde une seule entrée par clé. Rend { projets (ordre de comparerFiches), aSupprimer } ;
 * aSupprimer liste les entrées retirées, à effacer aussi du stock.
 */
export function appliquerRestauration(projets, entree) {
  const aSupprimer = projets.filter(p => p !== entree && p.fiche.cle === entree.fiche.cle);
  const reste = projets.filter(p => p !== entree && !aSupprimer.includes(p));
  return { projets: [...reste, entree].sort((a, b) => comparerFiches(a.fiche, b.fiche)), aSupprimer };
}

/** Largeur d'écran (px CSS) à partir de laquelle le panneau flotte à gauche (app.css, @media 600 px). */
export const LARGEUR_PANNEAU_A_GAUCHE = 600;

/**
 * Marges de la vue de la carte laissées au panneau (padding ArcGIS) : { top, right, bottom, left } en
 * px CSS, arrondies vers le haut. `rect` : rectangle du panneau (getBoundingClientRect) ; `largeur` :
 * largeur de l'écran ; `deplie` : panneau ouvert. À LARGEUR_PANNEAU_A_GAUCHE et plus, le panneau flotte
 * à gauche : left = son bord droit. En dessous, il occupe le haut : top = son bord bas. Replié : 0.
 */
export function margesVue(rect, largeur, deplie) {
  const marges = { top: 0, right: 0, bottom: 0, left: 0 };
  if (!deplie) return marges;
  if (largeur >= LARGEUR_PANNEAU_A_GAUCHE) marges.left = Math.max(0, Math.ceil(rect.right));
  else marges.top = Math.max(0, Math.ceil(rect.bottom));
  return marges;
}
