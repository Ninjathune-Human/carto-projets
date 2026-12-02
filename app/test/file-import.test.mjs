import test from "node:test";
import assert from "node:assert/strict";
import { creerFile } from "../file-import.js";

const VIDE = "Le navigateur n'a transmis aucun fichier. Déposez le ZIP eTransmit depuis l'Explorateur ou l'app Fichiers, ou utilisez le bouton.";

const rien = () => new Promise(r => setImmediate(r));
const zip = nom => ({ name: nom, type: "application/zip" });
const pdf = nom => ({ name: nom, type: "application/pdf", slice: () => ({ arrayBuffer: async () => new Uint8Array([0x25, 0x50]).buffer }) });

/** Importeur factice : chaque appel reste en attente jusqu'à ce que le test le termine. */
function banc() {
  const appels = [];
  const messages = [];
  const importer = f => new Promise(resolve => appels.push({ f, finir: r => resolve(r ?? { statut: "ok" }) }));
  const file = creerFile({ importer, message: (texte, alerte) => messages.push({ texte, alerte: !!alerte }) });
  return { file, appels, messages, textes: () => messages.map(m => m.texte) };
}

test("un_seul_import_a_la_fois", async () => {
  const { file, appels } = banc();
  file.ajouter([zip("a.zip"), zip("b.zip"), zip("c.zip")]);
  await rien();
  assert.deepEqual(appels.map(a => a.f.name), ["a.zip"]);
  appels[0].finir();
  await rien();
  assert.deepEqual(appels.map(a => a.f.name), ["a.zip", "b.zip"]);
  appels[1].finir({ statut: "erreur" });
  await rien();
  assert.deepEqual(appels.map(a => a.f.name), ["a.zip", "b.zip", "c.zip"]);
});

test("messages_d_avancement", async () => {
  const { file, appels, textes } = banc();
  file.ajouter([zip("a.zip"), zip("b.zip"), zip("c.zip")]);
  await rien();
  assert.deepEqual(textes(), ["Import 1 sur 3 : a.zip"]);
  appels[0].finir();
  await rien();
  assert.deepEqual(textes(), ["Import 1 sur 3 : a.zip", "Import 2 sur 3 : b.zip"]);
});

test("pas_de_message_d_avancement_pour_un_seul_fichier", async () => {
  const { file, appels, messages } = banc();
  file.ajouter([zip("a.zip")]);
  await rien();
  appels[0].finir();
  await rien();
  assert.deepEqual(messages, []);
});

test("ajout_pendant_une_file", async () => {
  const { file, appels, textes } = banc();
  file.ajouter([zip("a.zip"), zip("b.zip")]);
  await rien();
  file.ajouter([zip("c.zip")]);
  await rien();
  assert.equal(appels.length, 1, "pas de second import en parallèle");
  appels[0].finir();
  await rien();
  appels[1].finir();
  await rien();
  assert.deepEqual(appels.map(a => a.f.name), ["a.zip", "b.zip", "c.zip"]);
  assert.deepEqual(textes(), ["Import 1 sur 2 : a.zip", "Import 2 sur 3 : b.zip", "Import 3 sur 3 : c.zip"]);
  appels[2].finir();
  await rien();
  // File vide : un nouveau lot repart de 1.
  file.ajouter([zip("d.zip")]);
  await rien();
  assert.equal(appels.length, 4);
  assert.equal(textes().length, 3);
});

test("pas_un_zip", async () => {
  const { file, appels, messages } = banc();
  file.ajouter([pdf("plan.pdf"), zip("b.zip")]);
  await rien();
  assert.deepEqual(messages[0], { texte: "plan.pdf n'est pas un ZIP eTransmit d'AutoCAD.", alerte: true });
  assert.deepEqual(appels.map(a => a.f.name), ["b.zip"]);
});

test("zip_sans_extension_reconnu_a_la_signature", async () => {
  const { file, appels } = banc();
  file.ajouter([{ name: "projet", type: "", slice: () => ({ arrayBuffer: async () => new Uint8Array([0x50, 0x4b]).buffer }) }]);
  await rien();
  assert.deepEqual(appels.map(a => a.f.name), ["projet"]);
});

test("depot_vide", () => {
  const { file, messages } = banc();
  file.ajouter([]);
  assert.deepEqual(messages, [{ texte: VIDE, alerte: true }]);
});

test("un_importer_qui_echoue_ne_bloque_pas_la_file", async () => {
  const messages = [];
  const vus = [];
  const file = creerFile({
    importer: f => { vus.push(f.name); return f.name === "a.zip" ? Promise.reject(new Error("boum")) : Promise.resolve({ statut: "ok" }); },
    message: t => messages.push(t),
  });
  file.ajouter([zip("a.zip"), zip("b.zip")]);
  await rien();
  assert.deepEqual(vus, ["a.zip", "b.zip"]);
});
