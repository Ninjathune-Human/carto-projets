// Panneau de l'appli : texte des lignes de la liste des projets, bandeau d'annulation et zone de
// message, liste des cartes thématiques, règle de restauration de la liste. Sans ArcGIS. Les éléments sont créés par le document du
// conteneur (ownerDocument), ce qui permet de tester ces fonctions en Node avec un DOM factice.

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
 * Liste des cartes thématiques dans `conteneur`, dont elle remplace le contenu : par groupe
 * (sortie de groupesCalques), une section avec son titre puis une ligne par carte. Chaque ligne est
 * un interrupteur (button role="switch", aria-checked), allumé au départ si son id est dans
 * `allumees`. Le clic appelle basculer(id, allume) avec l'état demandé, le contraire de
 * aria-checked, sans changer lui-même l'état : l'appli le règle. Rend { [id]: bouton }.
 */
export function creerListeCartes(conteneur, { groupes, allumees, basculer }) {
  const doc = conteneur.ownerDocument;
  const boutons = {};
  const sections = groupes.map(g => {
    const section = doc.createElement("section");
    section.className = "cartes-groupe";
    const titre = doc.createElement("h2");
    titre.className = "cartes-groupe-titre";
    titre.textContent = g.nom;
    section.append(titre);
    for (const c of g.calques) {
      const bouton = doc.createElement("button");
      bouton.type = "button";
      bouton.className = "carte-ligne";
      bouton.setAttribute("role", "switch");
      bouton.setAttribute("aria-checked", String(allumees.includes(c.id)));
      const nom = doc.createElement("span");
      nom.className = "carte-nom";
      nom.textContent = c.nom;
      const interrupteur = doc.createElement("span");
      interrupteur.className = "interrupteur";
      interrupteur.setAttribute("aria-hidden", "true");
      const texte = doc.createElement("span");
      texte.className = "carte-texte";
      texte.append(nom);
      if (c.couverture) {
        const couverture = doc.createElement("span");
        couverture.className = "carte-couverture";
        couverture.textContent = c.couverture;
        texte.append(couverture);
      }
      bouton.append(texte, interrupteur);
      bouton.addEventListener("click", () => basculer(c.id, bouton.getAttribute("aria-checked") !== "true"));
      boutons[c.id] = bouton;
      section.append(bouton);
    }
    return section;
  });
  conteneur.replaceChildren(...sections);
  return boutons;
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
