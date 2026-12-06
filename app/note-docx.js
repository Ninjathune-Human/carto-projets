// Composition du .docx de la note d'enjeux à partir des blocs de planNote (app/note.js), avec la
// bibliothèque docx (MIT), chargée de jsDelivr à la première note. A4 portrait, aucune police imposée
// (celles du thème Word s'appliquent), titres en styles Titre 1 et Titre 2, vues sur la largeur utile.

import { LARGEUR_PAPIER_M } from "./note.js";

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

/**
 * .docx de la note : `blocs` de planNote, `images` (cle → JPEG en Uint8Array, ou null : « Vue
 * indisponible »), `docx` (module de chargerDocx). Rend une promesse de Blob.
 */
export function composerDocx(blocs, images, docx) {
  const { Document, Paragraph, TextRun, ImageRun, PageBreak, HeadingLevel, AlignmentType, Packer } = docx;
  const enfants = [];
  const texte = (t, options = {}) => new Paragraph({ ...options, children: [new TextRun({ text: t, ...(options.run ?? {}) })] });

  for (const b of blocs) {
    if (b.type === "garde") {
      enfants.push(new Paragraph({ text: b.titre, heading: HeadingLevel.TITLE, spacing: { before: 2400 } }));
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
    } else if (b.type === "titre1") {
      enfants.push(new Paragraph({ text: b.texte, heading: HeadingLevel.HEADING_1, keepNext: true }));
    } else if (b.type === "titre2") {
      enfants.push(new Paragraph({ text: b.texte, heading: HeadingLevel.HEADING_2, keepNext: true }));
    } else if (b.type === "paragraphe") {
      enfants.push(texte(b.texte, { run: { bold: Boolean(b.fort) }, keepNext: Boolean(b.fort) }));
    } else if (b.type === "puces") {
      for (const item of b.items) enfants.push(new Paragraph({ text: item, bullet: { level: 0 } }));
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
      enfants.push(new Paragraph({ text: b.texte, style: "Caption", spacing: { after: 240 } }));
    }
  }

  const document = new Document({
    creator: "carto-projets",
    title: "Note d'enjeux",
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
      properties: { page: { size: PAGE, margin: { top: MARGE, right: MARGE, bottom: MARGE, left: MARGE } } },
      children: enfants,
    }],
  });
  return Packer.toBlob(document);
}
