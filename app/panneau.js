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
 * (sortie de groupesCalques), une section repliable. Son titre est un bouton (aria-expanded,
 * chevron du titre du panneau) qui porte le nom du groupe et le nombre de ses cartes allumées ; la
 * section est ouverte au départ si son nom est dans `ouvertes`, et chaque ouverture ou fermeture
 * appelle basculerSection(nom, ouverte) une fois l'état appliqué. Sous le titre, une ligne par carte :
 * un interrupteur (button role="switch", aria-checked), allumé au départ si son id est dans
 * `allumees`. Le clic appelle basculer(id, allume) avec l'état demandé, le contraire de
 * aria-checked, sans changer lui-même l'état : l'appli le règle, puis appelle majNombres() pour
 * mettre à jour le nombre de chaque section. Rend { boutons: { [id]: bouton }, majNombres }.
 */
export function creerListeCartes(conteneur, { groupes, allumees, ouvertes, basculer, basculerSection }) {
  const doc = conteneur.ownerDocument;
  const boutons = {};
  const titres = []; // { bouton, nombre, nom, ids } par section
  const sections = groupes.map((g, i) => {
    const section = doc.createElement("section");
    section.className = "cartes-groupe";
    const titre = doc.createElement("h2");
    titre.className = "cartes-groupe-titre";
    const corps = doc.createElement("div");
    corps.className = "cartes-groupe-corps";
    corps.id = `cartes-groupe-${i}`;
    const ouverte = ouvertes.includes(g.nom);
    corps.hidden = !ouverte;
    const deplier = doc.createElement("button");
    deplier.type = "button";
    deplier.className = "btn";
    deplier.setAttribute("data-variant", "discret");
    deplier.setAttribute("aria-expanded", String(ouverte));
    deplier.setAttribute("aria-controls", corps.id);
    const libelle = doc.createElement("span");
    libelle.className = "cartes-groupe-libelle";
    const nom = doc.createElement("span");
    nom.className = "cartes-groupe-nom";
    nom.textContent = g.nom;
    const nombre = doc.createElement("span");
    nombre.className = "cartes-groupe-nombre";
    nombre.setAttribute("aria-hidden", "true");
    libelle.append(nom, nombre);
    deplier.append(libelle, chevron(doc));
    deplier.addEventListener("click", () => {
      const ouvrir = deplier.getAttribute("aria-expanded") !== "true";
      deplier.setAttribute("aria-expanded", String(ouvrir));
      corps.hidden = !ouvrir;
      basculerSection(g.nom, ouvrir);
    });
    titre.append(deplier);
    section.append(titre, corps);
    titres.push({ bouton: deplier, nombre, nom: g.nom, ids: g.calques.map(c => c.id) });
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
      corps.append(bouton);
    }
    return section;
  });
  conteneur.replaceChildren(...sections);

  function majNombres() {
    for (const t of titres) {
      const n = t.ids.filter(id => boutons[id].getAttribute("aria-checked") === "true").length;
      t.nombre.textContent = n ? String(n) : "";
      if (n) t.bouton.setAttribute("aria-label", `${t.nom}, ${n} ${n > 1 ? "allumées" : "allumée"}`);
      else t.bouton.removeAttribute("aria-label");
    }
  }
  majNombres();
  return { boutons, majNombres };
}

/** Vues du panneau, et clé localStorage de la dernière montrée. */
export const VUES = ["projets", "cartes", "etudes"];
export const CLE_VUE = "carto-projets.vue";

/** Dernière vue montrée ; null si absente, inconnue ou illisible. */
export function vueMemorisee(stockage) {
  let id = null;
  try { id = stockage?.getItem(CLE_VUE) ?? null; } catch { /* stockage refusé */ }
  return VUES.includes(id) ? id : null;
}

/** Mémorise la vue montrée ; sans effet si le stockage est absent ou refuse l'écriture. */
export function memoriserVue(stockage, id) {
  try { stockage?.setItem(CLE_VUE, id); } catch { /* stockage refusé ou plein : choix non retenu */ }
}

/** Vue d'ouverture : la dernière montrée ; sinon Études dès qu'il en existe une (elle produit la note), sinon Projets. */
export function vueInitiale(memorisee, nombreEtudes) {
  return memorisee ?? (nombreEtudes ? "etudes" : "projets");
}

