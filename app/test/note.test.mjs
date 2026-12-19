import test from "node:test";
import assert from "node:assert/strict";
import { echelleVue, echelleSituation, echelleEcran, barreEchelle, resolutionEchelle, vuesNote, planNote, nomFichierNote, texteParcelles, orientation, texteDistance, texteElement, MAX_PARCELLES_NOTE } from "../note.js";
import { syntheseEnjeux } from "../enjeux.js";
import { lirePlum } from "../lecture.js";
import { CALQUES } from "../calques.js";
import { nouvelleEtude } from "../etude.js";
import { MENTION_PARCELLES_PLUM } from "../parcelles-plum.js";

test("echelles", () => {
  // Échelles sur le papier : la vue de 1 600 px est imprimée sur 17 cm.
  assert.equal(resolutionEchelle(1000), 1000 * 0.17 / 1600, "m par pixel de l'image à 1:1 000 sur le papier");
  assert.ok(Math.abs(echelleEcran(1000) - (1000 * 0.17 / 1600) * 96 / 0.0254) < 1e-9, "échelle de la carte cachée à 96 ppp");
  assert.equal(echelleVue([0, 0, 40, 20], [1600, 1000]), 500, "1:500 au moins");
  assert.equal(echelleVue([0, 0, 100, 60], [1600, 1000]), 1000);
  assert.equal(echelleVue([0, 0, 400, 100], [1600, 1000]), 5000);
  assert.equal(echelleVue([0, 0, 1000, 1000], [1600, 1000]), 20000);
  assert.equal(echelleSituation(1000), 25000);
  assert.equal(echelleSituation(10000), 50000);
  assert.deepEqual(barreEchelle(resolutionEchelle(1000), 300), { metres: 20, px: 20 / resolutionEchelle(1000), libelle: "20 m" });
  assert.equal(barreEchelle(resolutionEchelle(50000), 300).libelle, "1 km");
});

// Lecture d'essai : PLUm, ZNIEFF proche seule, PPR inondation et sismicité relevés ; captages injoignables.
function resultatEssai() {
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  resultat.plum = { zones: [{ code: "UEl", libelle: "Zone urbaine", url: "https://exemple.fr/UEl.pdf" }], prescriptions: [prescription(53, "Périmètre de mixité sociale")] };
  resultat.cadastre = { parcelles: [{ ident: "a", section: "LA", numero: 51, commune: "06088", contenance: 745, anneaux: [] }] };
  resultat.znieff = { elements: [{ type: "znieff2", numero: "930020162", nom: "Le Var", detail: "", proche: true }] };
  resultat.ppri = { elements: [{ type: "ppri-bleue", numero: "", nom: "B6", detail: "" }, { type: "ppri-bleue", numero: "", nom: "B5", detail: "" }] };
  resultat.sismicite = { elements: [{ type: "sismicite-4", numero: "", nom: "", detail: "" }] };
  resultat.captages = { erreur: true };
  return resultat;
}

test("vues_note", () => {
  const vues = vuesNote(syntheseEnjeux(resultatEssai()));
  assert.deepEqual(vues.map((v) => [v.cle, v.fond, v.calque]), [
    ["situation", "aerien", null], ["emprise", "plan", null],
    ["plum", "plan", "plum"], ["znieff", "plan", "znieff"], ["ppri", "plan", "ppri"], ["sismicite", "plan", "sismicite"],
  ]);
  assert.equal(vues[0].legende, "Situation – IGN");
  assert.equal(vues.find((v) => v.cle === "znieff").legende, "ZNIEFF – PatriNat (OFB, MNHN)");
  assert.equal(vues.find((v) => v.cle === "znieff").proches, true, "élément seulement proche : vue élargie");
  assert.equal(vues.find((v) => v.cle === "ppri").proches, false);
  // Prescription du PLUm rangée dans un autre enjeu : une seule vue du PLUm, en urbanisme.
  const reparti = resultatEssai();
  reparti.plum.prescriptions = [{ couche: 74, nom: "Espaces Boisés Classés", code: "", details: [], date: null }];
  assert.deepEqual(vuesNote(syntheseEnjeux(reparti)).map((v) => v.cle), ["situation", "emprise", "plum", "znieff", "ppri", "sismicite"]);
  reparti.znieff = { elements: [] };
  assert.deepEqual(vuesNote(syntheseEnjeux(reparti)).map((v) => v.cle), ["situation", "emprise", "plum", "ppri", "sismicite"], "biodiversité relevée par le seul PLUm : pas de vue");
});

const texte = (b) => b.texte ?? (b.items ?? []).join(" | ");
// Prescription du PLUm telle que lirePlum la rend.
const prescription = (couche, nom, o = {}) => ({ couche, nom, code: "", details: [], date: null, ...o });

