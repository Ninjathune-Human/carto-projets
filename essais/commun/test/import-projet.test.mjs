import test from "node:test";
import assert from "node:assert/strict";
import { messageErreur, estZip } from "../import-projet.js";

test("message_par_code_d_erreur", () => {
  assert.equal(messageErreur({ code: "aucun_dwg" }, "a.zip"), "a.zip : aucun dessin DWG dans le ZIP");
  assert.equal(
    messageErreur({ code: "plusieurs_maitres", candidats: ["B.dwg", "A.dwg"] }, "a.zip"),
    "a.zip : plusieurs dessins maîtres possibles, choisir dans la liste",
  );
  // Le message de refus de carto-wasm est affiché tel quel, sans nom de fichier.
  const refus = "Plan non géoréférencé : aucun système reconnu (Lambert 93, CC43, CC44, Lambert II étendu, Lambert III Sud ou carto).";
  assert.equal(messageErreur({ code: "non_georeference", message: refus }, "a.zip"), refus);
  assert.equal(messageErreur({ code: "non_georeference" }, "a.zip"), "Plan non géoréférencé");
  assert.equal(messageErreur({ code: "lecture", message: "DWG illisible" }, "a.zip"), "a.zip : lecture impossible (DWG illisible)");
  assert.equal(messageErreur({ code: "autre", x: 1 }, "a.zip"), 'a.zip : import impossible ({"code":"autre","x":1})');
});

test("zip_reconnu_a_l_extension_ou_au_type", () => {
  assert.ok(estZip({ name: "Projet.ZIP", type: "" }));
  assert.ok(estZip({ name: "projet", type: "application/zip" }));
  assert.ok(estZip({ name: "projet", type: "application/x-zip-compressed" }));
  assert.ok(!estZip({ name: "plan.lignes", type: "" }));
  assert.ok(!estZip({ name: "zip.png", type: "image/png" }));
});

// --- Pièges, délai et renouvellement du worker (R12) ---

import { mock } from "node:test";
import { readFileSync } from "node:fs";
import { creerImporteur, erreurMoteur, DELAI_IMPORT_MS } from "../import-projet.js";

const PIEGE = "Lecture impossible : un dessin du ZIP a interrompu le moteur.";
const DELAI = "Import trop long : abandon après 120 s.";

test("piege_et_delai_ont_leur_message", () => {
  assert.equal(messageErreur({ code: "piege", message: "unreachable" }, "a.zip"), PIEGE);
  assert.equal(messageErreur({ code: "delai" }, "a.zip"), DELAI);
  assert.equal(DELAI_IMPORT_MS, 120_000);
});

test("exception_du_moteur_json_ou_piege", () => {
  // Le JSON structuré de carto-wasm passe tel quel.
  assert.deepEqual(erreurMoteur('{"code":"aucun_dwg"}'), { code: "aucun_dwg" });
  assert.deepEqual(
    erreurMoteur('{"code":"lecture","message":"DWG illisible"}'),
    { code: "lecture", message: "DWG illisible" },
  );
  // Tout autre texte est un piège wasm (unreachable, RuntimeError…).
  for (const texte of ["unreachable", "unreachable executed", "RuntimeError: memory access out of bounds", "", "42", "null", '{"x":1}']) {
    assert.deepEqual(erreurMoteur(texte), { code: "piege", message: texte }, texte);
  }
});

/** Worker factice : garde les messages reçus et note sa terminaison. */
class FauxWorker {
  static crees = [];
  constructor() {
    this.termine = false;
    this.recus = [];
    FauxWorker.crees.push(this);
  }
  postMessage(m) {
    this.recus.push(m);
  }
  terminate() {
    this.termine = true;
  }
}

// Minuteries factices pour chaque import : le délai de 120 s ne retient jamais le processus.
test.afterEach(() => mock.timers.reset());

function banc() {
  mock.timers.enable({ apis: ["setTimeout"] });
  FauxWorker.crees = [];
  globalThis.Worker = FauxWorker;
  const messages = [];
  const scenes = [];
  const importer = creerImporteur({
    repere: "l93",
    message: (texte, alerte) => messages.push({ texte, alerte: !!alerte }),
    ouvrirScene: (scene, nom) => scenes.push({ scene, nom }),
    maitres: { hidden: true },
    listeMaitres: { replaceChildren() {} },
  });
  const fichier = { name: "a.zip", arrayBuffer: async () => new ArrayBuffer(8) };
  return { importer, fichier, messages, scenes, dernier: () => messages.at(-1) };
}

function scnDeTest() {
  const b = readFileSync(new URL("./deux_primitives.scn", import.meta.url));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
}

