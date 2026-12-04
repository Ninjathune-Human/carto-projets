# PPR inondation et mouvements de terrain (Métropole)

Conception courte du 4 décembre 2026. Elle suit `2026-12-03-servitudes-gpu-design.md` et en garde les règles.

## Intention

« Intègre la carte PPRI et PPRMNT. La carte PPR semblant manquer d'informations, pas de trames ou de textes ? » La carte « Plans de prévention des risques » du GPU ne montre que l'enveloppe de chaque plan. Le service `heberge/PPR` de la Métropole publie le zonage réglementaire détaillé, pour toute la Métropole, avec ses trames et le code de chaque zone. Choix de l'utilisateur (option 3) : deux cartes de la Métropole, PPR inondation et PPR mouvements de terrain ; la carte PPR du GPU est retirée.

## Relevé (4 décembre 2026)

- Service `https://cartes.nicecotedazur.org/heberge/rest/services/PPR/MapServer`, dynamique (`singleFusedMapCache` false), crédit « Métropole Nice Côte d'Azur ; DDTM », Lambert 93 (wkid 102110, soit 2154).
- Sous-couches : 2 Vallons (lignes, tirets blancs), 3 Zonages inondation (1 123 zones, 15 plans), 4 Mouvements de terrain (3 785 zones, 35 plans), sur toute la Métropole.
- Rendu du service : zones rouges et bleues, trames (hachures croisées, motifs), étiquette du code de zone (`LIBELLEZONE`) dès le 1/15 000.
- L'export respecte `layers=show:` (images différentes pour 3, 4, 3 et 4, vérifié depuis le site publié) ; l'identify répond depuis le site publié.
- Attributs de l'identify par alias : « Nom de la Zone » (code de la zone, par exemple R1, B4, SEb), « Code de la Zone » (R ou B pour la plupart des zones ; d'autres codes existent : NR, PA, RM, HZ, codes composés en mouvements de terrain), « Id Gaspar ».

## Approches

1. **Image du serveur, restreinte aux sous-couches de la carte (retenue).** Trames et codes identiques à la carte de la Métropole, léger, aucun rendu à recopier.
2. Couches d'entités par sous-couche, rendu par le navigateur : 3 785 polygones et des motifs image à télécharger, sans gain visible. Écartée.

## Décisions

- `ppri`, « PPR inondation », sous-couches `[2, 3]` (vallons au-dessus des zonages) ; `pprmvt`, « PPR mouvements de terrain », sous-couche `[4]`. Groupe Servitudes, après « PPR du Paillon ». Pas de mention « Nice seulement ». Opacité 0,8.
- Dessin : un service marqué `seules: true` donne une `MapImageLayer` limitée à ses `couches` (`sublayers`), au lieu du service entier.
- Lecture : identify sur les mêmes sous-couches (chemin existant), tolérance 3.
- Fiche : zone dont « Code de la Zone » vaut R → « Zone rouge du PPR <aléa> », B → « Zone bleue du PPR <aléa> », autre → « Zone du PPR <aléa> » ; nom = « Nom de la Zone » ; vallon (sous-couche 2) → « Vallon du PPR inondation ». Contrainte commune : « Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR. » Vides : « Aucune zone du PPR inondation », « Aucune zone du PPR mouvements de terrain ». Mention `MENTION_SERVITUDE`.
- Retrait de la carte `ppr` du GPU et de ce qui ne sert qu'à elle (classement, types `ppr-*`, rendu, tests). L'identifiant mémorisé « ppr » est ignoré au prochain chargement (filtre existant).
- Ordre de pose : `cadastre`, `spr`, `pprmvt`, `ppri`, `sites`, `monuments`, puis l'ordre actuel sans `ppr`.
- README et note dans la conception GPU.