test("plan_note", () => {
  const etude = {
    ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }),
    nom: "Villa Martin", client: "", adresse: "12 avenue du Ray", communes: [{ code: "06088", nom: "Nice" }],
    mode: "parcelles", emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]],
    parcelles: [{ ident: "a", section: "LA", numero: 51, commune: "06088", contenance: 745, anneaux: [] }, { ident: "b", section: "LA", numero: 52, commune: "06088", contenance: 747, anneaux: [] }],
  };
  const reglages = { nom: "A. Dupont", agence: "Atelier Dupont", adresse: "", telephone: "", courriel: "", logo: "" };
  const synthese = syntheseEnjeux(resultatEssai());
  const blocs = planNote({ etude, reglages, synthese, cadastre: resultatEssai().cadastre, date: new Date(2026, 11, 6) });

  const garde = blocs[0];
  assert.equal(garde.type, "garde");
  assert.deepEqual([garde.titre, garde.nom, garde.lieu, garde.date], ["Note d'enjeux", "Villa Martin", "12 avenue du Ray, Nice", "6 décembre 2026"]);
  assert.deepEqual(garde.architecte, ["A. Dupont", "Atelier Dupont"]);

  const titres1 = blocs.filter((b) => b.type === "titre1").map((b) => b.texte);
  assert.deepEqual(titres1, ["Synthèse", "Contexte", "1 – Urbanisme", "2 – Biodiversité et milieux naturels", "3 – Risque inondation",
    "4 – Risque sismique", "5 – Nappe et perméabilité", "6 – Sols et fondations", "7 – Mobilité et logistique",
    "8 – Énergie", "9 – Réseaux", "10 – Végétalisation", "11 – Mémoire du site", "Sources et réserves"]);
  assert.deepEqual(blocs.slice(1, 4).map((b) => b.type), ["saut", "sommaire", "saut"], "sommaire après la page de garde");
  assert.equal(garde.pied, "Villa Martin · 6 décembre 2026");
  assert.ok(blocs.some((b) => b.type === "titre2" && b.texte === "3.2 Dispositions à prendre en compte en phase projet et en phase travaux"));

  // Synthèse : enjeux relevés en puces, cartes sans contrainte et injoignables à part.
  const synth = blocs.slice(blocs.findIndex((b) => b.texte === "Synthèse"), blocs.findIndex((b) => b.texte === "Contexte"));
  assert.deepEqual(synth.find((b) => b.type === "puces").items, [
    "Urbanisme : zone UEl du PLUm ; « Périmètre de mixité sociale ».",
    "Biodiversité et milieux naturels : ZNIEFF de type 2, Le Var (à moins de 1 km).",
    "Risque inondation : zone bleue du PPR inondation, B6 et B5.",
    "Risque sismique : zone de sismicité 4 (moyenne).",
  ], "une ligne par enjeu, avec ses faits");
  assert.ok(synth.some((b) => /font l'objet des sections 5 à 11, à compléter\.$/.test(b.texte ?? "")));
  assert.ok(synth.some((b) => b.type === "paragraphe" && /^Sans contrainte relevée : .*Monuments historiques/.test(b.texte)));
  assert.ok(synth.some((b) => b.type === "paragraphe" && /injoignables.*Captages d'eau/.test(b.texte)));
  assert.ok(synth.some((b) => b.type === "paragraphe" && /Sans contrainte relevée : .*Gaz[,.]/.test(b.texte) && !/donnée disponible/.test(b.texte)),
    "site entièrement à Nice : une carte limitée à Nice dit « rien » sans réserve de couverture");

  // Contexte : client et programme à compléter, parcelles, contenance, deux vues légendées.
  const ctx = blocs.slice(blocs.findIndex((b) => b.texte === "Contexte"), blocs.findIndex((b) => b.texte === "1 – Urbanisme"));
  const ctxTexte = ctx.map(texte).join("\n");
  assert.match(ctxTexte, /Client : à compléter/);
  assert.match(ctxTexte, /Programme : à compléter/);
  assert.match(ctxTexte, /^Parcelles : Nice, section LA n° 51 \(745 m²\), 52 \(747 m²\)\.$/m);
  assert.match(ctxTexte, /Contenance cadastrale totale : 1\s492 m²/u);
  assert.deepEqual(ctx.filter((b) => b.type === "vue").map((b) => b.cle), ["situation", "emprise"]);
  assert.equal(ctx[ctx.findIndex((b) => b.cle === "situation") + 1].type, "legende");

  // Inondation : vue, faits sans les textes de contrainte, dispositions distinctes et ponctuées.
  const inond = blocs.slice(blocs.findIndex((b) => b.texte === "3 – Risque inondation"), blocs.findIndex((b) => b.texte === "4 – Risque sismique"));
  assert.ok(inond.some((b) => b.type === "vue" && b.cle === "ppri"));
  assert.equal(inond[2].texte, "Les cartes relèvent : zone bleue du PPR inondation, B6 et B5.", "constat en tête de n.1");
  const faits = inond.find((b) => b.type === "puces");
  assert.match(faits.items.join("|"), /B6.*\|.*B5/);
  const dispositions = inond.filter((b) => b.type === "puces").at(-1).items;
  assert.equal(dispositions.length, 1, "même contrainte pour B6 et B5 : une seule puce");
  assert.match(dispositions[0], /\.$/);
  assert.ok(!faits.items.some((f) => f.includes(dispositions[0].slice(0, 30))), "pas de répétition entre n.1 et n.2");
  assert.match(inond.map(texte).join("\n"), /Submersion marine : rien à signaler/);
  assert.match(inond.map(texte).join("\n"), /^Donnée indicative, à confirmer auprès du gestionnaire de la servitude\.$/m, "une réserve n'est pas présentée comme un document de référence");

  // Urbanisme : zone, règlement, prescription ; dispositions terminées par « ; » sauf la dernière.
  const urba = blocs.slice(blocs.findIndex((b) => b.texte === "1 – Urbanisme"), blocs.findIndex((b) => b.texte === "2 – Biodiversité et milieux naturels"));
  const dispUrba = urba.filter((b) => b.type === "puces").at(-1).items;
  assert.ok(dispUrba.length >= 2);
  assert.ok(dispUrba.slice(0, -1).every((d) => d.endsWith(";")) && dispUrba.at(-1).endsWith("."));
  assert.match(urba.map(texte).join("\n"), /https:\/\/exemple\.fr\/UEl\.pdf/);

  // Proche : signalé dans les faits.
  assert.match(blocs.map(texte).join("\n"), /ZNIEFF de type 2 n°\s930020162, Le Var \(à moins de 1 km\)/u);

  // Fin : enjeux à compléter (sans carte) et mention datée.
  const fin = blocs.slice(blocs.findIndex((b) => b.texte === "5 – Nappe et perméabilité"));
  assert.deepEqual(fin.slice(1, 6).map((b) => [b.type, texte(b)]), [
    ["titre2", "5.1 Étude réglementaire"],
    ["paragraphe", "Enjeu non couvert par les cartes consultées. Pièces à rassembler :"],
    ["puces", "Études géotechniques et suivis piézométriques ; | Niveaux de la nappe (m NGF) et perméabilité des sols."],
    ["titre2", "5.2 Dispositions à prendre en compte en phase projet et en phase travaux"],
    ["paragraphe", "À compléter."],
  ]);
  assert.match(fin.map(texte).join("\n"), /consultées le 6 décembre 2026/);
});

test("plan_note_sans_parcelles", () => {
  const etude = { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), programme: "Dix logements.", emprise: [[[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]]] };
  const blocs = planNote({ etude, reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
    synthese: syntheseEnjeux({ ...resultatEssai(), cadastre: { erreur: true } }), cadastre: { erreur: true }, date: new Date(2026, 11, 6) });
  const ctx = blocs.map(texte).join("\n");
  assert.match(ctx, /Sans contrainte relevée : .*Gaz \(donnée disponible à Nice seulement\)/, "communes inconnues : la réserve de couverture reste");
  assert.match(ctx, /Parcelles : à compléter/);
  assert.match(ctx, /Surface de l'emprise : 400 m²/);
  assert.match(ctx, /Programme : Dix logements\.$/m, "pas de double point");
  assert.deepEqual(blocs[0].architecte, []);
  assert.equal(blocs[0].lieu, "");
});

test("nom_fichier_note", () => {
  assert.equal(nomFichierNote({ nom: "Villa : Martin" }, new Date(2026, 11, 6)), "Note d'enjeux – Villa - Martin – 2026-12-06.docx");
  assert.equal(nomFichierNote({ nom: " " }, new Date(2026, 0, 5)), "Note d'enjeux – Étude – 2026-01-05.docx");
});

// Règlements (lot 4a) : fiche d'essai injectée ; B6 et R1 du document ESSAI ont une fiche, B de AUTRE et B5
// sans document gardent le texte actuel.
const FICHE_NOTE = {
  id: "ESSAI", nom: "Plan de prévention des risques d'inondation d'essai", nomCourt: "PPRi d'essai",
  approbation: "approuvé le 1er janvier 2020", lien: "https://exemple.fr/ppri.pdf",
  sujets: ["Nouveaux projets interdits", "Cote d'implantation"],
  familles: {
    R: { libelle: "zones R0 à R3", dispositions: { "Nouveaux projets interdits": "Toute construction nouvelle (art. 1)" } },
    B: { libelle: "zones B1 à B6", dispositions: { "Nouveaux projets interdits": "Les sous-sols (art. 2)" } },
  },
  zones: {
    R1: { famille: "R", sens: "aléa fort, inconstructible", dispositions: { "Cote d'implantation": "Cote de référence + 0,50 m (art. 1)" }, obligations: ["Aucune construction nouvelle ne sera admise (art. 1)"] },
    B6: {
      famille: "B", sens: "aléa modéré, constructible sous conditions", dispositions: { "Cote d'implantation": "Cote de référence + 0,30 m (art. 4)" },
      obligations: ["Le premier plancher sera calé au-dessus de la cote d'implantation (art. 4)"],
    },
    NR: { famille: null, sens: "zone non réglementée", dispositions: {}, obligations: [] },
  },
};
const reglement = (id) => (id === "ESSAI" ? FICHE_NOTE : null);
const section = (blocs, debut, fin) => blocs.slice(blocs.findIndex((b) => b.texte === debut), blocs.findIndex((b) => b.texte === fin));
const entreesPpri = (elements) => {
  const resultat = resultatEssai();
  resultat.ppri = { elements };
  return {
    etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] },
    reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
    synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 6), reglement,
  };
};
const zonePpri = (type, nom, ppr) => ({ type, numero: "", nom, detail: "", ...(ppr === undefined ? {} : { ppr }) });

test("plan_note_reglements", () => {
  const blocs = planNote(entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("ppri-rouge", "R1", "ESSAI"),
    zonePpri("ppri-bleue", "B", "AUTRE"), zonePpri("ppri-bleue", "B5")]));
  const inond = section(blocs, "3 – Risque inondation", "4 – Risque sismique");
  const textes = inond.map(texte).join("\n");
  assert.match(textes, /^Plan de prévention des risques d'inondation d'essai, approuvé le 1er janvier 2020\. Règlement : \[exemple\.fr\]\(https:\/\/exemple\.fr\/ppri\.pdf\)\. Le règlement fait seul foi\.$/m);
  assert.match(textes, /Zone B6 : aléa modéré, constructible sous conditions/);
  const tableaux = inond.filter((b) => b.type === "tableau");
  assert.deepEqual(tableaux.map((b) => b.entetes.length), [3, 3]);
  assert.deepEqual(tableaux.map((b) => b.entetes.at(-1)), ["Dispositions particulières (zone B6)", "Dispositions particulières (zone R1)"]);
  assert.match(tableaux[0].titre, /^Principales dispositions réglementaires de la zone B6 du PPRi d'essai$/);
  assert.match(textes, /Zone bleue du PPR inondation, B5/, "B5 sans document : texte actuel");
  assert.match(textes, /Zone bleue du PPR inondation, B\b/, "document sans fiche : texte actuel");
  const n2 = inond.filter((b) => b.type === "puces").at(-1).items;
  assert.ok(n2.some((t) => /calé.*\(art\. 4\)( ;|\.)$/.test(t)), "obligations de la fiche en n.2");
  assert.ok(n2.some((t) => /^Le projet respectera le règlement du plan applicable à sa zone/.test(t)), "disposition générale des zones sans fiche");
  assert.equal(new Set(n2).size, n2.length);
  // Ordre : en-tête du document, puis sens, puis tableaux.
  const i = (pred) => inond.findIndex(pred);
  assert.ok(i((b) => /^Plan de prévention/.test(b.texte ?? "")) < i((b) => b.type === "puces" && /Zone B6 :/.test(texte(b))));
  assert.ok(i((b) => b.type === "puces" && /Zone B6 :/.test(texte(b))) < i((b) => b.type === "tableau"));
});

test("plan_note_reglement_sans_disposition", () => {
  const inond = section(planNote(entreesPpri([zonePpri("ppri", "NR", "ESSAI")])), "3 – Risque inondation", "4 – Risque sismique");
  assert.ok(!inond.some((b) => b.type === "tableau"));
  assert.match(inond.map(texte).join("\n"), /Zone NR : zone non réglementée/);
  assert.ok(inond.some((b) => b.type === "paragraphe" && b.texte === "Pas de disposition particulière relevée."));
  assert.ok(!inond.some((b) => b.type === "puces" && !b.items.length), "pas de liste vide");
});

