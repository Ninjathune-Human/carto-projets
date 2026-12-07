import test from "node:test";
import assert from "node:assert/strict";
import { composerDocx } from "../note-docx.js";

// Module docx factice : chaque classe garde son nom et ses arguments, les énumérations rendent leur clé,
// Packer.toBlob rend le document pour l'examiner. La vraie bibliothèque est chargée de jsDelivr dans l'appli.
const ENUMS = new Set(["HeadingLevel", "AlignmentType", "WidthType", "BorderStyle", "ShadingType", "PageNumber"]);
const docx = new Proxy({}, {
  get(_, nom) {
    if (nom === "Packer") return { toBlob: async (document) => document };
    if (ENUMS.has(nom)) return new Proxy({}, { get: (__, cle) => `${nom}.${String(cle)}` });
    return class { constructor(...args) { this.classe = nom; this.args = args; } };
  },
});

// Tous les objets construits sous `racine`, à plat.
function construits(racine) {
  const vus = [];
  const voir = (v) => {
    if (Array.isArray(v)) v.forEach(voir);
    else if (v && typeof v === "object") { if (v.classe) vus.push(v); Object.values(v.classe ? v.args : v).forEach(voir); }
  };
  voir(racine);
  return vus;
}
const de = (liste, classe) => liste.filter((o) => o.classe === classe);
const textes = (racine) => de(construits(racine), "TextRun").map((r) => (typeof r.args[0] === "string" ? r.args[0] : r.args[0].text)).filter((t) => typeof t === "string");
const I = " ";

const BLOCS = [
  { type: "garde", titre: "Note d'enjeux", nom: "Villa d'essai", client: "", lieu: "Nice", date: "7 décembre 2026", architecte: [], logo: "", pied: "Villa d'essai · 7 décembre 2026" },
  { type: "saut" }, { type: "sommaire" }, { type: "saut" },
  { type: "titre1", texte: "1 – Urbanisme" },
  { type: "paragraphe", texte: "Règlement de l'étude : [a.fr](https://a.fr/l'x%20y). Le règlement fait seul foi." },
  { type: "puces", items: ["Zone B6 : fiche : [b.fr](https://b.fr/z) ;", "Arbres espacés de 5 m."] },
  { type: "vue", cle: "plum" }, { type: "legende", texte: "PLUm – Métropole Nice Côte d'Azur" },
  { type: "tableau", titre: "Dispositions de la zone B6", entetes: ["Sujet", "Zone B6"], lignes: [["Cote d'implantation", "Terrain naturel + 1 m (art. 1)"]] },
];

test("docx_sommaire_et_pied_de_page", async () => {
  const document = await composerDocx(BLOCS, { plum: null }, docx);
  const options = document.args[0];
  assert.equal(options.features.updateFields, true, "champs (sommaire, pages) mis à jour à l'ouverture");
  const section = options.sections[0];
  const sommaire = de(construits(section.children), "TableOfContents");
  assert.equal(sommaire.length, 1);
  assert.deepEqual(sommaire[0].args[1], { hyperlink: true, headingStyleRange: "1-1" });
  assert.ok(section.children.findIndex((c) => c.classe === "TableOfContents") < section.children.findIndex((c) => c.args?.[0]?.text === "1 – Urbanisme"));
  // Pied de page : nom, date, page n / N ; absent de la page de garde.
  assert.equal(section.properties.titlePage, true);
  assert.equal(section.footers.first, undefined);
  const pied = de(construits(section.footers.default), "TextRun")[0].args[0].children;
  assert.deepEqual(pied, [`Villa d’essai · 7 décembre 2026 · page `, "PageNumber.CURRENT", " / ", "PageNumber.TOTAL_PAGES"]);
});

test("docx_liens_et_typographie", async () => {
  const document = await composerDocx(BLOCS, { plum: null }, docx);
  const enfants = document.args[0].sections[0].children;
  const liens = de(construits(enfants), "ExternalHyperlink");
  assert.deepEqual(liens.map((l) => l.args[0].link), ["https://a.fr/l'x%20y", "https://b.fr/z"], "cibles intactes : ni apostrophe ni espace changée");
  assert.deepEqual(liens.map((l) => textes(l)), [["a.fr"], ["b.fr"]]);
  const t = textes(enfants);
  assert.ok(t.includes(`Règlement de l’étude${I}: `), t.join("|"));
  assert.ok(t.includes(". Le règlement fait seul foi."));
  assert.ok(t.includes(`Zone B6${I}: fiche${I}: `));
  assert.ok(t.includes(`Arbres espacés de 5${I}m.`));
  assert.ok(t.includes("Cote d’implantation") && t.includes(`Terrain naturel + 1${I}m (art.${I}1)`), "cellules de tableau");
  assert.ok(t.includes("Vue indisponible"));
  const paragraphes = de(construits(enfants), "Paragraph").map((p) => p.args[0]);
  assert.ok(paragraphes.some((p) => p.text === "Note d’enjeux"), "titre de la page de garde");
  assert.ok(paragraphes.some((p) => p.text === "PLUm – Métropole Nice Côte d’Azur" && p.style === "Caption"));
  assert.ok(!t.some((x) => x.includes("'")) && !paragraphes.some((p) => typeof p.text === "string" && p.text.includes("'")), "aucune apostrophe droite dans le texte");
});

// Tableau des dispositions : l'en-tête se répète en haut de page, et une ligne peut se couper d'une page à
// l'autre (les cellules d'un règlement de PLUm sont longues : insécables, elles laissent des pages à moitié vides).
test("docx_tableau_lignes_secables", async () => {
  const document = await composerDocx(BLOCS, { plum: null }, docx);
  const lignes = de(construits(document.args[0].sections[0].children), "TableRow").map((r) => r.args[0]);
  assert.equal(lignes.length, 2);
  assert.equal(lignes[0].tableHeader, true);
  assert.ok(lignes.every((l) => !l.cantSplit), "aucune ligne insécable");
});