const TEXTE_RECHERCHE_COURTE = "Saisissez une adresse, ou une parcelle : Cagnes BK 12.";
const TEXTE_RECHERCHE_VIDE = "Aucun résultat dans la Métropole.";
const TEXTE_RECHERCHE_INJOIGNABLE = "Recherche injoignable, réessayez.";
const texteReste = n => `${n} ${n > 1 ? "autres parcelles" : "autre parcelle"} : précisez la commune, par exemple Cagnes BK 12.`;

/**
 * Recherche d'un lieu dans les éléments de index.html : `formulaire` et son champ `saisie`, ligne d'état
 * `etat`, liste des résultats `liste`, bouton `localiser`, bouton `effacer` (dans le champ, visible quand il
 * a du texte : vide le champ et ferme les résultats). La recherche part à la validation du champ :
 * chercher(texte, signal) rend { resultats: [{ libelle, detail }], reste, erreur? } ; une recherche plus
 * récente interrompt la précédente. Un résultat unique est choisi d'office, sinon choisir(resultat) suit le
 * toucher d'un résultat ; l'état nomme alors le lieu retenu. localiser() rend le message à afficher, vide
 * quand la position est trouvée.
 */
export function creerRecherche({ formulaire, saisie, etat, liste, localiser: boutonLocaliser, effacer }, { chercher, choisir, localiser }) {
  const doc = liste.ownerDocument;
  let controle = null;
  let jeton = 0;

  function fermer(texte = "") {
    liste.replaceChildren();
    liste.hidden = true;
    etat.textContent = texte;
  }
  function interrompre() {
    controle?.abort();
    controle = null;
    jeton++;
  }
  function retenir(resultat) {
    fermer(resultat.libelle);
    choisir(resultat);
  }
  function ligne(resultat) {
    const li = doc.createElement("li");
    li.className = "projet";
    const bouton = doc.createElement("button");
    bouton.type = "button";
    bouton.className = "projet-ligne";
    const nom = doc.createElement("span");
    nom.className = "projet-nom";
    nom.textContent = resultat.libelle;
    bouton.append(nom);
    if (resultat.detail) {
      const detail = doc.createElement("span");
      detail.className = "projet-detail";
      detail.textContent = resultat.detail;
      bouton.append(detail);
    }
    bouton.addEventListener("click", () => retenir(resultat));
    li.append(bouton);
    return li;
  }

  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    interrompre();
    const texte = saisie.value.trim();
    if (texte.length < 3) { fermer(texte ? TEXTE_RECHERCHE_COURTE : ""); return; }
    const mien = jeton;
    controle = new AbortController();
    fermer("Recherche…");
    chercher(texte, controle.signal).then(({ resultats, reste, erreur }) => {
      if (mien !== jeton) return;
      controle = null;
      if (erreur) fermer(TEXTE_RECHERCHE_INJOIGNABLE);
      else if (!resultats.length) fermer(TEXTE_RECHERCHE_VIDE);
      else if (resultats.length === 1 && !reste) retenir(resultats[0]);
      else {
        liste.replaceChildren(...resultats.map(ligne));
        liste.hidden = false;
        etat.textContent = reste ? texteReste(reste) : "";
      }
    });
  });
  saisie.addEventListener("input", () => {
    effacer.hidden = !saisie.value;
    if (saisie.value) return;
    interrompre();
    fermer();
  });
  effacer.addEventListener("click", () => {
    saisie.value = "";
    effacer.hidden = true;
    interrompre();
    fermer();
    saisie.focus();
  });
  boutonLocaliser.addEventListener("click", () => {
    interrompre();
    const mien = jeton;
    fermer("Localisation…");
    localiser().then((message) => { if (mien === jeton) fermer(message); });
  });
}

/** Chevron du titre du panneau (index.html), qui pivote quand son bouton est déplié. */
export function chevron(doc) {
  const espace = "http://www.w3.org/2000/svg";
  const svg = doc.createElementNS(espace, "svg");
  svg.setAttribute("class", "chevron");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("aria-hidden", "true");
  const trait = doc.createElementNS(espace, "path");
  trait.setAttribute("d", "M6.5 8.25 10 11.75l3.5-3.5");
  trait.setAttribute("fill", "none");
  trait.setAttribute("stroke", "currentColor");
  trait.setAttribute("stroke-width", "1.6");
  trait.setAttribute("stroke-linecap", "round");
  trait.setAttribute("stroke-linejoin", "round");
  svg.append(trait);
  return svg;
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
