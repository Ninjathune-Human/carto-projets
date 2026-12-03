# Calque Patrimoine et contraintes patrimoniales au point touché

Conception courte du 3 décembre 2026, approuvée par l'utilisateur (« Ok go »). Elle prolonge `2026-12-03-plum-cadastre-design.md`, dont elle garde toutes les règles (calques, fiche, délais, design, textes sans tiret cadratin ni emoji).

## Intention

En touchant un point, savoir s'il est contraint par une protection patrimoniale (monument historique, abords, site classé ou inscrit, site patrimonial remarquable) et de quel type de contrainte il s'agit. L'utilisateur a demandé « tout ».

## Objectifs

1. Un troisième calque, « Patrimoine », après PLUm et Cadastre, qui superpose deux services de la Métropole.
2. Au toucher, avec ce calque allumé, une rubrique « Patrimoine » dans la fiche : une entrée par protection touchée, avec son type, son nom et sa contrainte, puis la mention « Indicatif, à confirmer auprès de l'UDAP 06 ».

## Non-objectifs

- Périmètre UNESCO : aucune contrainte propre, le SPR recouvre l'ensemble du bien.
- Patrimoine bâti remarquable et éléments remarquables du PLUm : déjà dans les prescriptions de la fiche.
- Covisibilité avec un monument : non calculable ici ; la fiche la nomme comme condition.
- Date de l'arrêté de protection.

## Sources (vérifiées le 3 décembre 2026)

1. **Servitudes du PLU** : `https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer` (Lambert 93, « Query,Map,Data », `export` et `identify` répondent).
   - Couche 0 (nommée « Périmètre de protection des monuments historiques ») : en réalité les **emprises** des 80 monuments (300 à 37 000 m²) ; champs `LIBELLE_` (nom), `TYPE_` (`C` classé, `I` inscrit).
   - Couche 21 (nommée « Monuments historiques classés et inscrits ») : en réalité les **périmètres** de 500 m autour de chaque monument (environ 0,8 km²) ; champs `LIBELLE` (nom du monument), `TYPE_` (`C`, `I`).
   - Couche 22 « A.C./2 PROTECTION DE SITES NATURELS ET URBAINS » : sites ; `TYPE_` `C` « Sites Classés », `I` « Sites Inscrits » ; nom dans `LIBELLE` (à défaut `NOM`).
   - Autres couches de premier niveau, masquées : 20, 23, 24, 7, 10, 13, 30, 31, 32, 19 (groupes 1 et 22 gardés).
2. **AVAP / SPR** : `https://cartes.nicecotedazur.org/heberge/rest/services/PLU/AVAP_SPR/MapServer` (même serveur que le fond Plan ; une couche 0 « SPR », 10 entités) :
   - `AVAP` = « AVAP » et `TYPE` vide : secteurs de l'AVAP, `LIBELLE` (S1, S2, S2', S3a à S3d) et `NOM` (par exemple « PROMENADE ANGLAIS ») ;
   - `TYPE` « SPR » : périmètre du site patrimonial remarquable ;
   - `TYPE` « PSMV » : Plan de sauvegarde et de mise en valeur du Vieux-Nice ;
   - `TYPE` « PSS » : périmètre de secteur sauvegardé du quartier du port.

Les noms de couches du service des servitudes sont inversés : le code s'appuie sur les numéros de couches et leur contenu.

## Décisions

