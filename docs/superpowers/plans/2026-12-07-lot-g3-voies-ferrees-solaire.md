# Lot G3 : voies ferrées (T1) et potentiel solaire

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une carte « Voies ferrées » (servitude T1), lue au point, sur l'emprise et dans la note, et un calque « Potentiel solaire des toitures », affiché sans lecture.

**Architecture:** La servitude T1 suit la voie des cartes du Géoportail de l'urbanisme (une couche WFS, classement dans `app/servitudes.js`). Le potentiel solaire est une carte sans classement : elle se dessine (image du service de la Métropole), la fiche du point dit pourquoi elle n'est pas lue, la note garde un rappel.

**Tech Stack:** JavaScript natif (modules ES), tests `node --test`.

**Spec:** audit « Audit de carto-projets », lot G (https://claude.ai/artifact/BNsZi5JGK9rLxd9QiPu2AY) et décisions ci-dessous.

## Décisions

De l'utilisateur (7 décembre 2026) : forêts A1 écartées ; potentiel solaire en calque seul (la carte se voit, la note ne donne aucun chiffre et garde un rappel dans l'enjeu Énergie).

À l'exécution, vérifiées le 7 décembre 2026 :

- **T1** : Géoportail de l'urbanisme, `wfs_sup:assiette_sup_s`, `suptype='t1'` : une entité pour le département, « SUP T1 des Alpes-Maritimes » (`nomass` « T1_EMPRISE_SNCF_06_20230615_ass », « Zone de protection », « Zone tampon »), 9 polygones, 398 ko en Lambert 93. Son générateur (`generateur_sup_l`, « Emprise chemin de fer ») n'est pas dessiné. Aucun sommet dans la vallée du Var au nord de Nice : la ligne des Chemins de fer de Provence n'y figure pas. La sous-couche 24 du service Servitudes de la Métropole (« T./1 ZONE FERROVIAIRE ») contient des données radioélectriques : non utilisée.
- **Textes vérifiés** : code des transports, art. L. 2231-1 à L. 2231-9 (ordonnance n° 2021-444, décret n° 2021-1772) ; constructions autres qu'un mur de clôture interdites à moins de 2 m de l'emprise de la voie ferrée, 3 m d'un ouvrage d'art souterrain, 6 m d'un ouvrage d'art aérien (art. L. 2231-4 et R. 2231-4) ; distances pour les terrassements, excavations et fondations (art. L. 2231-5 et R. 2231-5) ; information préalable de SNCF Réseau pour certains projets (art. L. 2231-7).
- **Potentiel solaire** : service `Environnement/Potentiel_Solaire/MapServer` de la Métropole (en cache, image par `export` en 0,3 à 0,8 s à toutes les échelles), couche 0 : points au pas de 0,5 m sur des toitures, champ `grid_code` (« Valeur », 1 100 à 2 400 environ). Ni unité, ni méthode, ni légende dans le service (métadonnées du 5 janvier 2022, vides) ; aucune documentation trouvée. Couleurs vérifiées sur 477 points : du vert (valeurs les plus basses) au jaune puis à l'orange et au rouge (les plus hautes).

- **Après relecture** : la carte Voies ferrées porte une réserve (« hors ligne des Chemins de fer de Provence ») que le panneau et la note gardent quand elle ne relève rien ; sa mention dit « zone de protection autour de l'emprise » ; le calque solaire se pose juste au-dessus du cadastre (88 % de ses points sont sous le bâti, opaque, du cadastre).

## Global Constraints

- Français, sans tiret cadratin ni emoji. Modules purs pour `servitudes.js`, `enjeux.js`, `note.js`.
- Aucun chiffre du potentiel solaire dans la fiche, le panneau ou la note ; aucune unité affirmée.
- La fiche du point et le panneau gardent leur mise en page.

## Review Focus

1. Seul le calque solaire allumé, toucher la carte : la fiche dit pourquoi rien n'est lu, sans requête ni fiche vide.
2. Lecture d'emprise et note : le calque solaire n'y apparaît ni comme carte lue, ni comme « sans contrainte relevée », ni comme injoignable.
3. Entité T1 sans géométrie ou réponse trop lourde : la carte est lue sans mesure, jamais injoignable pour cela.
4. Études enregistrées avant le lot (résultats sans `voiesferrees`) : panneau et note sans erreur.
5. Disposition T1 : aucune distance ni obligation que les articles cités ne portent pas.

---

### Task 1 : servitude T1 (`app/servitudes.js`)

**Files:** Modify `app/servitudes.js`, `app/dispositions.js` ; tests `servitudes.test.mjs`, `dispositions.test.mjs`.

**Interfaces (Produces):** type `t1` dans `CONTRAINTES_SERVITUDES` (après `t4`) ; `classerVoiesFerreesGpu(resultats) -> element[]` : un élément `{ type: "t1", numero: "", nom: "", detail: "" }` dès qu'une entité `assiette_sup_s` est rendue.

- [ ] Tests d'abord, échec constaté, implémentation, suite verte, commit.

### Task 2 : cartes, fiche, enjeu, note

**Files:** Modify `app/calques.js`, `app/lecture.js` (`lirePoint`), `app/fiche.js`, `app/enjeux.js`, `app/note.js` (`ENJEUX_A_COMPLETER`), `docs/guide.md`, `README.md` ; tests.

- Carte `voiesferrees` « Voies ferrées », groupe « Servitudes », après `electricite` : `{ gpu: "assiette_sup_s", filtre: "suptype='t1'", champs: ["typeass"], rendu }` ; enjeu `servitudes`.
- Carte `solaire` « Potentiel solaire des toitures », groupe « Urbanisme », sans `classer` ni `vide` : `services: [{ url }]`, `mention` (pourquoi elle n'est pas lue, sens des couleurs). Posée juste au-dessus du cadastre.
- `lirePoint` : une carte sans classement qui porte une mention rend `{}` sans requête ; la fiche en fait une rubrique à son nom avec la mention. `lireEmprise`, panneau et note l'ignorent.
- Note : rappel « Potentiel solaire des toitures (carte de la Métropole, sans unité documentée) » dans Énergie.

- [ ] Tests d'abord, échec constaté, implémentation, suite verte, essai sur les services réels, commit.
