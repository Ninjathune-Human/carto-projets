// Typographie française et liens du texte de la note d'enjeux. Module pur : planNote (app/note.js) écrit
// un lien « [libellé](adresse) » avec lienNote, la composition (app/note-docx.js) découpe le texte avec
// segmentsLiens et applique typographier au texte visible, jamais aux adresses.

const INSECABLE = " "; // celle que Word pose lui-même en français
const UNITES = "m²|m³|m/s²|km|cm|mm|m|ha|dB|%|s";

/** Apostrophe typographique et espaces insécables : ponctuation haute, guillemets, nombres, unités, « n° », « art. ». */
export function typographier(texte) {
  return texte
    .replace(/'/g, "’")
    .replace(/ ([;:!?»])/g, `${INSECABLE}$1`)
    .replace(/« /g, `«${INSECABLE}`)
    .replace(/(\d) (\d{3})(?!\d)/g, `$1${INSECABLE}$2`)
    .replace(new RegExp(`(\\d) (${UNITES})(?![\\p{L}\\d])`, "gu"), `$1${INSECABLE}$2`)
    .replace(/\b(n°|art\.) /g, `$1${INSECABLE}`);
}

/** Hôte d'une adresse, sans « www. » ; l'adresse elle-même si elle est illisible. */
export function hote(adresse) {
  try { return new URL(adresse).hostname.replace(/^www\./, ""); } catch { return adresse; }
}

/** Lien de la note : « [libellé](adresse) », adresse encodée (espaces, accents, parenthèses) une seule fois. */
export function lienNote(libelle, adresse) {
  let claire = adresse;
  try { claire = decodeURI(adresse); } catch { /* adresse mal encodée : prise telle quelle */ }
  // Un échappement déjà présent (%2F, que decodeURI garde, ou %E9, qu'il refuse) n'est pas encodé de nouveau.
  const encodee = encodeURI(claire).replace(/%25(?=[0-9A-Fa-f]{2})/g, "%").replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `[${libelle.replace(/[[\]]/g, "")}](${encodee})`;
}

/** Texte découpé en segments { texte } et { texte, lien } aux liens « [libellé](adresse) ». */
export function segmentsLiens(texte) {
  const segments = [];
  let fin = 0;
  for (const m of texte.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
    if (m.index > fin) segments.push({ texte: texte.slice(fin, m.index) });
    segments.push({ texte: m[1], lien: m[2] });
    fin = m.index + m[0].length;
  }
  if (fin < texte.length) segments.push({ texte: texte.slice(fin) });
  return segments;
}