- **Calque** : `patrimoine`, nom « Patrimoine », deux services posés ensemble, opacité 0,8, crédit « Métropole Nice Côte d'Azur ». Ordre sur la carte, de bas en haut : fond, Cadastre, Patrimoine, PLUm, projets. Mêmes règles que les autres calques (mémoire, délai 15 s, message « Calque Patrimoine injoignable. »).
- **Description des calques** : chaque calque décrit une liste de services `{ url, masquer }` ; PLUm et Cadastre en ont un, Patrimoine deux. Une seule manière de décrire un calque.
- **Lecture** : `identify` sur les deux services, avec la même image fictive au 1:1 000 que le PLUm. Servitudes : couches 0, 21, 22 ; AVAP / SPR : couche 0. Si l'un des deux échoue, toute la rubrique dit « Patrimoine injoignable » (on ne peut pas affirmer l'absence de protection sur une lecture partielle).
- **Types de protection** et texte de contrainte (exact) :

  | Type | Libellé | Contrainte |
  | --- | --- | --- |
  | Monument classé (couche 0, `C`) | Monument historique classé | Travaux soumis à autorisation du préfet de région. |
  | Monument inscrit (couche 0, `I`) | Monument historique inscrit | Toute modification déclarée au préfet de région quatre mois avant. |
  | Abords (couche 21) | Abords d'un monument historique | Accord de l'ABF en cas de covisibilité (rayon de 500 m). |
  | Site classé (couche 22, `C`) | Site classé | Autorisation spéciale, jamais tacite. |
  | Site inscrit (couche 22, `I`) | Site inscrit | Déclaration quatre mois avant les travaux, avis simple de l'ABF (accord pour une démolition). |
  | Secteur d'AVAP | Site patrimonial remarquable | Accord de l'ABF dans la plupart des cas, règlement de l'AVAP à respecter. |
  | SPR sans secteur touché | Site patrimonial remarquable | Accord de l'ABF dans la plupart des cas, règlement à respecter. |
  | PSMV | Secteur sauvegardé | Accord de l'ABF dans la plupart des cas, règlement du PSMV à respecter. |
  | PSS | Secteur sauvegardé | Accord de l'ABF dans la plupart des cas, règlement à respecter. |
  | Monument au statut absent ou inconnu (couche 0) | Monument historique | Travaux soumis à autorisation ou déclaration auprès du préfet de région. |
  | Site au statut absent ou inconnu (couche 22) | Site protégé | Travaux soumis à déclaration ou autorisation, avis de l'ABF. |

  Décision du concepteur pour les deux dernières lignes : les données relevées n'ont que `C` et `I`, mais une valeur inconnue ne doit ni disparaître (ce serait affirmer l'absence de protection) ni être présentée comme classée ou inscrite.

- **Nom affiché** : monument : son nom, suivi de « (classé) » ou « (inscrit) » pour les abords ; site : son nom ; secteur d'AVAP : « secteur <LIBELLE> <NOM> » ; SPR : rien ; PSMV, PSS : `NOM`. Le périmètre SPR n'est pas listé quand un secteur d'AVAP est touché (le secteur le précise). Doublons retirés.
- **Ordre des entrées** : monuments, abords, sites classés, sites inscrits, secteurs sauvegardés, site patrimonial remarquable.
- **Fiche** : rubrique « Patrimoine » après Parcelle (ordre des boutons) ; aucune protection : « Aucune protection patrimoniale » ; la mention « Indicatif, à confirmer auprès de l'UDAP 06 » termine la rubrique dans les deux cas.
- **Panneau** : trois boutons de calque sur la même ligne, libellés entiers à 22rem et sur iPhone ; au besoin, marge de texte réduite pour cette ligne seulement.

## Sources des contraintes

Code du patrimoine L. 621-9 (classé), L. 621-27 (inscrit), L. 632-1 à L. 632-3 et fiche pratique « Travaux en abords et dans les SPR » du ministère de la Culture ; code de l'environnement L. 341-1 (site inscrit), L. 341-10 (site classé) ; code de l'urbanisme R. 425-18 (démolition en site inscrit).

## Critères de réussite

1. Le calque Patrimoine s'allume, montre monuments, périmètres, sites et SPR, et reste sous le PLUm.
2. Toucher un point dans un périmètre ou un secteur donne l'entrée, son nom et sa contrainte exacte.
3. Un point sans protection donne « Aucune protection patrimoniale ».
4. Un service en échec donne « Patrimoine injoignable » sans bloquer les autres rubriques.
5. Tests Node des modules purs verts ; suites existantes vertes.
6. Sur appareil : les trois boutons tiennent sur une ligne ; le calque et la lecture fonctionnent depuis le site publié.
