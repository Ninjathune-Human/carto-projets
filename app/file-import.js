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
 * l'état. Rend { ajouter(fichiers) } : les fichiers ajoutés pendant une file passent après les autres.
 */
export function creerFile({ importer, message }) {
  const attente = [];
  let enCours = false;
  let total = 0; // fichiers du lot en cours
  let rang = 0; // fichiers déjà démarrés dans le lot

  async function vider() {
    if (enCours) return;
    enCours = true;
    while (attente.length) {
      const f = attente.shift();
      rang++;
      if (!(await estProjetZip(f))) {
        message(`${f.name} n'est pas un ZIP eTransmit d'AutoCAD.`, true);
        continue;
      }
      if (total > 1) message(`Import ${rang} sur ${total} : ${f.name}`);
      try {
        await importer(f);
      } catch {
        // l'importeur a déjà affiché son erreur : la file continue
      }
    }
    enCours = false;
    total = 0;
    rang = 0;
  }

  return {
    ajouter(fichiers) {
      if (!fichiers.length) {
        message(AUCUN_FICHIER, true);
        return;
      }
      attente.push(...fichiers);
      total += fichiers.length;
      vider();
    },
  };
}