test("piege_termine_le_worker_et_le_suivant_est_neuf", async () => {
  const { importer, fichier, dernier } = banc();
  await importer(fichier);
  const w = FauxWorker.crees[0];
  w.onmessage({ data: { erreur: { code: "piege", message: "unreachable" } } });
  assert.ok(w.termine);
  assert.deepEqual(dernier(), { texte: PIEGE, alerte: true });
  await importer(fichier);
  assert.equal(FauxWorker.crees.length, 2);
  assert.ok(!FauxWorker.crees[1].termine);
});

test("erreur_structuree_termine_aussi_le_worker", async () => {
  const { importer, fichier, dernier } = banc();
  await importer(fichier);
  const w = FauxWorker.crees[0];
  w.onmessage({ data: { erreur: { code: "aucun_dwg" } } });
  assert.ok(w.termine);
  assert.deepEqual(dernier(), { texte: "a.zip : aucun dessin DWG dans le ZIP", alerte: true });
  await importer(fichier);
  assert.equal(FauxWorker.crees.length, 2);
});

test("onerror_et_onmessageerror_terminent_le_worker", async () => {
  const { importer, fichier, dernier } = banc();
  await importer(fichier);
  const w1 = FauxWorker.crees[0];
  w1.onerror({ message: "boum", preventDefault() {} });
  assert.ok(w1.termine);
  assert.deepEqual(dernier(), { texte: "Module d'import indisponible (boum)", alerte: true });
  await importer(fichier);
  const w2 = FauxWorker.crees[1];
  assert.ok(w2, "un worker neuf après onerror");
  w2.onmessageerror({});
  assert.ok(w2.termine);
  assert.deepEqual(dernier(), { texte: "a.zip : réponse du module d'import illisible", alerte: true });
  await importer(fichier);
  assert.equal(FauxWorker.crees.length, 3);
});

test("delai_de_120_s_termine_le_worker", async () => {
  const { importer, fichier, messages, dernier } = banc();
  await importer(fichier);
  const w = FauxWorker.crees[0];
  mock.timers.tick(DELAI_IMPORT_MS - 1);
  assert.ok(!w.termine);
  const avant = messages.length;
  mock.timers.tick(1);
  assert.ok(w.termine);
  assert.equal(messages.length, avant + 1);
  assert.deepEqual(dernier(), { texte: DELAI, alerte: true });
  // Une réponse tardive du worker abandonné est ignorée.
  w.onmessage({ data: { erreur: { code: "aucun_dwg" } } });
  assert.equal(messages.length, avant + 1);
  await importer(fichier);
  assert.equal(FauxWorker.crees.length, 2);
});

test("succes_garde_le_worker_et_annule_le_delai", async () => {
  const { importer, fichier, messages, scenes } = banc();
  await importer(fichier);
  const w = FauxWorker.crees[0];
  w.onmessage({ data: { scn: scnDeTest() } });
  assert.equal(scenes.length, 1);
  const avant = messages.length;
  mock.timers.tick(DELAI_IMPORT_MS);
  assert.ok(!w.termine);
  assert.equal(messages.length, avant);
  await importer(fichier);
  assert.equal(FauxWorker.crees.length, 1);
});

// --- Octets SCN et fin d'import (file d'import) ---

/** Banc avec rappel fin et ouvrirScene qui garde ses quatre arguments. */
function bancFin({ ouvrir } = {}) {
  mock.timers.reset();
  mock.timers.enable({ apis: ["setTimeout"] });
  FauxWorker.crees = [];
  globalThis.Worker = FauxWorker;
  const fins = [];
  const messages = [];
  const ouvertures = [];
  const liste = { enfants: [], replaceChildren(...e) { this.enfants = e; } };
  globalThis.document = {
    createElement: () => ({ clics: [], fils: [], append(...e) { this.fils.push(...e); }, addEventListener(t, f) { this.clics.push(f); } }),
  };
  const importer = creerImporteur({
    repere: "l93",
    message: (texte, alerte) => messages.push({ texte, alerte: !!alerte }),
    ouvrirScene: (...a) => { ouvertures.push(a); ouvrir?.(...a); },
    maitres: { hidden: true },
    listeMaitres: liste,
    fin: r => fins.push(r),
  });
  const fichier = nom => ({ name: nom, arrayBuffer: async () => new ArrayBuffer(8) });
  return { importer, fichier, fins, messages, ouvertures, liste };
}

