// File d'import séquentielle : les ZIP déposés ou choisis passent un par un par l'importeur, sans
// jamais en perdre un en silence. L'importeur rend une promesse résolue à la fin du fichier
// (rappel `fin` de creerImporteur) ; la file n'appelle le suivant qu'après.

import { estZip } from "../essais/commun/import-projet.js";

const AUCUN_FICHIER = "Le navigateur n'a transmis aucun fichier. Déposez le ZIP eTransmit depuis l'Explorateur ou l'app Fichiers, ou utilisez le bouton.";

/** Un fichier est un projet ZIP : extension ou type MIME, à défaut signature « PK ». */
async function estProjetZip(f) {
  if (estZip(f)) return true;
  try {
    const o = new Uint8Array(await f.slice(0, 2).arrayBuffer());
    return o[0] === 0x50 && o[1] === 0x4b;
  } catch {
    return false; // illisible
  }
}

/**
 * File d'import. `importer(f)` rend une promesse du résultat ; `message(texte, alerte)` affiche
 * l'état. Rend { ajouter(fichiers), noter(texte, alerte) } : les fichiers ajoutés pendant une file passent
 * après les autres. La file possède le texte affiché pendant un lot (de l'ajout sur une file inactive
 * jusqu'à sa fin) : une ligne d'avancement, remplacée à chaque fois, puis chaque alerte du lot, une
 * par ligne. `noter` est le `message` à donner à l'importeur. Fin de lot : l'avancement disparaît, les
 * alertes restent ; sans alerte, message(null) efface la zone.
 */
export function creerFile({ importer, message }) {
  const attente = [];
  let enCours = false;
  let total = 0; // fichiers du lot en cours
  let rang = 0; // fichiers déjà démarrés dans le lot
  let avancement = null; // ligne d'avancement du lot
  let alertes = []; // alertes du lot, dans l'ordre

  function afficher() {
    const texte = [avancement, ...alertes].filter(Boolean).join("\n");
    message(texte || null, alertes.length > 0);
  }

  function noter(texte, alerte = false) {
    if (!enCours) {
      message(texte, alerte); // hors lot : transmis tel quel
      return;
    }
    if (alerte) alertes.push(texte);
    else if (total === 1) avancement = texte; // lot de plusieurs fichiers : « Import i sur n » reste
    afficher();
  }

  async function vider() {
    if (enCours) return;
    enCours = true;
    while (attente.length) {
      const f = attente.shift();
      rang++;
      if (!(await estProjetZip(f))) {
        noter(`${f.name} n'est pas un ZIP eTransmit d'AutoCAD.`, true);
        continue;
      }
      avancement = total > 1 ? `Import ${rang} sur ${total} : ${f.name}` : null;
      if (avancement) afficher();
      try {
        await importer(f);
      } catch {
        // l'importeur a déjà affiché son erreur : la file continue
      }
    }
    avancement = null;
    if (alertes.length || total > 0) afficher();
    enCours = false;
    total = 0;
    rang = 0;
  }

  return {
    ajouter(fichiers) {
      if (!enCours) alertes = []; // nouveau lot
      if (!fichiers.length) {
        alertes.push(AUCUN_FICHIER);
        afficher();
        return;
      }
      attente.push(...fichiers);
      total += fichiers.length;
      vider();
    },
    noter,
  };
}
