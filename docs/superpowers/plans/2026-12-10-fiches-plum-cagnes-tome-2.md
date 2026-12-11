# Fiches du règlement du PLUm : zones de Cagnes-sur-Mer du tome 2

**But.** Donner une fiche à douze sous-zones du PLUm présentes à Cagnes-sur-Mer : UEa, UEc, UEd, UEn, UEp, UEq, UFb2, UFb4, UFb7, UFc1, ULd, UMd. Vingt-quatre des trente-cinq zones de la commune ont alors leur fiche.

**Hors du lot.** Les onze zones A et N (Aa, Ac, Na, Nb, Nc, Nd, Ne, Nf, Nlr, Nn, Np) : le fichier du tome 4 reçu est tronqué.

**Source.** Tome 2 du règlement (zones UE, UF, UL à UM), fichier « MS3 » publié par la Métropole, produit le 27 mai 2025 ; sa page de garde, comme celle du tome 1, laisse en blanc la date d'approbation de la modification simplifiée n° 3. Les extraits de texte restent hors du dépôt.

**Méthode et modèle.** Ceux du plan `2026-12-10-fiches-plum-cagnes.md` : un rédacteur puis un relecteur indépendant par zone, intégration par l'orchestrateur, revue finale. Décisions du premier lot reprises (art. 1.3.7 dans la mixité, listes sous une commune, contradiction dite dans la ligne de Cagnes, chapitre 3 hors eaux pluviales, obligation de zone réservant la spécificité locale).

## Tâches

### 1. Tests (échec d'abord)

- `ZONES_PLUM` porté à vingt-quatre codes ; les tests qui prenaient UFb7 pour une zone sans fiche prennent UFa1, sous-zone absente de Cagnes-sur-Mer.
- Vérification : `reglement_plum_forme`, `reglement_plum_cagnes` et `reglement_plum_fidele_cagnes` échouent faute des fiches.

### 2. Brouillons et relectures (hors dépôt)

- Douze rédactions puis douze relectures ; contrôle de forme étendu à la cohérence des obligations.

### 3. Intégration

- `app/reglements-plum.js` : douze fiches, constantes partagées étendues si besoin ; en-tête mis à jour.
- `reglement_plum_fidele_cagnes` : deux à quatre règles chiffrées par zone, recoupées par moi dans le texte.
- `docs/guide.md` : liste des zones à fiche.
- Vérification : suite complète verte.

### 4. Vérification d'ensemble

- Note rendue sur deux zones du tome 2 (LibreOffice) ; revue finale indépendante ; une passe de corrections.

## Points de revue

- Secteurs UFb2, UFb4, UFb7, UFc1 : règle du secteur, pas d'un secteur voisin.
- Zone UE (équipements) : destinations admises, souvent seules règles chiffrées absentes ; aucune règle inventée.
- Une spécificité d'une autre commune prise pour une règle de zone.
- Obligation de zone et obligation de Cagnes sur le même article.
