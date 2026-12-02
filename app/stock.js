// Stock des projets importés : logique pure (testée en Node) et fine enveloppe IndexedDB.

/** Nom de fichier sans dossier (séparateurs / et \) ni extension. */
export function nomAffiche(nomMaitre) {
  const fichier = String(nomMaitre).split(/[\\/]/).pop();
  const point = fichier.lastIndexOf(".");
  return point > 0 ? fichier.slice(0, point) : fichier;
}

/** Clé de remplacement : nom affiché en minuscules. */
export function cleProjet(nomMaitre) {
  return nomAffiche(nomMaitre).toLocaleLowerCase("fr");
}

/** Ordre de la liste des projets : le plus récent d'abord, puis par identifiant. */
export function comparerFiches(a, b) {
  const ta = Date.parse(a.date);
  const tb = Date.parse(b.date);
  if (ta !== tb) return tb - ta;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Support en mémoire, pour les tests. */
export function supportMemoire() {
  const fiches = new Map();
  return {
    async tout() { return [...fiches.values()]; },
    async ecrire(fiche) { fiches.set(fiche.id, fiche); },
    async effacer(id) { fiches.delete(id); },
  };
}

/** Stock des projets au-dessus d'un support { tout, ecrire, effacer }. */
export function creerStock(support) {
  async function lister() {
    return (await support.tout()).slice().sort(comparerFiches);
  }
  async function ajouter(fiche) {
    const existante = (await support.tout()).find((f) => f.cle === fiche.cle && f.id !== fiche.id);
    // Écrire d'abord : si l'écriture échoue, l'ancienne fiche reste en place.
    await support.ecrire(fiche);
    if (existante) await support.effacer(existante.id);
    return { remplacee: existante || null };
  }
  async function supprimer(id) {
    const fiche = (await support.tout()).find((f) => f.id === id) || null;
    if (fiche) await support.effacer(id);
    return fiche;
  }
  async function restaurer(fiche) {
    await support.ecrire(fiche);
  }
  return { lister, ajouter, supprimer, restaurer };
}

/** Support IndexedDB : base `nom`, version 1, magasin `projets` (clé `id`). */
export function supportIndexedDB(nomBase = "carto-projets") {
  const ouverture = new Promise((resolve, reject) => {
    const demande = indexedDB.open(nomBase, 1);
    demande.onupgradeneeded = () => {
      demande.result.createObjectStore("projets", { keyPath: "id" });
    };
    demande.onsuccess = () => resolve(demande.result);
    demande.onerror = () => reject(demande.error);
  });

  function transaction(mode, action) {
    return ouverture.then((base) => new Promise((resolve, reject) => {
      const tx = base.transaction("projets", mode);
      const demande = action(tx.objectStore("projets"));
      tx.oncomplete = () => resolve(demande ? demande.result : undefined);
      tx.onerror = () => reject(tx.error || (demande && demande.error));
      tx.onabort = () => reject(tx.error || (demande && demande.error));
    }));
  }

  return ouverture.then(() => ({
    tout: () => transaction("readonly", (s) => s.getAll()),
    ecrire: (fiche) => transaction("readwrite", (s) => s.put(fiche)),
    effacer: (id) => transaction("readwrite", (s) => s.delete(id)),
  }));
}
