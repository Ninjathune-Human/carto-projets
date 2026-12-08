// Composition du .docx de la note d'enjeux à partir des blocs de planNote (app/note.js), avec la
// bibliothèque docx (MIT), chargée de jsDelivr à la première note. A4 portrait, aucune police imposée
// (celles du thème Word s'appliquent), titres en styles Titre 1 et Titre 2, vues sur la largeur utile,
// sommaire après la page de garde, pied de page numéroté. Le texte passe par la typographie française
// (app/typo.js) ; un lien « [libellé](adresse) » devient un lien cliquable, son adresse intacte.

import { LARGEUR_PAPIER_M } from "./note.js";
import { typographier, segmentsLiens } from "./typo.js";

export const URL_DOCX = "https://cdn.jsdelivr.net/npm/docx@9.16.2/+esm";

let chargement = null;
/** Module docx, importé une fois. */
export function chargerDocx() {
  chargement ??= import(URL_DOCX).catch((e) => { chargement = null; throw e; });
  return chargement;
}

// A4 en twips (1/1 440 de pouce), marges de 2 cm ; vues sur la largeur utile (17 cm, en pixels à 96 ppp),
// largeur dont dépendent les échelles imprimées sur les vues.
const PAGE = { width: 11906, height: 16838 };
const MARGE = 1134;
const LARGEUR_UTILE_PX = Math.round((LARGEUR_PAPIER_M / 0.0254) * 96);
const LOGO_MAX = [180, 90];

// Taille d'une image PNG (en-tête IHDR) ; null si ce n'en est pas une.
function taillePng(octets) {
  if (octets.length < 24 || octets[1] !== 0x50 || octets[2] !== 0x4e || octets[3] !== 0x47) return null;
  const v = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  return [v.getUint32(16), v.getUint32(20)];
}

// Octets d'une data URL base64 (logo de l'architecte).
function octetsDataUrl(url) {
  const m = /^data:image\/png;base64,(.+)$/.exec(url);
  if (!m) return null;
  const binaire = atob(m[1]);
  return Uint8Array.from(binaire, (c) => c.charCodeAt(0));
}

// Tableau des principales dispositions d'un règlement : largeur utile, colonne « Sujet » à 20 %, autres égales ;
// en-tête en gras sur fond gris clair, répété en haut de page ; filets fins gris ; texte à 10 pt. Une ligne
// peut se couper d'une page à l'autre : insécables, les longues cellules d'un règlement laissent des pages à moitié vides.
const LARGEUR_UTILE_TWIPS = PAGE.width - 2 * MARGE;
function tableau(b, { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, BorderStyle, ShadingType }) {
  const premiere = Math.round(LARGEUR_UTILE_TWIPS * 0.2);
  const autre = Math.floor((LARGEUR_UTILE_TWIPS - premiere) / (b.entetes.length - 1));
  const largeurs = b.entetes.map((_, i) => (i === 0 ? premiere : autre));
  const filet = { style: BorderStyle.SINGLE, size: 4, color: "B5B5B0" };
  const cellule = (t, i, entete) => new TableCell({
    width: { size: largeurs[i], type: WidthType.DXA },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    ...(entete ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: "EDEDEA" } } : {}),
    children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: typographier(t), size: 20, bold: entete })] })],
  });
  return new Table({
    width: { size: LARGEUR_UTILE_TWIPS, type: WidthType.DXA },
    columnWidths: largeurs,
    borders: { top: filet, bottom: filet, left: filet, right: filet, insideHorizontal: filet, insideVertical: filet },
    rows: [
      new TableRow({ tableHeader: true, children: b.entetes.map((t, i) => cellule(t, i, true)) }),
      ...b.lignes.map((l) => new TableRow({ children: l.map((t, i) => cellule(t, i, false)) })),
    ],
  });
}

