# Milieux naturels : Natura 2000, ZNIEFF, continuité écologique

## Intention

Ajouter trois cartes demandées par l'utilisateur, dans une cinquième section « Milieux naturels » :
Natura 2000, ZNIEFF et Continuité écologique. Validé en conversation le 6 décembre 2026.

## Sources (vérifiées depuis le site publié, accès autorisé)

- Natura 2000 et ZNIEFF : flux WFS de la Géoplateforme (`data.geopf.fr/wfs/ows`, déjà utilisé pour
  le GPU), données PatriNat (OFB, MNHN) : `patrinat_sic:sic` (directive Habitats, 22 sites dans
  l'emprise), `patrinat_zps:zps` (directive Oiseaux, 3), `patrinat_znieff1:znieff1` (59),
  `patrinat_znieff2:znieff2` (48). Géométrie `geom` ; champs lus `id_mnhn` (FR9301569, 930012592),
  `nom_site`, `url_fiche` (fiche INPN). Pas d'image en Lambert 93 : dessin par l'appli.
- Continuité écologique : service de la Métropole
  `heberge2/rest/services/Environnement/Continuite_Ecologique/MapServer` (Lambert 93, sans couches
  dynamiques, donc couleurs non modifiables à l'image) : 0 corridors (points, `enjeu_lib`, `etat_lib`),
  1 réservoir zone cœur (`nom_rb`, `mil_dom`), 2 réservoir zone élargie.

## Approche (une seule raisonnable)

- Natura 2000 et ZNIEFF : même mécanisme que les cartes du GPU (couches GeoJSON du flux WFS dessinées
  par le navigateur, lecture au point par une requête WFS par couche). Le service GPU s'étend à un type
  WFS complet (avec « : »), à un champ de géométrie autre que `the_geom` et à un filtre facultatif.
- Continuité écologique : même mécanisme que le PEB (dessin par entités du service de la Métropole,
  rendus réglés par l'appli, lecture par identify).
- Écarté : l'image des serveurs (absente en Lambert 93 pour l'État, couleurs criardes et figées pour la
  Métropole).

## Rendu (sobre, opacité 0,8 du groupe)

- Natura 2000 : sites Habitats (ZSC) en aplat vert léger et contour vert ; sites Oiseaux (ZPS) en
  hachures bleues par-dessus.
- ZNIEFF : type 2 en contour pointillé sans aplat, dessous ; type 1 en aplat olive, dessus.
- Continuité écologique : zone élargie en aplat vert très léger, zone cœur en aplat vert soutenu,
  corridors en points verts (à conserver) ou orange (à restaurer), au-dessus.
- Ordre de pose : au-dessus du cadastre, sous le site patrimonial remarquable (grandes surfaces).

## Fiche

- Une ligne par élément : libellé, numéro, nom, et un lien « Fiche INPN » pour Natura 2000 et ZNIEFF.
- Natura 2000 : « Site Natura 2000, directive Habitats (ZSC) » ou « directive Oiseaux (ZPS) » ;
  contrainte : évaluation des incidences Natura 2000 pour les projets figurant sur les listes nationale
  ou locales (C. env., art. L. 414-4). Vide : « Hors site Natura 2000 ».
- ZNIEFF : « ZNIEFF de type 1 » ou « de type 2 » ; contrainte : inventaire scientifique, sans portée
  réglementaire directe, à prendre en compte dans les études d'impact et les documents d'urbanisme.
  Vide : « Hors ZNIEFF ».
- Continuité : « Réservoir de biodiversité, zone cœur » (nom du réservoir, détail « Milieu dominant :
  forestier »), « zone élargie », « Corridor écologique à conserver » ou « à restaurer » (détail : état,
  coquille « fonnctionnel » de la donnée corrigée). Contrainte : trame verte et bleue de la Métropole, à
  prendre en compte dans le projet. Vide : « Ni réservoir au point, ni corridor à proximité ». Les
  corridors (points) sont cherchés jusqu'à 50 m du point, dans un carré (révisé à la vérification : au
  point, la tolérance de l'identify, 0,8 m, ne les atteignait jamais) ; libellé « à proximité ».
- Mentions « Indicatif » : périmètres du MNHN, à confirmer auprès de la DDTM des Alpes-Maritimes,
  et rappel que hors site l'évaluation des incidences s'impose aussi aux projets listés (R. 414-19)
  (Natura 2000) ou de la DREAL PACA (ZNIEFF) ; étude de la Métropole Nice Côte d'Azur, 2025 (continuité).

## Hors champ

Parc national, arrêtés de biotope, réserves, potentiel solaire et autres couches recensées.

## Laissé au réalisateur

Teintes exactes dans l'esprit ci-dessus, identifiants des cartes, libellés de crédit.