test("octets_scn_transmis", async () => {
  const { importer, fichier, ouvertures } = bancFin();
  await importer(fichier("a.zip"));
  const scn = scnDeTest();
  FauxWorker.crees[0].onmessage({ data: { scn } });
  assert.equal(ouvertures.length, 1);
  assert.equal(ouvertures[0][1], "a.zip");
  assert.equal(typeof ouvertures[0][2], "number");
  assert.equal(ouvertures[0][3], scn, "quatrième argument : l'ArrayBuffer reçu");
});

test("fin_appele_une_fois_par_fichier", async () => {
  const { importer, fichier, fins } = bancFin();
  await importer(fichier("a.zip"));
  const w = FauxWorker.crees[0];
  w.onmessage({ data: { scn: scnDeTest() } });
  assert.deepEqual(fins, [{ statut: "ok" }]);
  // Rien ne le rappelle : délai, réponse tardive.
  mock.timers.tick(DELAI_IMPORT_MS);
  w.onmessage({ data: { scn: scnDeTest() } });
  assert.equal(fins.length, 1);
});

test("fin_erreur_pour_chaque_cause", async () => {
  // erreur du worker
  let b = bancFin();
  await b.importer(b.fichier("a.zip"));
  FauxWorker.crees[0].onmessage({ data: { erreur: { code: "aucun_dwg" } } });
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  // scène illisible
  b = bancFin();
  await b.importer(b.fichier("a.zip"));
  FauxWorker.crees[0].onmessage({ data: { scn: new ArrayBuffer(4) } });
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  assert.ok(b.messages.at(-1).alerte);
  // ouvrirScene qui lève
  b = bancFin({ ouvrir: () => { throw new Error("x"); } });
  await b.importer(b.fichier("a.zip"));
  FauxWorker.crees[0].onmessage({ data: { scn: scnDeTest() } });
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  // onerror, onmessageerror, délai
  b = bancFin();
  await b.importer(b.fichier("a.zip"));
  FauxWorker.crees[0].onerror({ message: "boum", preventDefault() {} });
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  b = bancFin();
  await b.importer(b.fichier("a.zip"));
  FauxWorker.crees[0].onmessageerror({});
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  b = bancFin();
  await b.importer(b.fichier("a.zip"));
  mock.timers.tick(DELAI_IMPORT_MS);
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
  // lecture du fichier impossible
  b = bancFin();
  await b.importer({ name: "a.zip", arrayBuffer: async () => { throw new Error("lu"); } });
  assert.deepEqual(b.fins, [{ statut: "erreur" }]);
});

test("fin_abandon_quand_un_import_plus_recent_remplace", async () => {
  const { importer, fichier, fins } = bancFin();
  await importer(fichier("a.zip"));
  assert.deepEqual(fins, []);
  await importer(fichier("b.zip"));
  assert.deepEqual(fins, [{ statut: "abandon" }]);
  // Réponse tardive du premier worker : ignorée, pas de second fin.
  FauxWorker.crees[0].onmessage({ data: { scn: scnDeTest() } });
  assert.equal(fins.length, 1);
  FauxWorker.crees[1].onmessage({ data: { scn: scnDeTest() } });
  assert.deepEqual(fins, [{ statut: "abandon" }, { statut: "ok" }]);
});

test("plusieurs_maitres_attend_le_reimport_choisi", async () => {
  const { importer, fichier, fins, liste } = bancFin();
  await importer(fichier("a.zip"));
  FauxWorker.crees[0].onmessage({ data: { erreur: { code: "plusieurs_maitres", candidats: ["B.dwg", "A.dwg"] } } });
  assert.deepEqual(fins, [], "pas de fin pendant le choix");
  assert.equal(liste.enfants.length, 2);
  // Un clic réimporte le même fichier : même fichier, pas d'abandon.
  liste.enfants[0].fils[0].clics[0]();
  await new Promise(r => setImmediate(r));
  assert.deepEqual(fins, []);
  assert.equal(FauxWorker.crees.length, 2);
  FauxWorker.crees[1].onmessage({ data: { scn: scnDeTest() } });
  assert.deepEqual(fins, [{ statut: "ok" }]);
});

test("plusieurs_maitres_puis_nouvel_import_abandonne", async () => {
  const { importer, fichier, fins } = bancFin();
  await importer(fichier("a.zip"));
  FauxWorker.crees[0].onmessage({ data: { erreur: { code: "plusieurs_maitres", candidats: ["A.dwg"] } } });
  await importer(fichier("b.zip"));
  assert.deepEqual(fins, [{ statut: "abandon" }]);
});

test("sans_fin_le_comportement_est_inchange", async () => {
  const b = banc();
  await b.importer(b.fichier);
  FauxWorker.crees[0].onmessage({ data: { scn: scnDeTest() } });
  assert.equal(b.scenes.length, 1);
});