// Obligations propres à une zone : préfixées « Zone X : » quand plusieurs zones du document sont touchées ;
// obligations communes à toutes les zones touchées : une fois, sans préfixe.
test("plan_note_obligations_par_zone", () => {
  const fiche = structuredClone(FICHE_NOTE);
  fiche.zones.R1.obligations.push("Les réseaux seront mis hors d'eau (art. 9)");
  fiche.zones.B6.obligations.push("Les réseaux seront mis hors d'eau (art. 9)");
  const blocs = planNote({ ...entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("ppri-rouge", "R1", "ESSAI")]), reglement: (id) => (id === "ESSAI" ? fiche : null) });
  const n2 = section(blocs, "3 – Risque inondation", "4 – Risque sismique").filter((b) => b.type === "puces").at(-1).items;
  assert.ok(n2.some((t) => /^Zone B6 : le premier plancher sera calé/.test(t)), n2.join("\n"));
  assert.ok(n2.some((t) => /^Zone R1 : aucune construction nouvelle/.test(t)), n2.join("\n"));
  assert.equal(n2.filter((t) => /réseaux seront mis hors d'eau/.test(t)).length, 1);
  assert.ok(n2.some((t) => /^Les réseaux seront mis hors d'eau/.test(t)));
  const seul = planNote(entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI")]));
  const n2seul = section(seul, "3 – Risque inondation", "4 – Risque sismique").filter((b) => b.type === "puces").at(-1).items;
  assert.ok(n2seul.some((t) => /^Le premier plancher sera calé/.test(t)), "une seule zone : pas de préfixe");
});

test("plan_note_obligations_partagees", () => {
  const fiche = structuredClone(FICHE_NOTE);
  fiche.zones.R1.obligations.push("Les réseaux seront mis hors d'eau (art. 9)");
  fiche.zones.B6.obligations.push("Les réseaux seront mis hors d'eau (art. 9)");
  const blocs = planNote({ ...entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("ppri-rouge", "R1", "ESSAI"), zonePpri("ppri-blanche", "NR", "ESSAI")]), reglement: (id) => (id === "ESSAI" ? fiche : null) });
  const n2 = section(blocs, "3 – Risque inondation", "4 – Risque sismique").filter((b) => b.type === "puces").at(-1).items;
  assert.equal(n2.filter((t) => /réseaux seront mis hors d'eau/.test(t)).length, 1, n2.join("\n"));
  assert.ok(n2.some((t) => /^Zones B6 et R1 : les réseaux seront mis hors d'eau/.test(t)), n2.join("\n"));
});

// Les adresses écrites dans la note sont lisibles : « plu-métropolitain », pas « plu-m%C3%A9tropolitain ».
test("plan_note_adresses_lisibles", () => {
  const resultat = resultatEssai();
  resultat.plum.zones[0].url = "https://exemple.fr/plu-m%C3%A9tropolitain/UEl.pdf";
  resultat.znieff.elements[0].url = "https://exemple.fr/esp%C3%A8ces%20prot%C3%A9g%C3%A9es";
  resultat.ppri = { elements: [{ type: "pac-digues-var", numero: "", nom: "B", detail: "", ppr: "NI_IN_2023" }] };
  const blocs = planNote({
    etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] },
    reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
    synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 6),
  });
  const tout = blocs.map(texte).join("\n");
  // Liens « [hôte](adresse encodée) » : le texte visible est l'hôte, la cible est une adresse valide.
  assert.match(tout, /\[exemple\.fr\]\(https:\/\/exemple\.fr\/plu-m%C3%A9tropolitain\/UEl\.pdf\)/);
  assert.match(tout, /fiche : \[exemple\.fr\]\(https:\/\/exemple\.fr\/esp%C3%A8ces%20prot%C3%A9g%C3%A9es\)/);
  assert.match(tout, /Cahier de recommandations : \[www2\.nice\.fr\]\(https:\/\/www2\.nice\.fr\/[^)\s]*PAC%20d%C3%A9bordement%20VAR%20CAP%203000[^)\s]*\)/, "lien du porter-à-connaissance (vraie fiche)");
  assert.doesNotMatch(tout.replace(/\]\([^)]*\)/g, "]"), /%[0-9A-F]{2}|https?:/i, "ni caractère encodé ni adresse dans le texte visible");
});

test("plan_note_aerien_a_verifier", () => {
  const resultat = resultatEssai();
  resultat.peb = { elements: [{ type: "peb-d", numero: "", nom: "", detail: "" }] };
  const plan = () => planNote({ etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [[[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]]] },
    reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
    synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 6) }).map(texte).join("\n");
  let tout = plan();
  assert.match(tout, /\| Servitudes : aérien à vérifier\. \| Pollutions et nuisances : zone D du plan d'exposition au bruit\./, "enjeu sans contrainte relevée : à vérifier");
  assert.doesNotMatch(tout, /Sans contrainte relevée : [^\n]*Aérien/);
  assert.doesNotMatch(tout, /À vérifier : Aérien\./, "la ligne de l'enjeu le dit déjà");
  assert.match(tout, /\nCartes de l'enjeu\. Aérien : aucune servitude dans la donnée de la Métropole/, "pas d'« autres » sans carte relevée");
  assert.match(tout, /La hauteur des constructions et des grues sera vérifiée auprès de la DGAC au regard du plan de servitudes aéronautiques de l'aéroport Nice Côte d'Azur/);
  // Radioélectricité injoignable : l'enjeu reste détaillé, avec sa disposition.
  resultat.radio = { erreur: true };
  tout = plan();
  assert.match(tout, /Servitudes : aérien à vérifier\./);
  assert.match(tout, /La hauteur des constructions et des grues sera vérifiée auprès de la DGAC/);
  assert.ok(!vuesNote(syntheseEnjeux(resultat)).some((v) => v.cle === "aerien"), "pas de vue d'une carte vide");
});

// Lot B : rédaction. Faits nettoyés, liens, regroupements, réserves.
const entreesNote = (resultat, etude = {}) => ({
  etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-06T10:00:00.000Z" }), emprise: [[[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]]], ...etude },
  reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
  synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 6), reglement,
});

test("plan_note_faits_nettoyes", () => {
  const resultat = resultatEssai();
  resultat.radio = { elements: [{ type: "pt1", numero: "", nom: "rte de Grenoble décret du 08 octobre 2008", detail: "Zone de garde et de 500m" }] };
  resultat.continuite = { elements: [{ type: "reservoir-coeur", numero: "", nom: "Vallée du Var", detail: "Milieu dominant : aquatique", proche: true }] };
  const tout = planNote(entreesNote(resultat)).map(texte).join("\n");
  assert.match(tout, /\(PT1\), rte de Grenoble décret du 8 octobre 2008 \(Zone de garde et de 500 m\)/);
  assert.match(tout, /Vallée du Var \(à moins de 1 km ; Milieu dominant : aquatique\)/, "une seule parenthèse");
});

