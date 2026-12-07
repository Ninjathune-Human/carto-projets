import test from "node:test";
import assert from "node:assert/strict";
import { typographier, segmentsLiens, lienNote, hote } from "../typo.js";

const I = " ";

test("typographie_francaise", () => {
  assert.equal(typographier("L'emprise de l'étude"), "L’emprise de l’étude");
  assert.equal(typographier("Zone B6 : aléa nul ; constructible ?"), `Zone B6${I}: aléa nul${I}; constructible${I}?`);
  assert.equal(typographier("la prescription « Périmètre de l'OIN » du PLUm"), `la prescription «${I}Périmètre de l’OIN${I}» du PLUm`);
  assert.equal(typographier("à 500 m, 1 km, 50 %, 745 m², 1,6 m/s² et 3 800 m³/s"), `à 500${I}m, 1${I}km, 50${I}%, 745${I}m², 1,6${I}m/s² et 3${I}800${I}m³/s`);
  assert.equal(typographier("n° 930020162 (art. 1.1.2)"), `n°${I}930020162 (art.${I}1.1.2)`);
  assert.equal(typographier("le 5 mars 2020 et 2 sinistres"), "le 5 mars 2020 et 2 sinistres", "un mot n'est pas une unité");
  assert.equal(typographier("échelle 1:10 000"), `échelle 1:10${I}000`, "pas d'espace ajoutée devant un deux-points collé");
  assert.equal(typographier(""), "");
});

test("liens_de_la_note", () => {
  assert.equal(hote("https://www.alpes-maritimes.gouv.fr/contenu/Reglement.pdf"), "alpes-maritimes.gouv.fr");
  assert.equal(hote("pas une adresse"), "pas une adresse");
  assert.equal(lienNote("nice.fr", "https://www2.nice.fr/a b/PAC (modif 1)/é.pdf"), "[nice.fr](https://www2.nice.fr/a%20b/PAC%20%28modif%201%29/%C3%A9.pdf)");
  assert.equal(lienNote("x", "https://exemple.fr/plu-m%C3%A9tropolitain"), "[x](https://exemple.fr/plu-m%C3%A9tropolitain)", "adresse déjà encodée : inchangée");
  // Échappements que decodeURI garde (%2F, %23…) ou qu'il refuse (%E9, Latin-1) : jamais encodés deux fois.
  assert.equal(lienNote("x", "https://ex.fr/a%2Fb%23c?d=1%26e"), "[x](https://ex.fr/a%2Fb%23c?d=1%26e)");
  assert.equal(lienNote("x", "https://ex.fr/%E9t%E9 2026"), "[x](https://ex.fr/%E9t%E9%202026)");
  assert.equal(lienNote("x", "https://ex.fr/50% de remise"), "[x](https://ex.fr/50%25%20de%20remise)", "un « % » isolé est encodé");
  assert.deepEqual(segmentsLiens("Règlement : [a.fr](https://a.fr/x%20y). Fiche : [b.fr](https://b.fr/z) ; fin"), [
    { texte: "Règlement : " }, { texte: "a.fr", lien: "https://a.fr/x%20y" }, { texte: ". Fiche : " },
    { texte: "b.fr", lien: "https://b.fr/z" }, { texte: " ; fin" },
  ]);
  assert.deepEqual(segmentsLiens("sans lien"), [{ texte: "sans lien" }]);
  assert.deepEqual(segmentsLiens(""), []);
});
