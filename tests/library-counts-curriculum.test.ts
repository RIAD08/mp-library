import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  curriculumNodes,
  curriculumRelationships,
  getCurriculumNode,
  getGalaxyGroups,
  layoutCurriculumNodes,
} from "../data/curriculum-map.ts";
import {
  filterSearchResources,
  getLibraryCounts,
  searchResources,
} from "../data/search-index.ts";
import {
  claimTimerCompletion,
  createDeclaredSession,
  declaredElapsedMs,
  sessionTargetMs,
} from "../lib/personal.ts";
import { playCompletionSound } from "../lib/timer-sound.ts";

describe("compteurs dynamiques de bibliothèque", () => {
  test("comptes actuels dérivés du catalogue", () => {
    const counts = getLibraryCounts();
    assert.equal(counts.maths.cours, 18);
    assert.equal(counts.maths.resume, 13);
    assert.equal(counts.physique.cours, 27);
    assert.equal(counts.physique.resume, 13);
    assert.equal(counts.maths.annale, 100);
    // 42 énoncés CCP Physique PC (section indépendante, Phase PC).
    assert.equal(counts.physique.annale, 42);
    assert.equal(counts.total, 213);
    assert.equal(counts.maths.total, 131);
    assert.equal(counts.physique.total, 82);
  });

  test("ajouter une ressource met à jour le bon compteur", () => {
    const extended = [
      ...searchResources,
      {
        ...searchResources[0],
        id: "test-ajout",
        href: "/documents/maths/Analyse/NOUVEAU.pdf",
        subject: "maths" as const,
        type: "resume" as const,
      },
    ];
    const counts = getLibraryCounts(extended);
    assert.equal(counts.maths.resume, 14);
    assert.equal(counts.maths.cours, 18);
    assert.equal(counts.total, 214);
  });

  test("retirer une ressource met à jour le bon compteur", () => {
    const reduced = searchResources.filter(
      (r) => !(r.subject === "physique" && r.type === "cours"),
    );
    const counts = getLibraryCounts(reduced);
    assert.equal(counts.physique.cours, 0);
    assert.equal(counts.physique.total, 55);
  });

  test("les filtres de recherche ne modifient pas les totaux du catalogue", () => {
    const filtered = filterSearchResources(searchResources, {
      query: "electrostatique",
      subject: "physique",
      type: "resume",
    });
    assert.ok(filtered.length < searchResources.length);
    assert.equal(getLibraryCounts().total, 213);
    assert.equal(getLibraryCounts().physique.resume, 13);
  });
});

describe("cartographie du programme", () => {
  test("45 chapitres : 18 mathématiques, 27 physique", () => {
    assert.equal(curriculumNodes.length, 45);
    assert.equal(curriculumNodes.filter((n) => n.profile.subject === "maths").length, 18);
    assert.equal(curriculumNodes.filter((n) => n.profile.subject === "physique").length, 27);
  });

  test("chaque nœud a un cours essentiel ; résumés/exercices comptés depuis les profils", () => {
    for (const node of curriculumNodes) {
      assert.ok(node.profile.essential.href.length > 0);
      assert.equal(node.hasSummary, node.summaryCount > 0);
      assert.equal(node.exerciseCount, node.profile.exercises.length);
      assert.equal(node.prerequisites.length, 0);
    }
    assert.ok(curriculumNodes.some((n) => n.hasSummary));
    assert.ok(curriculumNodes.some((n) => !n.hasSummary));
  });

  test("aucune relation « programme officiel » inventée ; prérequis vides", () => {
    assert.ok(curriculumRelationships.length > 0);
    assert.ok(
      curriculumRelationships.every((r) => r.provenance === "inference-plateforme"),
    );
    assert.ok(curriculumRelationships.every((r) => r.status === "inférée"));
    assert.ok(curriculumNodes.every((n) => n.prerequisites.length === 0));
  });

  test("relations bidirectionnelles cohérentes", () => {
    for (const rel of curriculumRelationships) {
      const from = getCurriculumNode(rel.fromId);
      const to = getCurriculumNode(rel.toId);
      assert.ok(from && to, `relation orpheline ${rel.fromId} -> ${rel.toId}`);
      assert.ok(from.relatedIds.includes(rel.toId));
      assert.ok(to.relatedIds.includes(rel.fromId));
    }
  });
});