test("plan_note_plum_regroupe", () => {
  const resultat = resultatEssai();
  const u = "https://exemple.fr/plu";
  resultat.plum = {
    zones: [{ code: "UEl", libelle: "Zone UE : équipements d'intérêt collectif et services publics", url: u }, { code: "UPa", libelle: "Zone UP : zones de projets", url: u }],
    prescriptions: [prescription(19, "Marge de recul en bordure de voie"), prescription(53, "Périmètre de mixité sociale")],
  };
  let urba = section(planNote(entreesNote(resultat)), "1 – Urbanisme", "2 – Biodiversité et milieux naturels");
  let tout = urba.map(texte).join("\n");
  assert.match(tout, /Zone UEl \(équipements d'intérêt collectif et services publics\)( \||$)/m, "libellé sans « Zone UE : », sans lien répété");
  assert.equal(tout.split(u).length - 1, 1, "lien du règlement écrit une fois");
  assert.match(tout, /^Référence : Plan local d'urbanisme métropolitain.*\(\[exemple\.fr\]\(https:\/\/exemple\.fr\/plu\)\)\.$/m);
  assert.deepEqual(urba.filter((b) => b.type === "puces").at(-1).items, [
    "Le projet devra respecter le règlement des zones UEl et UPa du PLUm ;",
    "Le projet devra prendre en compte les prescriptions du PLUm relevées au 1.1.",
  ]);
  // Adresses distinctes : chacune auprès de sa zone ; une seule prescription : nommée.
  resultat.plum.zones[1].url = "https://exemple.fr/autre";
  resultat.plum.prescriptions = [prescription(19, "Marge de recul en bordure de voie")];
  urba = section(planNote(entreesNote(resultat)), "1 – Urbanisme", "2 – Biodiversité et milieux naturels");
  tout = urba.map(texte).join("\n");
  assert.match(tout, /Zone UPa \(zones de projets\) ; règlement : \[exemple\.fr\]\(https:\/\/exemple\.fr\/autre\)/);
  assert.match(tout, /Le projet devra prendre en compte la prescription « Marge de recul en bordure de voie » du PLUm\./);
});

test("plan_note_dispositions_au_futur", () => {
  const resultat = resultatEssai();
  resultat.captages = { elements: [{ type: "captage-rapproche", numero: "", nom: "Captage des Prairies", detail: "" }, { type: "captage-eloigne", numero: "", nom: "Captage des Prairies", detail: "" }] };
  resultat.peb = { elements: [{ type: "peb-d", numero: "", nom: "", detail: "Lden 50-56 dB" }] };
  const blocs = planNote(entreesNote(resultat));
  const eau = blocs.slice(blocs.findIndex((b) => /– Ressource en eau$/.test(b.texte ?? "")));
  assert.deepEqual(eau.filter((b) => b.type === "puces")[1].items, [
    "Les travaux, activités, dépôts et constructions respecteront les interdictions et les prescriptions de l'arrêté de DUP du captage, selon le périmètre de protection concerné.",
  ], "rapproché et éloigné : une seule disposition");
  const tout = blocs.map(texte).join("\n");
  assert.match(tout, /Les constructions recevront une isolation acoustique renforcée \(C\. urb\., art\. L\. 112-12\)\./);
  assert.match(tout, /Zone D du plan d'exposition au bruit \(Lden 50-56 dB\)/);
  assert.doesNotMatch(tout, /Constructions admises, avec isolation/, "le texte court de la fiche ne sert plus de disposition");
});

test("plan_note_reserves", () => {
  // Carte dont tous les éléments ont une fiche de règlement : pas de réserve ; sinon « Donnée indicative ».
  const avecFiche = section(planNote(entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI")])), "3 – Risque inondation", "4 – Risque sismique").map(texte).join("\n");
  assert.doesNotMatch(avecFiche, /Donnée indicative|Réserve/);
  const mixte = section(planNote(entreesPpri([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("ppri-bleue", "B5")])), "3 – Risque inondation", "4 – Risque sismique").map(texte).join("\n");
  assert.match(mixte, /^Donnée indicative, à confirmer auprès du gestionnaire de la servitude\.$/m);
  const resultat = resultatEssai();
  resultat.natura2000 = { elements: [{ type: "zps", numero: "FR9312025", nom: "Basse Vallée du Var", detail: "" }] };
  resultat.peb = { elements: [{ type: "peb-d", numero: "", nom: "", detail: "" }] };
  const tout = planNote(entreesNote(resultat)).map(texte).join("\n");
  assert.match(tout, /^Donnée indicative : périmètres du MNHN, à confirmer auprès de la DDTM des Alpes-Maritimes ; /m);
  assert.match(tout, /^Réserve : PEB approuvé le 25 octobre 2019/m, "une réserve qui n'est pas « indicatif » garde son libellé");
  assert.doesNotMatch(tout, /Indicatif/);
});

test("texte_parcelles", () => {
  const nice = [{ code: "06088", nom: "Nice" }];
  const p = (section, numero, contenance, commune = "06088") => ({ section, numero, contenance, commune });
  const coupees = [22, 19, 51, 43, 41, 42, 20, 44, 40, 48, 47, 50, 46, 52].map((n) => p("OV", n, 100));
  assert.equal(texteParcelles(coupees, nice, false), "Nice, section OV n° 19, 20, 22, 40 à 44, 46 à 48, 50 à 52");
  assert.equal(texteParcelles([p("LA", 52, 747), p("LA", 51, 745), p("AB", "0007", 12, "06027")], nice, true),
    "section AB n° 0007 (12 m²) ; Nice, section LA n° 51 (745 m²), 52 (747 m²)", "commune inconnue de l'étude : section seule");
  assert.equal(texteParcelles([p("OV", 19, 1), p("OB", 445, 1), p("OB", 222, 1), p("AB", 7, 1, "06027")], [...nice, { code: "06027", nom: "Cagnes-sur-Mer" }], false),
    "Cagnes-sur-Mer, section AB n° 7 ; Nice, section OB n° 222, 445 ; section OV n° 19", "la commune n'est écrite qu'une fois");
  assert.equal(texteParcelles([], nice, true), "");
  // Emprise dessinée : parcelles « touchées », sans contenance.
  const resultat = resultatEssai();
  resultat.cadastre = { parcelles: coupees };
  const ctx = planNote(entreesNote(resultat, { communes: nice })).map(texte).join("\n");
  assert.match(ctx, /^Parcelles touchées par l'emprise : Nice, section OV n° 19, 20, 22, 40 à 44, 46 à 48, 50 à 52\.$/m);
});

// Deux documents de règlement dans un enjeu : une liste d'obligations par document, sous son nom.
test("plan_note_dispositions_par_document", () => {
  const pac = { ...structuredClone(FICHE_NOTE), id: "PAC", nomCourt: "porter-à-connaissance d'essai",
    zones: { B: { famille: null, sens: "zone inondable", dispositions: {}, obligations: ["Aucune construction nouvelle ne sera réalisée (cahier, II.1)"] } } };
  const entrees = (elements) => ({ ...entreesPpri(elements), reglement: (id) => (id === "ESSAI" ? FICHE_NOTE : id === "PAC" ? pac : null) });
  const blocs = planNote(entrees([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("pac-digues-var", "B", "PAC"), zonePpri("ppri-bleue", "B5")]));
  const synth = blocs.find((b) => b.type === "puces").items;
  assert.equal(synth[2], "Risque inondation : zone B6 du PPRi d'essai ; zone B du porter-à-connaissance d'essai ; zone bleue du PPR inondation, B5.");
  const inond = section(blocs, "3 – Risque inondation", "4 – Risque sismique");
  const n2 = inond.slice(inond.findIndex((b) => /^3\.2 /.test(b.texte ?? "")) + 1).map((b) => [b.type, b.fort ?? false, texte(b)]);
  assert.deepEqual(n2, [
    ["paragraphe", true, "PPRi d'essai :"],
    ["puces", false, "Le premier plancher sera calé au-dessus de la cote d'implantation (art. 4)."],
    ["paragraphe", true, "Porter-à-connaissance d'essai :"],
    ["puces", false, "Aucune construction nouvelle ne sera réalisée (cahier, II.1)."],
    ["paragraphe", true, "Autres dispositions :"],
    ["puces", false, "Le projet respectera le règlement du plan applicable à sa zone ; le zonage détaillé figure dans le document du PPR."],
  ]);
  // Un seul document : une liste, sans intertitre.
  const seul = section(planNote(entrees([zonePpri("ppri-bleue", "B6", "ESSAI"), zonePpri("ppri-bleue", "B5")])), "3 – Risque inondation", "4 – Risque sismique");
  assert.ok(!seul.some((b) => b.fort && /d'essai :$/.test(b.texte)));
  assert.equal(seul.filter((b) => b.type === "puces").at(-1).items.length, 2);
});

// Lot C : mesures. Emprise d'essai de 20 m de côté (400 m²) ; les aires viennent de la lecture mesurée.
test("orientation_et_distance", () => {
  assert.deepEqual([[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [-100, 3]].map(orientation),
    ["au nord", "au nord-est", "à l'est", "au sud-est", "au sud", "au sud-ouest", "à l'ouest", "au nord-ouest", "à l'ouest"]);
  assert.deepEqual([3, 42, 123, 996, 1240].map(texteDistance), ["à moins de 10 m", "à 40 m", "à 120 m", "à 1 km", "à 1,2 km"]);
});

test("plan_note_parts_de_l_emprise", () => {
  const resultat = resultatEssai();
  resultat.plum = { zones: [{ code: "UEk", libelle: "Zone UE : équipements", url: null, aire: 2 }, { code: "UEl", libelle: "Zone UE : équipements", url: null, aire: 300 },
    { code: "UPa", libelle: "Zone UP : zones de projets", url: null, aire: 100 }], prescriptions: [prescription(1, "Périmètre de l'OIN")] };
  resultat.ppri = { elements: [{ ...zonePpri("ppri-rouge", "R1", "ESSAI"), aire: 2, distance: 0 }, { ...zonePpri("ppri-bleue", "B6", "ESSAI"), aire: 396, distance: 0 }] };
  resultat.peb = { elements: [{ type: "peb-d", numero: "", nom: "", detail: "Lden 50-56 dB", aire: 20, distance: 0 }] };
  resultat.znieff = { elements: [{ type: "znieff2", numero: "930020162", nom: "Le Var", detail: "", proche: true, aire: 0, distance: 123, vers: [-100, 3] }] };
  resultat.gaz = { elements: [{ type: "canalisation-gaz", numero: "", nom: "", detail: "", aire: undefined, distance: 0 }, { type: "zone-gaz", numero: "", nom: "", detail: "", aire: 1, distance: 0 }] };
  resultat.radio = { elements: [{ type: "pt1", numero: "", nom: "rte de Grenoble", detail: "Zone de garde et de 500m", aire: 1, distance: 0 },
    { type: "pt1", numero: "", nom: "rte de Grenoble", detail: "Zone de garde et de 1500m", aire: 400, distance: 0 }] };
  const p = (numero, prise, contenance) => ({ section: "OV", numero, commune: "06088", contenance, prise });
  resultat.cadastre = { parcelles: [p(51, 300, 900), p(20, 0.5, 80), p(47, 95, 98), p(19, 2, 500)] };
  const blocs = planNote(entreesNote(resultat, { communes: [{ code: "06088", nom: "Nice" }] }));
  const tout = blocs.map(texte).join("\n");
  // Synthèse : zones classées par part, zones en limite à part, distance des éléments proches. La part d'une
  // zone n'est écrite que sous 10 % de l'emprise : au-delà, elle n'apprend rien.
  const synth = blocs.find((b) => b.type === "puces").items;
  assert.equal(synth[0], "Urbanisme : zones UEl et UPa du PLUm ; zone UEk en limite ; « Périmètre de l'OIN ».");
  assert.equal(synth[1], "Biodiversité et milieux naturels : ZNIEFF de type 2, Le Var (à 120 m).");
  assert.equal(synth[2], "Risque inondation : zone B6 du PPRi d'essai ; zone R1 en limite.");
  // Faits : part de l'emprise, « en limite » sous 1 %, distance et direction d'un élément proche.
  assert.match(tout, /Zone UEl \(équipements\) \| Zone UPa \(zones de projets\) \| Zone UEk \(équipements\), en limite de l'emprise \|/);
  assert.match(tout, /Le projet devra respecter le règlement des zones UEl, UPa et UEk du PLUm/);
  assert.match(tout, /Zone B6 : aléa modéré, constructible sous conditions \| Zone R1 \(en limite de l'emprise\) : aléa fort, inconstructible/);
  assert.match(tout, /Zone D du plan d'exposition au bruit \(Lden 50-56 dB\), 5 % de l'emprise/, "part après la parenthèse du détail");
  assert.match(tout, /Zone tampon d'une canalisation de gaz \(I3\), en limite de l'emprise/, "pas de double parenthèse");
  // Même libellé et même nom, l'un en limite, l'autre non : une seule mention en synthèse, sans « en limite ».
  assert.equal(synth.find((t) => /^Servitudes/.test(t)), "Servitudes : protection radioélectrique contre les perturbations (PT1), rte de Grenoble ; canalisation de gaz (I3) ; zone tampon d'une canalisation de gaz (I3), en limite ; aérien à vérifier.");
  assert.match(tout, /ZNIEFF de type 2 n°\s930020162, Le Var \(à 120 m à l'ouest\)/u);
  assert.match(tout, /Canalisation de gaz \(I3\)( \||$)/m, "élément linéaire : pas de part");
  // La zone en limite garde ses obligations, après celles des autres.
  const inond = section(blocs, "3 – Risque inondation", "4 – Risque sismique");
  assert.deepEqual(inond.filter((b) => b.type === "tableau").map((b) => b.entetes.at(-1)), ["Dispositions particulières (zone B6)", "Dispositions particulières (zone R1)"]);
  assert.deepEqual(inond.filter((b) => b.type === "puces").at(-1).items.map((t) => t.slice(0, 9)), ["Zone B6 :", "Zone R1 :"]);
  // Parcelles d'une emprise dessinée : surface prise, parcelles en limite à part.
  assert.match(tout, /^Parcelles de l'emprise : Nice, section OV n° 47 \(98 m²\), 51 \(300 m² sur 900 m²\)\.$/m,
    "parcelle prise en entier (à 5 % près, écart entre géométrie et cadastre) : sa contenance seule");
  assert.match(tout, /^Parcelles en limite de l'emprise : Nice, section OV n° 19, 20\.$/m);
  assert.match(tout, /Les parts de l'emprise sont calculées sur les géométries des données consultées ; est dit « en limite » ce qui en couvre moins de 1 %, à vérifier sur le plan du document\./);
  // Direction illisible (point le plus proche confondu avec le centre) : la distance seule.
  assert.equal(texteElement({ type: "znieff2", numero: "", nom: "Le Var", detail: "", proche: true, distance: 123, vers: [0, 0] }), "ZNIEFF de type 2, Le Var (à 120 m)");
  // Sans mesure : la note d'avant, sans part ni phrase sur les parts.
  const sans = planNote(entreesNote(resultatEssai())).map(texte).join("\n");
  assert.doesNotMatch(sans, /de l'emprise \||en limite|parts de l'emprise/);
});

test("plan_note_altitude", () => {
  const resultat = resultatEssai();
  const avec = planNote({ ...entreesNote(resultat), altitude: { min: 6.27, max: 7 } });
  const tout = avec.map(texte).join("\n");
  assert.match(tout, /^Altitude du terrain : 6,3 à 7,0 m NGF \(IGN, RGE ALTI ; au centre et sur le contour de l'emprise\)\.$/m);
  const inond = section(avec, "3 – Risque inondation", "4 – Risque sismique").map(texte).join("\n");
  assert.match(inond, /^Altitude du terrain : 6,3 à 7,0 m NGF \(IGN, RGE ALTI\) ; la cote de référence se lit sur le plan de zonage du PPR\.$/m);
  assert.match(planNote({ ...entreesNote(resultat), altitude: { min: 12.04, max: 12.04 } }).map(texte).join("\n"), /^Altitude du terrain : 12,0 m NGF \(/m);
  for (const altitude of [undefined, { erreur: true }]) {
    assert.doesNotMatch(planNote({ ...entreesNote(resultat), altitude }).map(texte).join("\n"), /Altitude du terrain/);
  }
});

// Données du PLUm par parcelle (Métropole) : tableau indicatif sous le PLUm, dans l'urbanisme ; au-delà de
// MAX_PARCELLES_NOTE parcelles, les suivantes sont comptées, pas reproduites.
test("plan_note_parcelles_du_plum", () => {
  const resultat = resultatEssai();
  const p = (numero) => ({ section: "KX", numero, insee: "06088", commune: "Nice", zonage: "UEl : zone urbaine", hauteur: "12", emprise: "",
    reserve: "", marge: "", ebc: "", preemption: "", pprif: "", ppri: "", gpu: "" });
  const urba = (plumParcelles) => section(planNote({ ...entreesNote(resultat), plumParcelles }), "1 – Urbanisme", "2 – Biodiversité et milieux naturels");
  let blocs = urba({ parcelles: [p(135), p(136)] });
  const t = blocs.find((b) => b.type === "tableau" && b.titre.startsWith("Données du PLUm par parcelle"));
  assert.deepEqual(t.lignes, [["KX 135", "UEl : zone urbaine", "12 m", "", ""], ["KX 136", "UEl : zone urbaine", "12 m", "", ""]]);
  const apres = blocs[blocs.indexOf(t) + 1];
  assert.equal(apres.texte, MENTION_PARCELLES_PLUM);
  const avant = blocs.slice(0, blocs.indexOf(t)).map(texte).join("\n");
  assert.match(avant, /^PLUm :$/m, "après le PLUm");
  blocs = urba({ parcelles: Array.from({ length: MAX_PARCELLES_NOTE + 3 }, (_, i) => p(i + 1)) });
  assert.equal(blocs.find((b) => b.type === "tableau" && b.titre.startsWith("Données du PLUm")).lignes.length, MAX_PARCELLES_NOTE);
  assert.match(blocs.map(texte).join("\n"), /Données des 3 autres parcelles non reproduites ; elles se lisent au toucher sur la carte\./);
  for (const plumParcelles of [undefined, { erreur: true }, { parcelles: [] }]) {
    assert.ok(!urba(plumParcelles).some((b) => b.type === "tableau" && b.titre.startsWith("Données du PLUm")));
  }
});

// Procédures du PLUm propres aux communes de l'étude (déclarations de projet, mises en compatibilité) : une
// phrase après la référence du PLUm ; rien pour une commune qui n'en a pas.
test("plan_note_procedures_du_plum", () => {
  const resultat = resultatEssai();
  const urba = (communes) => section(planNote(entreesNote(resultat, { communes })), "1 – Urbanisme", "2 – Biodiversité et milieux naturels").map(texte);
  const lignes = urba([{ code: "06011", nom: "Beaulieu-sur-Mer" }]);
  const i = lignes.findIndex((t) => t.startsWith("Procédure du PLUm propre à la commune"));
  assert.ok(i > 0, lignes.join("\n"));
  assert.match(lignes[i], /« Villa Eiffel », approuvée le 27 mars 2023/);
  assert.match(lignes[i - 1], /^Référence : Plan local d'urbanisme métropolitain/);
  assert.ok(!urba([{ code: "06033", nom: "Eze" }]).some((t) => /^Procédures? du PLUm propres? à la commune/.test(t)));
});

// Études dérogatoires (loi Montagne, UTN…) des communes de l'étude : une phrase après les procédures.
test("plan_note_derogations_du_plum", () => {
  const resultat = resultatEssai();
  const urba = (communes) => section(planNote(entreesNote(resultat, { communes })), "1 – Urbanisme", "2 – Biodiversité et milieux naturels").map(texte);
  const lignes = urba([{ code: "06122", nom: "Saint-Jeannet" }]);
  const i = lignes.findIndex((t) => t.startsWith("Étude dérogatoire ou dossier propre à la commune"));
  assert.ok(i > 0, lignes.join("\n"));
  assert.match(lignes[i], /« Coteaux du Var »/);
  assert.match(lignes[i - 1], /^Référence : Plan local d'urbanisme métropolitain/);
  assert.ok(!urba([{ code: "06027", nom: "Cagnes-sur-Mer" }]).some((t) => /^Études? dérogatoires?/.test(t)));
});

test("plan_note_plum_detaille", () => {
  const p = (couche, nom, o = {}) => prescription(couche, nom, { date: "20191025", ...o });
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  const u = "https://exemple.fr/plu";
  resultat.plum = {
    zones: [{ code: "UEl", libelle: "Zone UE : équipements", url: u, date: "20221006", aire: 300 }, { code: "UPa", libelle: "Zone UP : zones de projets", url: u, date: "20191025", aire: 100 }],
    prescriptions: [
      p(1, "Périmètre de l'Opération d'Intérêt National", { aire: 400 }),
      p(5, "Emplacement réservé voirie et équipement public", { code: "V090", details: ["ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES"], date: "20260727", aire: 48 }),
      p(19, "Marge de recul en bordure de voie"),
      p(46, "Zone de protection des nappes alluviales", { aire: 400 }),
      p(74, "Espaces Boisés Classés", { aire: 2 }),
      p(75, "Espace Vert Identifié", { details: ["BOULEVARD DE CIMIEZ"], aire: undefined }),
      p(96, "Risques modérés liés aux PPR", { code: "PPRI-B", details: ["PPRI Basse Vallée du Var : M1 du 05/01/2014"], aire: 284 }),
    ],
  };
  const blocs = planNote(entreesNote(resultat));
  const tout = blocs.map(texte).join("\n");
  // Synthèse : chaque prescription dans son enjeu, nommée ; report du PLUm faute de relevé de la carte dédiée.
  assert.deepEqual(blocs.find((b) => b.type === "puces").items, [
    "Urbanisme : zones UEl et UPa du PLUm ; « Périmètre de l'Opération d'Intérêt National », « Emplacement réservé voirie et équipement public » et « Marge de recul en bordure de voie ».",
    "Biodiversité et milieux naturels : « Espaces Boisés Classés » et « Espace Vert Identifié » au PLUm.",
    "Ressource en eau : « Zone de protection des nappes alluviales » au PLUm.",
    "Risque inondation : report du PLUm, « Risques modérés liés aux PPR » (PPRI-B).",
  ]);
  // Urbanisme : repère, objet cité, part de l'emprise ; la disposition ne compte pas le périmètre d'information.
  const urba = section(blocs, "1 – Urbanisme", "2 – Biodiversité et milieux naturels");
  assert.deepEqual(urba.filter((b) => b.type === "puces")[0].items, [
    "Zone UEl (équipements)", "Zone UPa (zones de projets)",
    "Périmètre de l'Opération d'Intérêt National, 100 % de l'emprise",
    "Emplacement réservé voirie et équipement public (V090) : «\u00a0ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES\u00a0», 12 % de l'emprise",
    "Marge de recul en bordure de voie",
  ]);
  assert.deepEqual(urba.filter((b) => b.type === "puces").at(-1).items, [
    "Le projet devra respecter le règlement des zones UEl et UPa du PLUm ;",
    "Le projet devra prendre en compte les prescriptions du PLUm relevées au 1.1.",
  ]);
  assert.match(urba.map(texte).join("\n"), /^Référence : Plan local d'urbanisme métropolitain.*\(\[exemple\.fr\]\(https:\/\/exemple\.fr\/plu\)\) ; validation la plus récente des objets relevés : 27 juillet 2026\.$/m);
  assert.equal(urba.filter((b) => b.type === "vue").length, 1);
  // Biodiversité : relevée par le seul PLUm, sans vue ; « en limite » sous 1 % ; aire inconnue : pas de part.
  const bio = section(blocs, "2 – Biodiversité et milieux naturels", "3 – Ressource en eau");
  assert.ok(bio.some((b) => b.texte === "PLUm :" && b.fort));
  assert.equal(bio.filter((b) => b.type === "vue").length, 0);
  assert.deepEqual(bio.filter((b) => b.type === "puces")[0].items, ["Espaces Boisés Classés, en limite de l'emprise", "Espace Vert Identifié : «\u00a0BOULEVARD DE CIMIEZ\u00a0»"]);
  assert.match(bio.map(texte).join("\n"), /^Les cartes relèvent : « Espaces Boisés Classés » et « Espace Vert Identifié » au PLUm\.$/m);
  assert.match(bio.map(texte).join("\n"), /documents graphiques ; validation la plus récente des objets relevés : 25 octobre 2019\.$/m, "pas de lien sans zone");
  assert.deepEqual(bio.filter((b) => b.type === "puces").at(-1).items, ["Le projet devra prendre en compte les prescriptions du PLUm relevées au 2.1."]);
  assert.match(bio.map(texte).join("\n"), /Autres cartes de l'enjeu\. Natura 2000 : rien à signaler/);
  // Eau : une seule prescription, nommée.
  const eau = section(blocs, "3 – Ressource en eau", "4 – Risque inondation");
  assert.deepEqual(eau.filter((b) => b.type === "puces").at(-1).items, ["Le projet devra prendre en compte la prescription « Zone de protection des nappes alluviales » du PLUm."]);
  // Inondation : report cité, à vérifier sur le document d'origine.
  const inond = section(blocs, "4 – Risque inondation", "5 – Nappe et perméabilité");
  assert.ok(inond.some((b) => b.texte === "PLUm, report à titre informatif :" && b.fort));
  assert.deepEqual(inond.filter((b) => b.type === "puces")[0].items, ["Risques modérés liés aux PPR (PPRI-B) : «\u00a0PPRI Basse Vallée du Var : M1 du 05/01/2014\u00a0», 71 % de l'emprise"]);
  assert.deepEqual(inond.filter((b) => b.type === "puces").at(-1).items, ["Le périmètre reporté au PLUm à titre informatif sera vérifié sur le document d'origine."]);
  assert.ok(!/Altitude du terrain/.test(inond.map(texte).join("\n")));
  // Sources : parts mesurées, intitulés repris de la donnée.
  assert.match(tout, /Les parts de l'emprise sont calculées/);
  assert.match(tout, /^Les intitulés des prescriptions du PLUm sont repris de la donnée, limitée à 80 caractères par champ : le règlement et les documents graphiques font foi\.$/m);

  // Repère dans la disposition d'une prescription seule ; plusieurs reports.
  resultat.plum.prescriptions = [resultat.plum.prescriptions[1], p(96, "Risques modérés liés aux PPR", { code: "PPRI-B" }), p(83, "Enveloppe potentielle du PAC Submersion Marine")];
  let autre = planNote(entreesNote(resultat));
  assert.match(autre.map(texte).join("\n"), /Le projet devra prendre en compte la prescription « Emplacement réservé voirie et équipement public » \(V090\) du PLUm\./);
  assert.match(autre.map(texte).join("\n"), /Risque inondation : reports du PLUm, « Risques modérés liés aux PPR » \(PPRI-B\) et « Enveloppe potentielle du PAC Submersion Marine »\./);
  assert.match(autre.map(texte).join("\n"), /Les périmètres reportés au PLUm à titre informatif seront vérifiés sur les documents d'origine\./);
  // Plus de trois noms : leur nombre ; un périmètre d'information parmi elles est dit.
  resultat.plum.prescriptions = [p(1, "OIN"), p(5, "ER", { code: "V1" }), p(5, "ER", { code: "V2" }), p(15, "Limite d'implantation"), p(19, "Marge de recul"), p(53, "Mixité sociale")];
  autre = planNote(entreesNote(resultat));
  assert.equal(autre.find((b) => b.type === "puces").items[0], "Urbanisme : zones UEl et UPa du PLUm ; 6 prescriptions ou informations.");
  assert.match(autre.map(texte).join("\n"), /Le projet devra prendre en compte les prescriptions du PLUm relevées au 1\.1\./);
  assert.ok(!/Les intitulés des prescriptions du PLUm/.test(autre.map(texte).join("\n")), "aucun détail cité : pas de réserve sur les intitulés");
  resultat.plum.prescriptions = [74, 75, 76, 77].map((c) => p(c, `Protection ${c}`));
  assert.equal(planNote(entreesNote(resultat)).find((b) => b.type === "puces").items[1], "Biodiversité et milieux naturels : 4 prescriptions du PLUm.");

  // PLUm sans zone, prescription rangée ailleurs : pas de vue du PLUm à poser, urbanisme sans contrainte.
  resultat.plum = { zones: [], prescriptions: [prescription(74, "Espaces Boisés Classés")] };
  autre = planNote(entreesNote(resultat));
  assert.equal(autre.find((b) => b.type === "puces").items[0], "Biodiversité et milieux naturels : « Espaces Boisés Classés » au PLUm.");
  assert.match(autre.map(texte).join("\n"), /^Sans contrainte relevée : PLUm, /m);
  assert.match(autre.map(texte).join("\n"), /documents graphiques\.$/m, "aucune date : pas de mention");
  assert.equal(autre.filter((b) => b.type === "vue").length, 2, "situation et emprise seulement");
});

test("plan_note_reperes_reunis", () => {
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  resultat.plum = { zones: [], prescriptions: [
    prescription(5, "Emplacement réservé", { code: "V1", details: ["Voie nouvelle"] }), prescription(5, "Emplacement réservé", { code: "V2", aire: 40 }),
    prescription(18, "Marge de recul par rapport à l'axe de la voie", { code: "7m" }), prescription(18, "Marge de recul par rapport à l'axe de la voie", { code: "4,5m" }),
    prescription(19, "Marge de recul en bordure de voie"),
    prescription(20, "Patrimoine bâti remarquable", { code: "61" }), prescription(20, "Patrimoine bâti remarquable", { code: "68" }), prescription(20, "Patrimoine bâti remarquable", { code: "7" }),
  ] };
  const blocs = planNote(entreesNote(resultat));
  const urba = section(blocs, "1 – Urbanisme", "2 – Patrimoine");
  // Mêmes prescriptions sans détail ni part : une ligne, leurs repères réunis ; les autres gardent la leur.
  assert.deepEqual(urba.filter((b) => b.type === "puces")[0].items, [
    "Emplacement réservé (V1) : «\u00a0Voie nouvelle\u00a0»", "Emplacement réservé (V2), 10 % de l'emprise",
    "Marge de recul par rapport à l'axe de la voie (4,5m et 7m)", "Marge de recul en bordure de voie",
  ]);
  assert.match(urba.map(texte).join("\n"), /Le projet devra prendre en compte les prescriptions du PLUm relevées au 1\.1\./, "sans nombre : les lignes réunissent des repères");
  const patrimoine = section(blocs, "2 – Patrimoine", "3 – Nappe et perméabilité");
  assert.deepEqual(patrimoine.filter((b) => b.type === "puces")[0].items, ["Patrimoine bâti remarquable (n°\u00a07, 61 et 68)"]);
});

test("plan_note_corrections_de_relecture", () => {
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  // PSMV reporté au PLUm, carte du site patrimonial remarquable vide : report cité, à vérifier, jamais « pas de disposition ».
  resultat.plum = { zones: [], prescriptions: [prescription(2, "Plan de Sauvegarde et de Mise en Valeur du Vieux Nice (hors PLU)")] };
  let blocs = planNote(entreesNote(resultat));
  let patrimoine = section(blocs, "1 – Patrimoine", "2 – Nappe et perméabilité");
  assert.ok(patrimoine.some((b) => b.texte === "PLUm, report à titre informatif :"));
  assert.deepEqual(patrimoine.filter((b) => b.type === "puces").at(-1).items, ["Le périmètre reporté au PLUm à titre informatif sera vérifié sur le document d'origine."]);
  assert.ok(!/Pas de disposition particulière/.test(patrimoine.map(texte).join("\n")));
  // Carte dédiée relevée : le report est omis, la disposition du PSMV vient de la carte.
  resultat.spr = { elements: [{ type: "psmv", numero: "", nom: "Vieux Nice", detail: "" }] };
  blocs = planNote(entreesNote(resultat));
  patrimoine = section(blocs, "1 – Patrimoine", "2 – Nappe et perméabilité");
  assert.ok(!patrimoine.some((b) => /^PLUm/.test(b.texte ?? "")));
  assert.match(patrimoine.map(texte).join("\n"), /Le projet respectera le règlement du PSMV/);
  // Prescription seule au repère numérique : même écriture qu'au n.1.
  resultat.plum = { zones: [], prescriptions: [prescription(20, "Patrimoine bâti remarquable", { code: "61" })] };
  assert.match(planNote(entreesNote(resultat)).map(texte).join("\n"), /la prescription « Patrimoine bâti remarquable » \(n°\u00a061\) du PLUm\./);
  // Objets d'une même prescription validés à des dates différentes : seule la plus récente est affirmée.
  const lu = lirePlum({ results: [["20150101"], ["20230101"]].map(([d]) => ({ layerId: 5, layerName: "ER", attributes: { LIBELLE: "Emplacement réservé", TXT: "V1", DATVALID: d } }))
    .concat([{ layerId: 5, layerName: "ER", attributes: { LIBELLE: "Emplacement réservé", TXT: "V2", DATVALID: "20191025" } }]) });
  resultat.plum = lu;
  const tout = planNote(entreesNote(resultat)).map(texte).join("\n");
  assert.match(tout, /documents graphiques ; validation la plus récente des objets relevés : 1 janvier 2023\.$/m);
  assert.ok(!/validés entre/.test(tout));
});

test("plan_note_pollutions", () => {
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  const el = (type, nom, o = {}) => ({ type, numero: "", nom, detail: "", ...o });
  resultat.icpe = { elements: [el("icpe-enregistrement", "COTE D'AZUR HABITAT", { detail: "En exploitation avec titre ; 9 avenue de la Méditerranée, Nice", distance: 320, vers: [200, -250], proche: true })] };
  resultat.solspollues = { elements: [
    el("sis", "Ecole Digue des Français", { url: "https://fiches-risques.brgm.fr/georisques/infosols/classification/SSP1", aire: 100, distance: 0 }),
    ...["A", "B", "C", "D", "E"].map((nom, i) => el("casias", nom, { distance: 40 + 10 * i, vers: [0, 1], proche: true })),
  ] };
  resultat.radon = { elements: [el("radon-3", "")] };
  const blocs = planNote(entreesNote(resultat));
  const tout = blocs.map(texte).join("\n");
  // Chaque carte dans son enjeu ; au-delà de quatre noms sous un libellé, leur nombre.
  assert.deepEqual(blocs.find((b) => b.type === "puces").items, [
    "Sols et autres risques naturels : potentiel radon significatif (catégorie 3).",
    "Risques incendie et technologique : installation classée soumise à enregistrement, COTE D'AZUR HABITAT (à 320 m).",
    "Pollutions et nuisances : secteur d'information sur les sols (SIS), Ecole Digue des Français ; ancien site industriel ou activité de service (CASIAS), 5 éléments (à 40 m).",
  ]);
  assert.match(tout, /Installation classée soumise à enregistrement, COTE D'AZUR HABITAT \(à 320 m au sud-est ; En exploitation avec titre ; 9 avenue de la Méditerranée, Nice\)/);
  assert.match(tout, /Secteur d'information sur les sols \(SIS\), Ecole Digue des Français ; fiche : \[fiches-risques\.brgm\.fr\]/);
  assert.match(tout, /Ancien site industriel ou activité de service \(CASIAS\), A \(à 40 m au nord\)/);
  assert.match(tout, /Sur un terrain compris dans le secteur d'information sur les sols, une étude de sols sera réalisée/);
  assert.match(tout, /Le radon sera mesuré dans les établissements recevant du public concernés \(CSP, art\. D\. 1333-32 et R\. 1333-33\)/);
  // Titres : l'enjeu renommé est détaillé ; sa section à compléter a disparu, ses pièces sont ailleurs.
  const titres = blocs.filter((b) => b.type === "titre1").map((b) => b.texte);
  assert.deepEqual(titres.slice(2), ["1 – Sols et autres risques naturels", "2 – Risques incendie et technologique", "3 – Pollutions et nuisances",
    "4 – Nappe et perméabilité", "5 – Sols et fondations", "6 – Mobilité et logistique", "7 – Énergie", "8 – Réseaux", "9 – Végétalisation", "10 – Mémoire du site", "Sources et réserves"]);
  assert.match(section(blocs, "6 – Mobilité et logistique", "7 – Énergie").map(texte).join("\n"), /Qualité de l'air aux abords des voies \(AtmoSud\)/);
  // Le bruit a ses cartes (lot G2) ; le classement sonore des voies, que l'appli ne lit pas, reste un rappel.
  assert.match(section(blocs, "6 – Mobilité et logistique", "7 – Énergie").map(texte).join("\n"), /Classement sonore des voies \(arrêté préfectoral\)/);
  assert.doesNotMatch(tout, /Cartes de bruit et classement sonore/);
  // Objet non mesuré (localisation approchée, géométrie absente, lecture sans mesure) : jamais donné pour sur le terrain.
  resultat.icpe = { elements: [el("icpe-autorisation", "ESSO", { distance: 320, vers: [1, 0], proche: true }), el("icpe-autorisation", "MICHELIN", { detail: "ZI ; localisation approchée", nonMesure: true })] };
  resultat.solspollues = { elements: [...["A", "B", "C"].map((nom) => el("casias", nom, { nonMesure: true })), el("casias", "", { nonMesure: true }), el("casias", "", { detail: "autre", nonMesure: true })] };
  const flou = planNote(entreesNote(resultat));
  assert.deepEqual(flou.find((b) => b.type === "puces").items.slice(1), [
    "Risques incendie et technologique : installation classée soumise à autorisation, ESSO (à 320 m) ; installation classée soumise à autorisation, MICHELIN (position non mesurée).",
    "Pollutions et nuisances : ancien site industriel ou activité de service (CASIAS), 5 éléments (position non mesurée).",
  ]);
  assert.match(flou.map(texte).join("\n"), /Installation classée soumise à autorisation, MICHELIN \(position non mesurée ; ZI ; localisation approchée\)/);
  assert.match(section(blocs, "10 – Mémoire du site", "Sources et réserves").map(texte).join("\n"), /Repérage de l'amiante avant démolition/);
  assert.ok(!/Diagnostic de pollution des sols, installations classées voisines/.test(tout));
});

test("plan_note_bruit", () => {
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  const el = (type, detail) => ({ type, numero: "", nom: "", detail });
  resultat.bruitroute = { elements: [el("bruit-route-limite", "Lden 68,8 dB(A), Ln 57,3 dB(A) ; valeurs limites 68 et 62 dB(A)")] };
  resultat.bruitindustrie = { elements: [el("bruit-industrie", "Lden 59,1 dB(A), Ln 48,4 dB(A)")] };
  const blocs = planNote(entreesNote(resultat));
  const tout = blocs.map(texte).join("\n");
  assert.deepEqual(blocs.find((b) => b.type === "puces").items, ["Pollutions et nuisances : bruit routier au-dessus de la valeur limite ; bruit industriel."]);
  assert.match(tout, /Bruit routier au-dessus de la valeur limite \(Lden 68,8 dB\(A\), Ln 57,3 dB\(A\) ; valeurs limites 68 et 62 dB\(A\)\)/);
  assert.match(tout, /Bruit industriel \(Lden 59,1 dB\(A\), Ln 48,4 dB\(A\)\)/);
  // Carte non opposable : la note le dit, renvoie au classement sonore et ne prête à la carte aucune obligation.
  assert.match(tout, /Donnée indicative : carte de bruit stratégique de la Métropole Nice Côte d'Azur \(novembre 2022\), non opposable ; niveaux calculés à 4 m du sol ; sur une emprise, les plus forts lus au centre et aux sommets/);
  assert.match(tout, /le classement sonore des voies \(arrêté préfectoral ; C\. env\., art\. L\. 571-10\) sera consulté .* ; une étude acoustique est conseillée/);
  assert.match(tout, /Le bruit des activités industrielles sera pris en compte dans l'implantation des bâtiments et l'isolement des façades/);
  // La voie ferrée, sous les seuils, n'a pas de ligne : sa carte est dite sans contrainte relevée.
  assert.doesNotMatch(tout, /Bruit ferroviaire \(/);
  assert.match(tout, /Sans contrainte relevée : .*Bruit ferroviaire/);
});

test("plan_note_voies_ferrees_et_solaire", () => {
  const resultat = Object.fromEntries(CALQUES.filter((c) => c.classer || c.id === "plum").map((c) => [c.id, { elements: [] }]));
  const vide = planNote(entreesNote(resultat)).map(texte).join("\n");
  // La donnée ne couvre pas la ligne des Chemins de fer de Provence : « rien » garde cette réserve.
  assert.match(vide, /Sans contrainte relevée : .*Voies ferrées \(hors ligne des Chemins de fer de Provence\)/);
  const autre = { ...resultat, electricite: { elements: [{ type: "ligne-aerienne", numero: "", nom: "", detail: "" }] } };
  assert.match(planNote(entreesNote(autre)).map(texte).join("\n"), /Autres cartes de l'enjeu\. .*Voies ferrées : rien à signaler \(hors ligne des Chemins de fer de Provence\)/);
  // Potentiel solaire : calque seul, jamais une carte de la note ; un rappel dans l'enjeu Énergie.
  assert.doesNotMatch(vide, /Sans contrainte relevée : .*Potentiel solaire/);
  assert.match(vide, /Potentiel solaire des toitures \(carte de la Métropole, sans unité documentée\)/);
  assert.doesNotMatch(vide, /Potentiel solaire[^\n]*(injoignable|à consulter directement)/);
  resultat.voiesferrees = { elements: [{ type: "t1", numero: "", nom: "", detail: "", aire: 1500, distance: 0 }] };
  const blocs = planNote(entreesNote(resultat));
  const tout = blocs.map(texte).join("\n");
  assert.deepEqual(blocs.find((b) => b.type === "puces").items, ["Servitudes : servitude de protection du domaine public ferroviaire (T1)."]);
  assert.match(tout, /Donnée indicative, à confirmer auprès de SNCF Réseau : zone de protection autour de l'emprise ferroviaire de la SNCF \(donnée du 15 juin 2023\), sans la ligne des Chemins de fer de Provence/);
  assert.doesNotMatch(tout, /hors ligne des Chemins de fer de Provence/, "carte relevée : la mention suffit");
  assert.match(tout, /Les constructions respecteront les distances minimales à la voie ferrée \(2 m de son emprise/);
});

// Règlement des zones du PLUm : une zone qui a sa fiche reçoit un tableau des dispositions et ses obligations
// en n.2, à la place de « Le projet devra respecter le règlement de la zone ».
test("plan_note_reglement_plum", () => {
  const resultat = resultatEssai();
  const z = (code, libelle, aire) => ({ code, libelle, url: null, date: null, aire });
  resultat.plum = {
    zones: [z("UBe", "Zone UB : quartiers urbains denses", 16), z("UPh", "Zone UP : zones de projets", 384)],
    prescriptions: [prescription(19, "Marge de recul en bordure de voie"), prescription(53, "Périmètre de mixité sociale")],
  };
  const cagnes = [{ code: "06027", nom: "Cagnes-sur-Mer" }];
  const urbanisme = (r, communes) => section(planNote(entreesNote(r, { communes })), "1 – Urbanisme", "2 – Biodiversité et milieux naturels");
  let urba = urbanisme(resultat, cagnes);
  let tout = urba.map(texte).join("\n");
  // n.1 : les zones et leur part, puis le règlement (document, lien, réserve) et un tableau de règles par zone,
  // zones par part décroissante, les dispositions générales du règlement en dernier.
  // La part d'une zone n'est écrite que sous 10 % de l'emprise : faits, synthèse et titres des tableaux.
  assert.deepEqual(urba.find((b) => b.type === "puces" && /Zone UPh/.test(texte(b))).items.slice(0, 2), ["Zone UPh (zones de projets)", "Zone UBe (quartiers urbains denses), 4 % de l'emprise"]);
  assert.match(planNote(entreesNote(resultat, { communes: cagnes })).find((b) => b.type === "puces").items.join("\n"), /^Urbanisme : zones UPh et UBe \(4 %\) du PLUm/m);
  assert.match(tout, /^Règlement du plan local d'urbanisme métropolitain \(PLUm\) de la Métropole Nice Côte d'Azur, approuvé le 25 octobre 2019, .*27 juillet 2026 \(ligne 5 du tramway\)\. Règlement écrit : \[nicecotedazur\.org\]\(https:\/\/www\.nicecotedazur\.org\/services\/urbanisme\/plum\/plu-metropolitain-en-vigueur\/\)\. Le règlement fait seul foi/m);
  assert.ok(!urba.some((b) => b.type === "tableau"));
  const regles = urba.filter((b) => b.type === "regles");
  assert.deepEqual(regles.map((b) => b.titre), ["Zone UPh – zones de projets", "Zone UBe – quartiers urbains denses (4 % de l'emprise)",
    "Toutes zones – dispositions générales du règlement"]);
  const ligne = (bloc, sujet) => bloc.lignes.find((l) => l.sujet === sujet);
  // Une règle : ses éléments un à un (coupés aux points-virgules, majuscule en tête), puis ceux de la commune à part.
  const [zone, locale, ...reste] = ligne(regles[0], "Hauteur").parties;
  assert.deepEqual(zone, { lieu: null, items: ["15 m au plus, sauf hauteur portée au plan de zonage (art. 2.1.2)"] });
  assert.equal(locale.lieu, "Cagnes-sur-Mer");
  assert.equal(locale.items.length, 5);
  assert.equal(locale.items[0], "30 m admis sur 10 % au plus de l'emprise de la zone");
  assert.equal(locale.items[3], "Éléments architecturaux non habitables exclus du calcul");
  assert.equal(locale.items.at(-1), "Raccord à un pignon limitrophe existant admis sans dépasser sa hauteur (art. 2.1.2)");
  assert.equal(reste.length, 0);
  assert.equal(ligne(regles[0], "Destinations admises sous conditions").parties[0].items[1], "Installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage");
  assert.equal(ligne(regles[1], "Hauteur").parties[1].items[0], "Bâtiments en R+4");
  // Sujets dans l'ordre du règlement, sans ligne vide ; dispositions générales : leurs trois sujets.
  assert.deepEqual(regles[0].lignes.map((l) => l.sujet), ["Destinations interdites", "Destinations admises sous conditions", "Mixité sociale et fonctionnelle", "Emprise au sol", "Hauteur",
    "Implantation par rapport aux voies", "Implantation par rapport aux limites séparatives", "Aspect extérieur", "Espaces verts et abords", "Stationnement", "Performance énergétique"]);
  assert.deepEqual(regles[2].lignes.map((l) => l.sujet), ["Stationnement", "Performance énergétique", "Équipements d'intérêt collectif et services publics"]);
  assert.match(ligne(regles[2], "Stationnement").parties[0].items.at(-1), /^Hors corridor : .*\(dispositions générales, art\. 15\.1\)$/);
  assert.doesNotMatch(tout, /spécificités locales/);
  // Les tableaux suivent les faits et précèdent la référence.
  const i = (p) => urba.findIndex(p);
  assert.ok(i((b) => b.type === "puces" && /Zone UPh/.test(texte(b))) < i((b) => b.type === "regles"));
  assert.ok(urba.findLastIndex((b) => b.type === "regles") < i((b) => /^Référence : Plan local d'urbanisme/.test(b.texte ?? "")));
  // n.2 : les obligations des fiches (communes aux deux zones une fois, propres précédées de leur zone), puis
  // les prescriptions ; la phrase générale a disparu.
  const n2 = urba.filter((b) => b.type === "puces").at(-1).items;
  assert.ok(!n2.some((t) => /devra respecter le règlement/.test(t)), n2.join("\n"));
  assert.equal(n2.filter((t) => /10 m au moins de la limite du domaine public autoroutier concédé/.test(t)).length, 1);
  assert.ok(n2.some((t) => /^Zone UBe : les bâtiments seront en R\+4, attiques en retrait admis au-delà \(art\. 2\.1\.2\) ;$/.test(t)));
  assert.ok(n2.some((t) => /^Zone UPh : la hauteur des constructions ne dépassera pas 15 m/.test(t)));
  assert.equal(n2.at(-1), "Le projet devra prendre en compte les prescriptions du PLUm relevées au 1.1.");
  // Hors de Cagnes-sur-Mer : règles de la sous-zone seules, et la réserve le dit ; communes inconnues : de même.
  for (const [communes, reserve] of [[[{ code: "06088", nom: "Nice" }], /^Les spécificités locales de Nice ne sont pas reprises : voir les articles cités du règlement\.$/m],
    [[], /^Les spécificités locales de la commune ne sont pas reprises : voir les articles cités du règlement\.$/m]]) {
    urba = urbanisme(resultat, communes);
    tout = urba.map(texte).join("\n");
    assert.match(tout, reserve);
    // La réserve suit les chiffres en n.2 : première des obligations du PLUm.
    const lieu = communes.length ? "de Nice" : "de la commune";
    assert.equal(urba.filter((b) => b.type === "puces").at(-1).items[0], `Les spécificités locales ${lieu}, non reprises ici, seront vérifiées aux articles cités du règlement : elles peuvent modifier les règles qui suivent ;`);
    assert.doesNotMatch(tout + JSON.stringify(urba.filter((b) => b.type === "regles")), /Cagnes/);
    assert.deepEqual(urba.find((b) => b.type === "regles").lignes.find((l) => l.sujet === "Hauteur").parties, [{ lieu: null, items: ["15 m au plus, sauf hauteur portée au plan de zonage (art. 2.1.2)"] }]);
    assert.ok(!urba.find((b) => b.type === "regles").lignes.some((l) => l.sujet === "Performance énergétique"), "sujet que seule une commune non reprise règle : pas de ligne");
  }
  // Une zone à fiche et une zone sans fiche : tableau pour la première, phrase générale pour la seconde seule.
  resultat.plum.zones = [z("UPh", "Zone UP : zones de projets", 300), z("UFa1", "Zone UF : zones pavillonnaires", 100)];
  urba = urbanisme(resultat, cagnes);
  assert.deepEqual(urba.filter((b) => b.type === "regles").map((b) => b.titre), ["Zone UPh – zones de projets", "Toutes zones – dispositions générales du règlement"]);
  const mixte = urba.filter((b) => b.type === "puces").at(-1).items;
  assert.ok(mixte.includes("Le projet devra respecter le règlement de la zone UFa1 du PLUm ;"), mixte.join("\n"));
  assert.ok(mixte.some((t) => /^La hauteur des constructions ne dépassera pas 15 m/.test(t)), "une seule zone à fiche : obligations sans préfixe");
  assert.match(urba.map(texte).join("\n"), /\| Zone UFa1 \(zones pavillonnaires\) \|/, "la zone sans fiche reste dans la note");
  // Seuil : la part arrondie. 9 % s'écrit, 10 % non ; une prescription garde sa part, quelle qu'elle soit.
  resultat.plum.zones = [z("UPh", "Zone UP : zones de projets", 326), z("UBe", "Zone UB : quartiers urbains denses", 38), z("UFa1", "Zone UF : zones pavillonnaires", 36)];
  resultat.plum.prescriptions = [{ ...prescription(53, "Périmètre de mixité sociale"), aire: 228 }];
  assert.deepEqual(urbanisme(resultat, cagnes).find((b) => b.type === "puces" && /Zone UPh/.test(texte(b))).items,
    ["Zone UPh (zones de projets)", "Zone UBe (quartiers urbains denses)", "Zone UFa1 (zones pavillonnaires), 9 % de l'emprise", "Périmètre de mixité sociale, 57 % de l'emprise"]);
  // Aucune zone à fiche : la note d'avant.
  resultat.plum.zones = [z("UFa1", "Zone UF : zones pavillonnaires", 400)];
  urba = urbanisme(resultat, cagnes);
  assert.ok(!urba.some((b) => b.type === "tableau" || b.type === "regles"));
  assert.ok(urba.filter((b) => b.type === "puces").at(-1).items.includes("Le projet devra respecter le règlement de la zone UFa1 du PLUm ;"));
  // Zone sans libellé ni part mesurée : titre réduit au code.
  resultat.plum.zones = [{ code: "UPh", libelle: "", url: null, date: null }];
  assert.equal(urbanisme(resultat, cagnes).find((b) => b.type === "regles").titre, "Zone UPh");
});
