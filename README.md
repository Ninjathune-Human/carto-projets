![carto-projets](banniere.svg)

# carto-projets

[Français](#français) · [English](#english) · <https://ninjathune-human.github.io/carto-projets/>

## Français

Déposez vos projets AutoCAD sur la carte de la Métropole Nice Côte d'Azur, touchez un point, et voyez ce qui s'y applique : PLUm, cadastre, patrimoine, servitudes, risques et bruit, milieux naturels.

**Principes**

- Un ZIP eTransmit déposé sur la carte est lu dans le navigateur par un moteur Rust compilé en WebAssembly. Le dessin maître et ses xréfs sont placés en Lambert 93 ; le système du plan est reconnu seul (Lambert 93, CC43, CC44, Lambert II étendu, Lambert III).
- Trente-deux cartes thématiques en cinq groupes, tirées des services de la Métropole, du Géoportail de l'urbanisme, de Géorisques et de l'inventaire national du patrimoine naturel.
- Une adresse, une référence cadastrale ou la position de l'appareil mènent au site. Toucher la carte remplit une fiche : zone et règlement du PLUm, parcelle, et pour chaque carte allumée, ou pour toutes, les contraintes avec leur source.
- Études : une emprise dessinée ou faite de parcelles cadastrales, gardée dans le navigateur et échangée en fichier `.etude.json`, lue sur toutes les cartes et résumée par enjeu, puis remise au client en note d'enjeux Word, vues comprises.
- Rien à installer, ni compte ni clé : pages statiques sur GitHub Pages, projets gardés dans le navigateur.

Détails, outils et tests : [docs/guide.md](docs/guide.md).

**Licences**

- Code : aucune licence publiée à ce jour (tous droits réservés).
- Dépendances : docx (MIT, chargée à la demande) ; acadrust (MPL-2.0) ; lyon, i_overlay, proj4rs, serde, wasm-bindgen (MIT ou Apache-2.0) ; zip (MIT) ; ArcGIS Maps SDK for JavaScript, sous les conditions d'Esri. libredwg-web (GPL-3.0) ne sert qu'au banc d'essais et n'est jamais livré.
- Données : chaque carte garde la licence de son producteur (IGN, Métropole Nice Côte d'Azur, Géoportail de l'urbanisme, Géorisques, PatriNat : OFB et MNHN), cité sur la carte. Recherche d'adresse : géocodage de la Géoplateforme (IGN). Grille NTF vers RGF93 de l'IGN : Licence Ouverte Etalab 2.0.

## English

Drop your AutoCAD projects onto the map of the Métropole Nice Côte d'Azur, tap a point, and see what applies there: local plan (PLUm), land registry, heritage, easements, risks and noise, natural areas.

**How it works**

- An eTransmit ZIP dropped on the map is read in the browser by a Rust engine compiled to WebAssembly. The master drawing and its xrefs are placed in Lambert 93; the drawing's coordinate system is detected automatically (Lambert 93, CC43, CC44, extended Lambert II, Lambert III).
- Thirty-two thematic maps in five groups, sourced from the services of the Métropole, the French urban planning portal (Géoportail de l'urbanisme), Géorisques and the national natural heritage inventory.
- An address, a parcel reference or the device's position leads to the site. Tapping the map fills a card: PLUm zone and rules, land parcel, and for each map turned on, or for all of them, the constraints with their source.
- Studies: a footprint drawn or made of land parcels, kept in the browser and exchanged as an `.etude.json` file, read on every map, summarised by issue, and delivered to the client as a Word constraints memo with map views.
- Nothing to install, no account, no key: static pages on GitHub Pages, projects kept in the browser.

Details, tools and tests (in French): [docs/guide.md](docs/guide.md).

**Licences**

- Code: no licence published yet (all rights reserved).
- Dependencies: docx (MIT, loaded on demand); acadrust (MPL-2.0); lyon, i_overlay, proj4rs, serde, wasm-bindgen (MIT or Apache-2.0); zip (MIT); ArcGIS Maps SDK for JavaScript, under Esri's terms. libredwg-web (GPL-3.0) is used only by the test bench and never shipped.
- Data: each map keeps its producer's licence (IGN, Métropole Nice Côte d'Azur, Géoportail de l'urbanisme, Géorisques, PatriNat: OFB and MNHN), credited on the map. Address search: Géoplateforme geocoding (IGN). IGN's NTF to RGF93 grid: Licence Ouverte Etalab 2.0.