describe("minuteur déclaré : cible et son", () => {
  const T0 = new Date(2026, 11, 7, 10, 0, 0).getTime();

  test("cible optionnelle : aucune durée → pas de notification", () => {
    const session = createDeclaredSession("t1", T0, null, null);
    assert.equal(sessionTargetMs(session), null);
    const { claimed } = claimTimerCompletion(session, T0 + 10 * 3600_000);
    assert.equal(claimed, false);
  });

  test("cible atteinte : notification exactement une fois", () => {
    const session = createDeclaredSession("t2", T0, null, null, 25);
    assert.equal(sessionTargetMs(session), 25 * 60_000);
    const before = claimTimerCompletion(session, T0 + 10 * 60_000);
    assert.equal(before.claimed, false);

    const reached = claimTimerCompletion(session, T0 + 25 * 60_000);
    assert.equal(reached.claimed, true);
    assert.equal(reached.session.notified, true);

    const again = claimTimerCompletion(reached.session, T0 + 26 * 60_000);
    assert.equal(again.claimed, false);
  });

  test("durée personnalisée décimale respectée", () => {
    const session = createDeclaredSession("t3", T0, null, null, 0.05);
    assert.equal(sessionTargetMs(session), 3000);
    assert.equal(claimTimerCompletion(session, T0 + 2999).claimed, false);
    assert.equal(claimTimerCompletion(session, T0 + 3000).claimed, true);
  });

  test("audio bloqué ou absent (Node) : playCompletionSound retourne false sans lever", () => {
    assert.equal(playCompletionSound(null), false);
  });

  test("pause avant la cible : pas de notification, durée conservée", () => {
    let session = createDeclaredSession("t4", T0, null, null, 30);
    session = { ...session, accumulatedMs: 600_000, runningSinceTs: null, status: "en pause" };
    assert.equal(declaredElapsedMs(session, T0 + 3600_000), 600_000);
    assert.equal(claimTimerCompletion(session, T0 + 3600_000).claimed, false);
  });
});

describe("cartographie visuelle : disposition galaxie", () => {
  test("45 positions déterministes bornées dans le canevas, sans doublon", () => {
    const maths = layoutCurriculumNodes("maths");
    const physique = layoutCurriculumNodes("physique");
    assert.equal(maths.length, 18);
    assert.equal(physique.length, 27);
    assert.equal(new Set([...maths, ...physique].map((l) => l.nodeId)).size, 45);
    for (const layout of [...maths, ...physique]) {
      assert.ok(layout.x >= 0 && layout.x <= 100, `x hors bornes ${layout.nodeId}`);
      assert.ok(layout.y >= 0 && layout.y <= 100, `y hors bornes ${layout.nodeId}`);
    }
    // Déterminisme : même résultat à l'appel suivant
    assert.deepEqual(layoutCurriculumNodes("maths"), maths);
  });

  test("groupes : Physique par partie, Maths en deux blocs de catalogue", () => {
    const mathsGroups = getGalaxyGroups("maths");
    assert.equal(mathsGroups.length, 2);
    assert.ok(mathsGroups.every((g) => g.label.includes("catalogue")));
    const physiqueGroups = getGalaxyGroups("physique");
    assert.ok(physiqueGroups.length >= 5);
    assert.ok(physiqueGroups.some((g) => g.label === "Électromagnétisme"));
    // Chaque nœud appartient à exactement un groupe de sa matière
    for (const subject of ["maths", "physique"] as const) {
      const groups = getGalaxyGroups(subject);
      const layouts = layoutCurriculumNodes(subject);
      assert.ok(layouts.every((l) => groups.some((g) => g.id === l.groupId)));
    }
  });

  test("les connecteurs ne relient que des chapitres vérifiés compatibles matières", () => {
    for (const rel of curriculumRelationships) {
      const from = getCurriculumNode(rel.fromId)!;
      const to = getCurriculumNode(rel.toId)!;
      assert.equal(from.profile.subject, to.profile.subject);
      assert.equal(rel.kind, "meme-partie");
    }
  });
});
