# Fiches du règlement du PLUm : zones de Cagnes-sur-Mer (tomes 1 et 3)

**But.** Donner une fiche (tableau des règles et obligations) à dix sous-zones du PLUm présentes à Cagnes-sur-Mer : UAc, UCf, UDc, UDf, UDh (tome 1), UPm1, UZa6, UZc, UZd1, 2AU (tome 3). Avec UPh et UBe, douze des trente-cinq zones de la commune ont alors leur fiche.

**Hors du lot.** Les vingt-trois zones dont le tome n'est pas fourni (UE, UF, UL, UM, A et N) gardent la phrase générale « Le projet devra respecter le règlement de la zone … ». Seules les spécificités locales de Cagnes-sur-Mer sont reprises.

**Source.** Règlement écrit en vigueur (modification simplifiée n° 3, mise en compatibilité du 27 juillet 2026), PDF fournis par l'utilisateur ; les extraits de texte restent hors du dépôt.

**Méthode.** Un agent rédacteur par zone écrit un brouillon de fiche d'après le chapitre de sa zone ; un agent relecteur, sans lien avec le premier, confronte chaque brouillon au texte et le corrige ; l'orchestrateur intègre. Pilote sur la famille UD avant les sept autres zones.

## Contraintes

- Modèle de fiche inchangé : `{ sens, dispositions, obligations, communes }` (app/reglements-plum.js), douze sujets.
- Chaque règle finit par son article ; chiffres repris du texte, sans calcul ni interprétation.
- Les formulations que plusieurs zones partagent sont écrites une fois (constantes), pour que la note réunisse les obligations identiques.
- Aucun changement de app/note.js ni de app/note-docx.js.

## Tâches

### 1. Tests de forme (échec d'abord)

- `app/test/reglements.test.mjs`, `reglement_plum_forme` : les clés de `REGLEMENT_PLUM.zones` sont les douze codes ; `problemesFiche` sans problème pour les douze, avec et sans Cagnes ; chaque fiche a ses sept sujets obligatoires.
- Nouveau test `reglement_plum_cagnes` : les douze codes ont une fiche ; un code d'un tome manquant (UFb7, UEa, Na) n'en a pas.
- Vérification : `node --test 'app/test/*.test.mjs'`, les deux tests échouent sur la liste des zones.

### 2. Brouillons et relectures (hors dépôt)

- Rédaction puis relecture des dix zones ; décisions sur les articles hors des douze sujets consignées au registre.
- Vérification : contrôle de forme de chaque brouillon ; liste des corrections de chaque relecteur.

### 3. Intégration

- `app/reglements-plum.js` : dix fiches, constantes partagées ; en-tête mis à jour (tomes, zones).
- Test `reglement_plum_fidele_cagnes` : pour chaque zone, deux à quatre règles chiffrées vérifiées par moi dans le texte (hauteur, emprise ou espaces verts, une spécificité de Cagnes).
- `docs/guide.md` : liste des zones à fiche.
- Vérification : suite complète verte.

### 4. Vérification d'ensemble

- Note Word rendue pour une emprise sur deux zones nouvelles (LibreOffice), lue page par page.
- Revue finale par un agent indépendant ; une passe de corrections, chaque correction avec son test.

## Points de revue

- Une spécificité d'une autre commune prise pour une règle de zone, ou l'inverse.
- Un chiffre recopié d'une zone voisine (formulation partagée appliquée à tort).
- Secteurs UZa6 et UZd1 : règle du secteur et non de la sous-zone entière.
- Zone 2AU : zone fermée à l'urbanisation, fiche courte, sans règle inventée.
- Article 2.1.3.3 et chapitre 3 : hors des douze sujets, décision à consigner.