// Règles d'une zone du PLUm : deux colonnes, le sujet (20 %, gras, fond gris clair) et la règle sur le reste de
// la largeur, un paragraphe par élément ; le lieu d'une spécificité locale (« À Cagnes-sur-Mer ») en gras au-dessus
// de ses éléments. Le titre de la zone est la première ligne du tableau, sur toute la largeur, répétée en haut de
// chaque page : au-dessus du tableau et lié à lui, il empêchait LibreOffice de couper les lignes en bas de page.
// Mêmes filets et même corps que le tableau des dispositions ; lignes sécables.
function regles(b, { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, BorderStyle, ShadingType }) {
  const sujet = Math.round(LARGEUR_UTILE_TWIPS * 0.2);
  const largeurs = [sujet, LARGEUR_UTILE_TWIPS - sujet];
  const filet = { style: BorderStyle.SINGLE, size: 4, color: "B5B5B0" };
  const ligne = (t, gras, avant = 0) => new Paragraph({ spacing: { before: avant, after: 50 }, children: [new TextRun({ text: typographier(t), size: 20, ...(gras ? { bold: true } : {}) })] });
  const cellule = (paragraphes, i) => new TableCell({
    width: { size: largeurs[i], type: WidthType.DXA },
    margins: { top: 70, bottom: 30, left: 100, right: 100 },
    ...(i === 0 ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: "EDEDEA" } } : {}),
    children: paragraphes,
  });
  return new Table({
    width: { size: LARGEUR_UTILE_TWIPS, type: WidthType.DXA },
    columnWidths: largeurs,
    borders: { top: filet, bottom: filet, left: filet, right: filet, insideHorizontal: filet, insideVertical: filet },
    rows: [
      new TableRow({ tableHeader: true, children: [new TableCell({
        columnSpan: 2, width: { size: LARGEUR_UTILE_TWIPS, type: WidthType.DXA }, margins: { top: 80, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: typographier(b.titre), size: 22, bold: true })] })],
      })] }),
      ...b.lignes.map((l) => new TableRow({ children: [
        cellule([ligne(l.sujet, true)], 0),
        cellule(l.parties.flatMap((p, k) => [...(p.lieu ? [ligne(`À ${p.lieu}`, true, k ? 80 : 0)] : []), ...p.items.map((t) => ligne(t, false))]), 1),
      ] })),
    ],
  });
}

/**
 * .docx de la note : `blocs` de planNote, `images` (cle → JPEG en Uint8Array, ou null : « Vue
 * indisponible »), `docx` (module de chargerDocx). Rend une promesse de Blob.
 */
