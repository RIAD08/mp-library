import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  countStatuses,
  globalStatus,
  requiredSectionStatuses,
  sectionStatus,
  statusLabel,
  worstStatus,
} from "../../scripts/report/status.ts";
import type { Check, CheckStatus, Section, SectionId } from "../../scripts/report/types.ts";

function check(status: CheckStatus, overrides: Partial<Check> = {}): Check {
  return {
    id: `check-${status}-${Math.random().toString(36).slice(2, 8)}`,
    label: "Contrôle",
    status,
    evidence: "verified",
    detail: "détail",
    ...overrides,
  };
}

function section(id: SectionId, ...checks: Check[]): Section {
  return { id, title: id, checks };
}

describe("statuts : agrégation", () => {
  test("le pire statut gagne", () => {
    assert.equal(worstStatus(["OK", "WARNING", "OK"]), "WARNING");
    assert.equal(worstStatus(["OK", "BLOCKED"]), "BLOCKED");
    assert.equal(worstStatus(["WARNING", "CRITICAL"]), "CRITICAL");
    assert.equal(worstStatus([]), "OK");
  });

  test("un avertissement confirmé prime sur une source bloquée", () => {
    assert.equal(worstStatus(["BLOCKED", "WARNING"]), "WARNING");
  });

  test("les contrôles informatifs ne changent pas le statut d'une section", () => {
    const value = section(
      "site",
      check("OK"),
      check("CRITICAL", { informational: true }),
    );
    assert.equal(sectionStatus(value), "OK");
  });

  test("une section sans contrôle vérifiable est UNKNOWN", () => {
    assert.equal(sectionStatus(section("site", check("WARNING", { informational: true }))), "UNKNOWN");
    assert.equal(sectionStatus(section("site")), "UNKNOWN");
  });
});

describe("statuts : statut global", () => {
  const required: SectionId[] = ["site", "vercel", "github", "uptimerobot", "neon", "feedback"];

  function full(status: CheckStatus, override?: { id: SectionId; status: CheckStatus }): Section[] {
    return required.map((id) =>
      section(id, check(override && override.id === id ? override.status : status)),
    );
  }

  test("OK seulement si toutes les sections requises sont OK", () => {
    assert.equal(globalStatus(full("OK")), "OK");
    assert.equal(globalStatus(full("OK", { id: "neon", status: "WARNING" })), "WARNING");
  });

  test("CRITICAL prime sur tout le reste", () => {
    assert.equal(globalStatus(full("OK", { id: "site", status: "CRITICAL" })), "CRITICAL");
    const sections = full("OK", { id: "site", status: "BLOCKED" }).filter(
      (candidate) => candidate.id !== "site",
    );
    sections.push(section("site", check("CRITICAL")));
    assert.equal(globalStatus(sections), "CRITICAL");
  });

  test("une source bloquée empêche un statut OK", () => {
    assert.equal(globalStatus(full("OK", { id: "github", status: "BLOCKED" })), "BLOCKED");
    assert.equal(globalStatus(full("OK", { id: "vercel", status: "UNKNOWN" })), "UNKNOWN");
  });

  test("une section requise absente est traitée comme bloquée", () => {
    const sections = required
      .filter((id) => id !== "uptimerobot")
      .map((id) => section(id, check("OK")));
    assert.equal(globalStatus(sections), "BLOCKED");
    assert.deepEqual(requiredSectionStatuses(sections), {
      site: "OK",
      vercel: "OK",
      github: "OK",
      uptimerobot: "BLOCKED",
      neon: "OK",
      feedback: "OK",
    });
  });

  test("les sections non requises (perf, pdf) ne changent pas le statut global", () => {
    const sections = [
      ...full("OK"),
      section("perf", check("CRITICAL")),
      section("pdf", check("WARNING")),
    ];
    assert.equal(globalStatus(sections), "OK");
  });
});

describe("statuts : libellés et comptage", () => {
  test("libellés français", () => {
    assert.equal(statusLabel("OK"), "OK");
    assert.equal(statusLabel("WARNING"), "ATTENTION");
    assert.equal(statusLabel("CRITICAL"), "CRITIQUE");
    assert.equal(statusLabel("UNKNOWN"), "INCONNU");
    assert.equal(statusLabel("BLOCKED"), "BLOQUÉ");
  });

  test("compte chaque statut", () => {
    const counts = countStatuses([check("OK"), check("OK"), check("BLOCKED")]);
    assert.equal(counts.OK, 2);
    assert.equal(counts.BLOCKED, 1);
    assert.equal(counts.CRITICAL, 0);
  });
});
