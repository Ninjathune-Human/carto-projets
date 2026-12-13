# Étude ouverte simplifiée (lot 1 de l'audit du 13 décembre 2026)

**But.** Une étude ouverte n'a plus qu'une action principale, et chaque commande dit ce qu'elle fait. Constats 2, 3, 16, 18, 20, 21, 22 et 26 de l'audit global.

**Ce qui change à l'écran**, de haut en bas dans une étude ouverte :

- l'emprise vient avant les champs ;
- la commande de l'emprise garde sa place et change de libellé : « Dessiner l'emprise » ou « Choisir les parcelles » sans emprise, « Modifier l'emprise » ensuite, « Terminer » pendant le tracé ;
- pendant le tracé : « Retirer le dernier sommet » (« Retirer la dernière parcelle », « Rouvrir le tracé ») et « Effacer l'emprise » ; « Annuler » ne désigne plus que le bandeau ;
- « Produire la note Word » est le seul bouton principal, seul sur sa ligne ; « Interrompre » pendant la production ;
- « Lire l'emprise » disparaît : la lecture part seule, « Relire les cartes » la refait ;
- en bas, discrets : « Enregistrer l'étude (fichier) » et « Supprimer l'étude » ; en tête de liste, « Ouvrir un fichier d'étude ».

**Ce qui change dessous.**

- Une seule lecture, mesurée, pour la synthèse et pour la note (`lireCartes`). Elle part pour l'étude ouverte dès qu'elle a une emprise, hors tracé ; une emprise qui change l'interrompt.
- La note reprend la lecture si elle est du jour, sur la même emprise et sans carte injoignable (`lectureReprise`) ; elle attend une lecture en cours ; sinon elle relit.
- Changer de méthode n'efface plus l'emprise : celle de la méthode quittée est gardée le temps de la session (`changerModeEmprise`).

**Décisions.**

- La lecture n'est pas écrite avec l'étude : elle est refaite à l'ouverture, donc toujours du jour. L'audit proposait de la garder avec l'étude ; la refaire évite une donnée périmée et un changement du format de fichier.
- « Sommet » plutôt que « point » dans les libellés, comme dans les messages existants.
- Le constat 25 (fenêtre de confirmation au remplacement d'une étude) est reporté au lot 5 : un bandeau d'annulation de 6 secondes protégerait moins que la question actuelle, qui montre les deux dates.

**Tests.** `libelles_emprise`, `mode_emprise_garde`, `lecture_reprise` (app/test/etude.test.mjs) ; `panneau_etudes`, `panneau_lecture`, `panneau_production` (app/test/etudes.test.mjs), écrits avant le code et vus en échec.

**Non vérifié.** L'enchaînement dans le navigateur (lecture automatique, reprise par la note) : `app/app.js` n'a pas de test, et aucun navigateur n'était joignable le 13 décembre.
