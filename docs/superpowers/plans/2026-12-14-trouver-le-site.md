# Trouver le site, lire sans réglage (lot 2 de l'audit du 13 décembre 2026)

**But.** Arriver sur le site sans déplacer la carte à la main, et obtenir une réponse au premier toucher. Constats 1, 10, 11 et 12 de l'audit global.

**Ce qui change à l'écran.**

- En tête du panneau, un champ de recherche et « Me localiser ». Le champ cherche une adresse ou une parcelle (« Cagnes BK 12 ») ; la carte cadre le lieu retenu et le lit comme un point touché.
- Toucher la carte sans carte allumée lit le PLUm et le cadastre : la fiche le dit en bas.
- Dans la fiche, sous le titre, l'interrupteur « Lire toutes les cartes » : les trente-deux cartes sont lues au point, celles qui n'ont rien tiennent en une ligne.
- La dernière vue du panneau est mémorisée ; sans mémoire, l'appli s'ouvre sur Études dès qu'il en existe une.

**Ce qui change dessous.**

- `app/recherche.js` (pur, fetch injecté) : `referenceParcelle`, `communesDuTexte`, `requeteAdresse`, `lireAdresses`, `pointInterieur`, `chercher`, `listeCommunes`, `positionL93`.
- `app/lecture.js` : `requeteParcellesReference`, `lireParcellesReference`.
- `app/calques.js` : `calquesALire(allumes, tout)`.
- `app/panneau.js` : `vueMemorisee`, `memoriserVue`, `vueInitiale`, `creerRecherche`.
- `app/fiche.js` : interrupteur, regroupement « Rien de relevé ici », mention de la lecture par défaut.

**Services, vérifiés le 14 décembre 2026.**

- Géocodage de la Géoplateforme : `https://data.geopf.fr/geocodage/search?q=…&limit=10&depcode=06`, réponse GeoJSON, `properties.x` et `properties.y` en Lambert 93, `properties.type` (housenumber, street, locality, municipality). Limite annoncée : 50 requêtes par seconde.
- Cadastre de la Métropole, sous-couche 8 : `where=PARCELLE=135 AND SECT_CAD='   KX'` (section cadrée à droite sur 5 caractères, `PARCELLE` entier). `TRIM()` y est refusé.
- `https://geo.api.gouv.fr/departements/06/communes?fields=nom,code` : 163 communes.

**Décisions.**

- La recherche part à la validation du champ, pas à chaque lettre : moins de requêtes, comportement prévisible.
- Les adresses sont filtrées sur le rectangle englobant la Métropole : quelques communes voisines y entrent (Peillon, par exemple), faute de liste des communes membres dans l'appli.
- « Lire toutes les cartes » est un interrupteur de la fiche, qui vaut tant qu'elle reste ouverte, plutôt qu'un bouton à retoucher à chaque point.
- L'adresse saisie dans une étude n'a pas de commande propre : elle se cherche dans le champ de recherche, seule entrée de cette fonction.

**Tests.** `app/test/recherche.test.mjs` (15), `calques_a_lire`, `requete_parcelles_reference`, `lire_parcelles_reference`, `vue_memorisee`, `vue_initiale`, cinq tests `recherche_*` du panneau, trois tests `fiche_tout_lire_*` et `fiche_lecture_par_defaut`, écrits avant le code et vus en échec.

**Non vérifié.** L'écran : aucun navigateur n'était joignable. `app/app.js` n'a pas de test ; l'en-tête CORS du géocodage n'a pas pu être lu (le WFS du même hôte est déjà appelé par l'appli depuis le navigateur).
