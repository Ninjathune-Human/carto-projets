# Fiches du règlement du PLUm : zones de Cagnes-sur-Mer du tome 4

**But.** Donner une fiche aux onze sous-zones agricoles et naturelles du PLUm présentes à Cagnes-sur-Mer : Aa, Ac, Na, Nb, Nc, Nd, Ne, Nf, Nlr, Nn, Np. Les trente-cinq zones de la commune ont alors leur fiche.

**Source.** Tome 4 du règlement (zones A et N), fichier « MS3 » publié par la Métropole, 188 pages numérotées ; sa page de garde, comme celle des tomes 1 et 2, laisse en blanc la date d'approbation de la modification simplifiée n° 3. Les extraits de texte restent hors du dépôt.

**Méthode et modèle.** Ceux des plans `2026-12-10-fiches-plum-cagnes.md` et `2026-12-10-fiches-plum-cagnes-tome-2.md` : un rédacteur puis un vérificateur indépendant par zone, intégration par l'orchestrateur, revue finale indépendante. Décisions des deux premiers lots reprises (article « non réglementé » omis pour la mixité, la performance énergétique et les espaces verts ; chapitre 3 hors eaux pluviales ; obligation de zone réservant la spécificité locale).

**Propre aux zones A et N.**

- L'article 1.1 interdit tout ce que l'article 1.2 n'admet pas : la règle des destinations admises porte chaque construction admise avec ses seuils.
- Le bloc « Exception(s) » qui suit les spécificités locales d'un article vaut pour la zone entière.
- Les secteurs Nap (dans Na) et Ncp (dans Nc) ont leur propre code au plan de zonage : leurs règles réservées n'entrent pas dans les fiches Na et Nc.

## Tâches

### 1. Tests (échec d'abord)

- `ZONES_PLUM` porté à trente-cinq codes ; les zones témoins sans fiche deviennent Ab, Ns (tome 4, absentes de Cagnes-sur-Mer) et UFa1.
- Le référentiel BDM, spécificité de Cagnes-sur-Mer des zones urbaines, n'est attendu que dans les zones U.
- Vérification : `reglement_plum_forme`, `reglement_plum_cagnes` et `reglement_plum_fidele_cagnes` échouent faute des fiches.

### 2. Brouillons et vérifications (hors dépôt)

- Onze rédactions puis onze vérifications ; contrôle de forme.

### 3. Intégration

- `app/reglements-plum.js` : onze fiches, constantes partagées étendues si besoin ; en-tête mis à jour.
- `reglement_plum_fidele_cagnes` : deux à quatre règles par zone, recoupées par moi dans le texte.
- `docs/guide.md` : liste des zones à fiche.
- Vérification : suite complète verte.

### 4. Vérification d'ensemble

- Note rendue sur des zones du tome 4 (LibreOffice) ; revue finale indépendante ; une passe de corrections.

## Points de revue

- Une spécificité d'une autre commune prise pour une règle de zone, ou un bloc « Exception(s) » rangé sous une commune.
- Une règle du secteur Nap ou Ncp donnée pour la sous-zone.
- Destinations admises : un seuil (surface, pourcentage d'extension, distance des annexes) faux ou oublié.
- Articles « non réglementé » : aucune règle inventée.
- Formulations partagées avec les zones urbaines employées seulement si le texte est le même.