export function composerDocx(blocs, images, docx) {
  const {
    Document, Paragraph, TextRun, ImageRun, PageBreak, HeadingLevel, AlignmentType, Packer, Table, TableRow, TableCell, WidthType, BorderStyle,
    ShadingType, TableOfContents, Footer, PageNumber, ExternalHyperlink,
  } = docx;
  const enfants = [];
  // Texte typographié, ses liens rendus cliquables.
  const morceaux = (t, run = {}) => segmentsLiens(t).map((m) => (m.lien
    ? new ExternalHyperlink({ link: m.lien, children: [new TextRun({ text: typographier(m.texte), style: "Hyperlink", ...run })] })
    : new TextRun({ text: typographier(m.texte), ...run })));
  const texte = (t, options = {}) => new Paragraph({ ...options, children: morceaux(t, options.run) });
  let pied = "";

  for (const b of blocs) {
    if (b.type === "garde") {
      pied = b.pied ?? "";
      enfants.push(new Paragraph({ text: typographier(b.titre), heading: HeadingLevel.TITLE, spacing: { before: 2400 } }));
      enfants.push(texte(b.nom, { run: { bold: true, size: 36 }, spacing: { after: 240 } }));
      if (b.client) enfants.push(texte(`Client : ${b.client}`));
      if (b.lieu) enfants.push(texte(b.lieu));
      enfants.push(texte(b.date, { spacing: { after: 2400 } }));
      const logo = b.logo ? octetsDataUrl(b.logo) : null;
      const taille = logo && taillePng(logo);
      if (taille) {
        const k = Math.min(LOGO_MAX[0] / taille[0], LOGO_MAX[1] / taille[1], 1);
        enfants.push(new Paragraph({
          children: [new ImageRun({ type: "png", data: logo, transformation: { width: Math.round(taille[0] * k), height: Math.round(taille[1] * k) } })],
          spacing: { after: 120 },
        }));
      }
      for (const ligne of b.architecte) enfants.push(texte(ligne));
    } else if (b.type === "saut") {
      enfants.push(new Paragraph({ children: [new PageBreak()] }));
    } else if (b.type === "sommaire") {
      enfants.push(texte("Sommaire", { run: { bold: true, size: 32 }, spacing: { after: 240 } }));
      enfants.push(new TableOfContents("Sommaire", { hyperlink: true, headingStyleRange: "1-1" }));
    } else if (b.type === "titre1") {
      enfants.push(new Paragraph({ text: typographier(b.texte), heading: HeadingLevel.HEADING_1, keepNext: true }));
    } else if (b.type === "titre2") {
      enfants.push(new Paragraph({ text: typographier(b.texte), heading: HeadingLevel.HEADING_2, keepNext: true }));
    } else if (b.type === "paragraphe") {
      enfants.push(texte(b.texte, { run: { bold: Boolean(b.fort) }, keepNext: Boolean(b.fort) }));
    } else if (b.type === "puces") {
      for (const item of b.items) enfants.push(new Paragraph({ children: morceaux(item), bullet: { level: 0 } }));
    } else if (b.type === "vue") {
      const image = images[b.cle];
      enfants.push(image
        ? new Paragraph({
          keepNext: true,
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ type: "jpg", data: image, transformation: { width: LARGEUR_UTILE_PX, height: Math.round(LARGEUR_UTILE_PX * 1000 / 1600) } })],
        })
        : texte("Vue indisponible", { keepNext: true, run: { italics: true } }));
    } else if (b.type === "legende") {
      enfants.push(new Paragraph({ text: typographier(b.texte), style: "Caption", spacing: { after: 240 } }));
    } else if (b.type === "tableau") {
      enfants.push(new Paragraph({ text: typographier(b.titre), style: "Caption", keepNext: true }));
      enfants.push(tableau(b, { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, BorderStyle, ShadingType }));
      enfants.push(new Paragraph({ text: "" }));
    } else if (b.type === "regles") {
      enfants.push(regles(b, { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, BorderStyle, ShadingType }));
      enfants.push(new Paragraph({ text: "" }));
    }
  }

  const document = new Document({
    creator: "carto-projets",
    title: "Note d'enjeux",
    features: { updateFields: true }, // sommaire et nombre de pages recalculés à l'ouverture
    styles: {
      // Polices du thème Word (corps et titres : Création > Polices les change) ; titres sobres, à l'encre du site.
      default: {
        document: { run: { font: { theme: "body" }, size: 22 }, paragraph: { spacing: { after: 120 } } },
        title: { run: { font: { theme: "headings" }, color: "1C1C1A", size: 52 } },
        heading1: { run: { font: { theme: "headings" }, color: "1C1C1A", size: 32, bold: true }, paragraph: { spacing: { before: 360, after: 120 } } },
        heading2: { run: { font: { theme: "headings" }, color: "1C1C1A", size: 26, bold: true }, paragraph: { spacing: { before: 240, after: 80 } } },
      },
      paragraphStyles: [
        { id: "Caption", name: "caption", basedOn: "Normal", next: "Normal", quickFormat: true, run: { italics: true, size: 18 } },
      ],
    },
    sections: [{
      // Pied de page « nom · date · page n / N », sauf sur la page de garde.
      properties: { page: { size: PAGE, margin: { top: MARGE, right: MARGE, bottom: MARGE, left: MARGE } }, titlePage: true },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ children: [`${typographier(pied)}${pied ? " · " : ""}page `, PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], size: 16 })],
          })],
        }),
      },
      children: enfants,
    }],
  });
  return Packer.toBlob(document);
}
